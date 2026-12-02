import { classifySignUp } from "../lib/authDiagnostics.js";
import { getSupabaseClient } from "../lib/supabaseClient.js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

let supabase;

export function getSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.");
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
  return supabase;
}

export async function getSupabaseUser() {
  const { data: { user }, error } = await getSupabaseClient().auth.getUser();
  if (error) throw error;
  if (!user) {
    throw new Error("Sign in with your Supabase email account before saving your data.");
  }
  return user;
}

export async function loadStudentProfile(userId) {
  const { data, error } = await getSupabaseClient()
    .from("student_profiles")
    .select("full_name, email, education_level, interest")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    fullName: data.full_name,
    email: data.email,
    educationLevel: data.education_level,
    interest: data.interest,
  };
}

export async function saveStudentProfile(profile) {
  const user = await getSupabaseUser();
  const { data, error } = await getSupabaseClient()
    .from("student_profiles")
    .upsert({
      id: user.id,
      full_name: profile.fullName,
      email: profile.email,
      education_level: profile.educationLevel,
      interest: profile.interest,
    })
    .select("full_name, email, education_level, interest")
    .single();

  if (error) throw error;
  return {
    fullName: data.full_name,
    email: data.email,
    educationLevel: data.education_level,
    interest: data.interest,
  };
}

export async function saveLessonBooking(booking) {
  const user = await getSupabaseUser();
  const { data, error } = await getSupabaseClient()
    .from("lesson_bookings")
    .insert({
      user_id: user.id,
      subject: booking.subject,
      level: booking.level,
      lesson_topic: booking.lesson,
      description: booking.description,
      address: booking.address,
      location: booking.location,
      meeting_mode: booking.meetingMode,
      location_label: booking.locationLabel,
      session_date: booking.date,
      session_time: booking.time,
    })
    .select("id")
    .single();

  if (error?.code === "23505") {
    throw new Error("That time slot was just booked by someone else. Please choose another available time.");
  }
  if (error) throw error;
  return data.id;
}

export async function getBookedLessonTimes(date) {
  const { error, data } = await getSupabaseClient().rpc("get_booked_lesson_times", {
    p_session_date: date,
  });

  if (error) throw error;
  return data.map(({ session_time: time }) => time.slice(0, 5));
}
