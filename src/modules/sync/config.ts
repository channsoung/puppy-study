/**
 * The address and publishable key of the online storage. Both are made to be public: the rules in
 * supabase/schema.sql protect the data, and it is encrypted before it is sent. Never put a secret
 * key or a password here. If they are empty, the app has no online features at all.
 */
const URL = 'https://czvqzwdcgoblueurfwak.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_Qlsm9a1BYIVu4gYb8-2lBQ_5BfAGygd';

export const service = {
  url: (process.env.EXPO_PUBLIC_SYNC_URL ?? URL).replace(/\/+$/, ''),
  key: process.env.EXPO_PUBLIC_SYNC_KEY ?? PUBLISHABLE_KEY,
};
export const isAvailable = service.url !== '' && service.key !== '';
