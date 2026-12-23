
// SUPABASE CONNECTION

const SUPABASE_URL = 'https://sqxagumaqbybcunvgcui.supabase.co';

const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_zBFcHKzQ730ohpRR9rW_fA_ngILqs9J';

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log('Supabase connected successfully!');
