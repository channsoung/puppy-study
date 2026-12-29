import { create } from 'zustand';

import { getDatabase } from '@/database/client';
import { getInstallId } from '@/database/repositories/profile';
import { useTaskStore } from '@/modules/activities/store';
import { applyBackup } from '@/modules/backup/actions';
import type { Backup } from '@/modules/backup/backup';
import { deleteSecret, readSecret, writeSecret } from '@/storage/secret';

import { makeApi, renew, signIn, signOut, SyncError, type Api, type Problem, type Tokens } from './api';
import { getChildId, isChildOnline, syncBackup, syncChild, syncTasks } from './childSync';
import { isAvailable } from './config';
import { makeFamilyCode, readFamilyCode } from './crypto';
import { checkFamily, createFamily, deleteFamily } from './family';

const KEY = 'online-family';

/** Kept in the device's secure storage. */
interface SyncRecord {
  /** Secure storage outlives a deleted app. A record from an earlier install is ignored. */
  installId: string;
  userId: string;
  email: string;
  refresh: string;
  code: string | null;
  /** A new code is shown until a parent says it is saved. */
  codeSaved: boolean;
  /** A child studies here, or a parent only looks after the lists. */
  role: 'child' | 'parent' | null;
  /** The child this device last synced as. Restoring another child's backup changes it. */
  childId: string | null;
  sentChild: string | null;
  sentBackup: string | null;
  syncedAt: number | null;
}

/** What the parent has to do next, or "on" when everything is set up. */
export type Step = 'loading' | 'off' | 'code-new' | 'code-enter' | 'role' | 'on';

interface SyncState {
  step: Step;
  email: string;
  code: string | null;
  role: SyncRecord['role'];
  syncedAt: number | null;
  syncing: boolean;
  problem: Problem | null;
  load: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  codeSaved: () => Promise<void>;
  /** Returns false when the code is wrong. */
  enterCode: (text: string) => Promise<boolean>;
  /** Deletes everything online and makes a new code. For when the old code is lost. */
  startOver: () => Promise<void>;
  setRole: (role: 'child' | 'parent') => Promise<void>;
  /** Replaces what is here with a child's online backup, then keeps syncing as that child. */
  continueAs: (backup: Backup) => Promise<void>;
  /** Never throws. The result is in "problem". */
  sync: () => Promise<void>;
  /** Stops here. What is online stays. */
  turnOff: () => Promise<void>;
  deleteOnline: () => Promise<void>;
}

const getStep = (record: SyncRecord | null): Step => {
  if (!record) return 'off';
  if (record.code === null) return 'code-enter';
  if (!record.codeSaved) return 'code-new';
  return record.role === null ? 'role' : 'on';
};

let record: SyncRecord | null = null;
/** The short-lived part of the sign-in is never saved. */
let tokens: Tokens | null = null;
let renewing: Promise<Tokens> | null = null;
let running: Promise<void> | null = null;
let again = false;

async function store(next: SyncRecord) {
  record = next;
  await writeSecret(KEY, JSON.stringify(next));
}

/** A refresh token works once, so two requests never renew at the same time. */
const getAccess = async (renewNow: boolean) => {
  if (!record) throw new SyncError('signed-out');
  if (tokens && !renewNow && Date.now() < tokens.expiresAt) return tokens.access;
  renewing ??= renew(record.refresh)
    .then(async (next) => {
      tokens = next;
      if (record) await store({ ...record, refresh: next.refresh });
      return next;
    })
    .finally(() => {
      renewing = null;
    });
  return (await renewing).access;
};

/** Reads and changes the family's data online. */
export const api: Api = makeApi(getAccess);

