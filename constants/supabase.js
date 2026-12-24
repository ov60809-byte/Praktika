import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vbjjhzkbvdixxbmipobd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_0EqZDrtdn8B-7tKE6RM7MQ_9pOYfeD5';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
