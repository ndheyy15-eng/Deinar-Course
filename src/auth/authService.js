import { getSupabaseClient, getSupabaseProjectRef, hasSupabaseConfig } from "../lib/supabaseClient.js";

export { getSupabaseClient, hasSupabaseConfig };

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

export { getSupabaseProjectRef };
