import { SyncError, type Api } from './api';
import { seal, unseal } from './crypto';
import { inListOrder, isExpired, readTask, stampAfter, type SyncTask } from './tasks';

/** What a parent sees about a child from another device. */
export interface ChildCard {
  id: string;
  nickname: string | null;
  puppyName: string;
}

export const getChildName = ({ nickname, puppyName }: Omit<ChildCard, 'id'>) => nickname ?? `${puppyName}'s friend`;

const CHECK = 'puppy-study-family';

/** Whether the account has a family, and whether this code opens it. */
export async function checkFamily(api: Api, code: string | null): Promise<'none' | 'wrong' | 'right'> {
  const [family] = await api.read<{ data: string }>('families', { select: 'data' });
  if (!family) return 'none';
  if (code === null) return 'wrong';
  try {
    return (await unseal(code, 'family', family.data)) === CHECK ? 'right' : 'wrong';
  } catch {
    return 'wrong';
  }
}

export async function createFamily(api: Api, code: string): Promise<void> {
  const added = await api.add('families', [{ data: await seal(code, 'family', CHECK) }], 'owner');
  // Another device was first. Its code is the family code now.
  if (added.length === 0) throw new SyncError('failed', 'The family already exists.');
}

export const deleteFamily = (api: Api) => api.remove('families', { owner: 'not.is.null' });
export const removeChild = (api: Api, childId: string) => api.remove('children', { child_id: `eq.${childId}` });

const childPlace = (id: string) => `child:${id}`;
const taskPlace = (childId: string, id: string) => `task:${childId}:${id}`;

export async function putChild(api: Api, code: string, { id, ...names }: ChildCard): Promise<void> {
  await api.put('children', { child_id: id, data: await seal(code, childPlace(id), names) }, 'owner,child_id');
}

export async function getChildren(api: Api, code: string): Promise<ChildCard[]> {
  const rows = await api.read<{ child_id: string; data: string }>('children', {
    select: 'child_id,data',
    order: 'child_id',
  });
  return Promise.all(
    rows.map(async ({ child_id: id, data }) => {
      const names = (await unseal(code, childPlace(id), data)) as Omit<ChildCard, 'id'>;
      return { id, nickname: names.nickname, puppyName: names.puppyName };
    }),
  );
}

interface TaskRow {
  id: string;
  version: number;
  data: string;
}
export interface RemoteTask {
  task: SyncTask;
  version: number;
}

const openTask = async (code: string, childId: string, { id, version, data }: TaskRow): Promise<RemoteTask | null> => {
  const task = readTask(id, await unseal(code, taskPlace(childId, id), data));
  return task && { task, version };
};
const sealTask = (code: string, childId: string, { id, ...task }: SyncTask) => seal(code, taskPlace(childId, id), task);

/** A task that a newer version of the app wrote differently is left alone. */
export async function getRemoteTasks(api: Api, code: string, childId: string): Promise<RemoteTask[]> {
  const rows = await api.read<TaskRow>('tasks', {
    select: 'id,version,data',
    child_id: `eq.${childId}`,
    order: 'id',
  });
  const opened = await Promise.all(rows.map((row) => openTask(code, childId, row)));
  return opened.filter((task) => task !== null);
}

/** Returns the IDs that were added. Ones another device added first are left out. */
export async function addRemoteTasks(api: Api, code: string, childId: string, tasks: SyncTask[]): Promise<number> {
  if (tasks.length === 0) return 0;
  const rows = await Promise.all(
    tasks.map(async (task) => ({ child_id: childId, id: task.id, data: await sealTask(code, childId, task) })),
  );
  return (await api.add('tasks', rows, 'owner,child_id,id')).length;
}

/** Returns false if another device changed it since "version" was read. */
export async function changeRemoteTask(
  api: Api,
  code: string,
  childId: string,
  task: SyncTask,
  version: number,
): Promise<boolean> {
  const changed = await api.change(
    'tasks',
    { child_id: `eq.${childId}`, id: `eq.${task.id}`, version: `eq.${version}`, select: 'id' },
    { version: version + 1, data: await sealTask(code, childId, task) },
  );
  return changed > 0;
}

export async function forgetRemoteTasks(api: Api, childId: string, tasks: SyncTask[], now: number): Promise<void> {
  for (const { id } of tasks.filter((task) => isExpired(task, now))) {
    await api.remove('tasks', { child_id: `eq.${childId}`, id: `eq.${id}` });
  }
}

const TRIES = 4;

/** A parent's change to one task. It starts from the newest version, so nothing is lost. */
export async function editTask(
  api: Api,
  code: string,
  childId: string,
  id: string,
  change: Partial<Pick<SyncTask, 'title' | 'subjectId' | 'position' | 'removed'>>,
  now: number,
): Promise<void> {
  for (let attempt = 0; attempt < TRIES; attempt += 1) {
    const [row] = await api.read<TaskRow>('tasks', {
      select: 'id,version,data',
      child_id: `eq.${childId}`,
      id: `eq.${id}`,
      limit: '1',
    });
    const remote = row && (await openTask(code, childId, row));
    if (!remote) return;
    const task = { ...remote.task, ...change, editedAt: stampAfter(remote.task.editedAt, now) };
    if (await changeRemoteTask(api, code, childId, task, remote.version)) return;
  }
  throw new SyncError('failed', 'The task kept changing.');
}

/** The place between a task's new neighbors. */
export function getMovedPosition(tasks: readonly SyncTask[], id: string, by: 1 | -1): number | null {
  const open = inListOrder(tasks).filter(({ doneAt }) => doneAt === null);
  const from = open.findIndex((task) => task.id === id);
  const next = open[from + by];
  if (from < 0 || !next) return null;
  const beyond = open[from + 2 * by];
  return beyond ? (next.position + beyond.position) / 2 : next.position + by;
}
