const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export function hasSupabaseConfig() {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export async function getSupabaseClient() {
  const { getSupabaseClient: createConfiguredClient } = await import("./supabaseService.js");
  return createConfiguredClient();
}

export async function loadStudentProfile(userId) {
  const { loadStudentProfile: loadProfile } = await import("./supabaseService.js");
  return loadProfile(userId);
}

export async function saveStudentProfile(profile) {
  const { saveStudentProfile: saveProfile } = await import("./supabaseService.js");
  return saveProfile(profile);
}

export async function saveLessonBooking(booking) {
  const { saveLessonBooking: saveBooking } = await import("./supabaseService.js");
  return saveBooking(booking);
}

export async function getBookedLessonTimes(date) {
  const { getBookedLessonTimes: loadTimes } = await import("./supabaseService.js");
  return loadTimes(date);
}
