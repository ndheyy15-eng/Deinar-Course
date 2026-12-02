import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const projectRef = supabaseUrl ? new URL(supabaseUrl).hostname.split(".")[0] : null;

let supabase;
let loggedProject = false;

export function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function getSupabaseProjectRef() {
  return projectRef;
}

export function getSupabaseClient() {
  if (!hasSupabaseConfig()) {
    throw new Error("Supabase is not configured in this build. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild and redeploy.");
  }

  if (!supabase) {
    supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    });
  }

  if (!loggedProject) {
    console.info(`[Supabase] Connected client project ref: ${projectRef}`);
    loggedProject = true;
  }
  return supabase;
}