export const useSyncStore = create<SyncState>((set, get) => {
  const show = () =>
    set({
      step: getStep(record),
      email: record?.email ?? '',
      code: record?.code ?? null,
      role: record?.role ?? null,
      syncedAt: record?.syncedAt ?? null,
    });

  const save = async (change: Partial<SyncRecord>) => {
    if (!record) throw new SyncError('signed-out');
    await store({ ...record, ...change });
    show();
  };

  const forget = async () => {
    record = null;
    tokens = null;
    await deleteSecret(KEY);
    set({ problem: null });
    show();
  };

  const syncOnce = async () => {
    if (!record || get().step !== 'on' || record.code === null) return;
    const { code, role } = record;
    set({ syncing: true });
    try {
      // The family was deleted from another device, so this one stops instead of filling it again.
      const family = await checkFamily(api, code);
      if (family === 'none') return await forget();
      // Another device started over with a new code.
      if (family === 'wrong') return await save({ code: null });
      if (role === 'child') {
        const db = await getDatabase();
        const childId = await getChildId(db);
        const known = record.childId === childId;
        if (known && !(await isChildOnline(api, childId))) return await forget();
        await save({ sentChild: await syncChild(api, code, db, known ? record.sentChild : null), childId });
        if (await syncTasks(api, code, db, Date.now())) await useTaskStore.getState().load();
        await save({ sentBackup: await syncBackup(api, code, db, record.sentBackup, Date.now()) });
      }
      await save({ syncedAt: Date.now() });
      set({ problem: null });
    } catch (error) {
      const problem = error instanceof SyncError ? error.problem : 'failed';
      if (problem !== 'offline') console.warn('Could not sync', error);
      set({ problem });
    } finally {
      set({ syncing: false });
    }
  };

  return {
    step: 'loading',
    email: '',
    code: null,
    role: null,
    syncedAt: null,
    syncing: false,
    problem: null,

    load: async () => {
      if (!isAvailable) return set({ step: 'off' });
      try {
        const text = await readSecret(KEY);
        const saved = text === null ? null : (JSON.parse(text) as SyncRecord);
        record = saved?.installId === (await getInstallId(await getDatabase())) ? saved : null;
      } catch (error) {
        console.error('Could not read the online settings', error);
        record = null;
      }
      show();
    },

    signIn: async (email, password) => {
      const next = await signIn(email.trim(), password);
      tokens = next;
      const same = record?.userId === next.userId ? record : null;
      record = {
        installId: await getInstallId(await getDatabase()),
        code: same?.code ?? null,
        codeSaved: same?.codeSaved ?? true,
        role: same?.role ?? null,
        childId: same?.childId ?? null,
        sentChild: same?.sentChild ?? null,
        sentBackup: same?.sentBackup ?? null,
        syncedAt: same?.syncedAt ?? null,
        userId: next.userId,
        email: next.email,
        refresh: next.refresh,
      };
      try {
        if ((await checkFamily(api, record.code)) === 'none') {
          const code = await makeFamilyCode();
          // Saved first, so a code that opens the family can never be lost halfway.
          await save({ code, codeSaved: false, childId: null, sentChild: null, sentBackup: null });
          await createFamily(api, code);
        } else {
          await save({});
        }
      } catch (error) {
        if (!same) await forget();
        throw error;
      }
      set({ problem: null });
    },

    codeSaved: () => save({ codeSaved: true }),

    enterCode: async (text) => {
      const code = await readFamilyCode(text);
      if (code === null || (await checkFamily(api, code)) !== 'right') return false;
      await save({ code, codeSaved: true });
      return true;
    },

    startOver: async () => {
      await deleteFamily(api);
      const code = await makeFamilyCode();
      await save({ code, codeSaved: false, role: null, childId: null, sentChild: null, sentBackup: null });
      await createFamily(api, code);
    },

    setRole: async (role) => {
      await save({ role });
      await get().sync();
    },

    continueAs: async (backup) => {
      await running;
      await applyBackup(backup);
      await save({ role: 'child', childId: null, sentChild: null, sentBackup: null });
      await get().sync();
    },

    sync: () => {
      if (running) {
        again = true;
        return running;
      }
      running = (async () => {
        do {
          again = false;
          await syncOnce();
        } while (again);
      })().finally(() => {
        running = null;
      });
      return running;
    },

    turnOff: async () => {
      await running;
      const access = tokens?.access;
      await forget();
      if (access) await signOut(access).catch(() => undefined);
    },

    deleteOnline: async () => {
      await running;
      await deleteFamily(api);
      await get().turnOff();
    },
  };
});
