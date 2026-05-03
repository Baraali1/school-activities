import { createClient } from '@supabase/supabase-js';

// ملاحظة: هذه البيانات سيتم استبدالها ببيانات مشروعك الحقيقية
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
