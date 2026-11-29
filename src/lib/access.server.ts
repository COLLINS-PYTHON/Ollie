import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { verifiedPremium } from './billing.server';
export async function requireLearningAccess(client: SupabaseClient<Database>, userId: string, key: string | undefined) {
  const { data, error } = await client.from('accounts').select('ai_consent').eq('id', userId).maybeSingle();
  if (error || !data?.ai_consent) throw new Error('A parent must approve AI processing before learning can begin.');
  if (!await verifiedPremium(userId, key)) throw new Error('An active Ollie subscription is required. Restore purchases or choose a plan.');
}/* A device must be registered and not logged out by a parent. */
export async function requireActiveDevice(client: SupabaseClient<Database>, userId: string, deviceKey: string) {
  const { data } = await client.from('devices').select('revoked').eq('account_id', userId).eq('device_key', deviceKey).maybeSingle();
  return !!data && !data.revoked;
}
