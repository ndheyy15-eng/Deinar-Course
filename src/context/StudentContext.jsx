import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  getSupabaseClient,
  hasSupabaseConfig,
  loadStudentProfile,
  saveLessonBooking,
  saveStudentProfile,
} from "../auth/authService.js";

const STORAGE_KEY = "deinar-course-student";
const initialStudentState = {
  authenticated: false,
  email: "",
  profile: null,
  authProvider: null,
  userId: null,
};

const StudentContext = createContext(null);

function loadStudentState() {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialStudentState;

  try {
    const savedState = JSON.parse(saved);
    return {
      authenticated: false,
      email: typeof savedState.email === "string" ? savedState.email : "",
      profile: savedState.profile || null,
      authProvider: savedState.authProvider === "supabase" ? "supabase" : null,
      userId: typeof savedState.userId === "string" ? savedState.userId : null,
    };
  } catch (error) {
    console.error("Could not read saved student data.", error);
    return initialStudentState;
  }
}

export function StudentProvider({ children }) {
  const [student, setStudent] = useState(loadStudentState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        email: student.email,
        profile: student.profile,
        authProvider: student.authProvider,
        userId: student.userId,
      }));
    } catch (error) {
      console.error("Could not save student data.", error);
    }
  }, [student]);

  useEffect(() => {
    let active = true;
    let supabaseSubscription;

    async function restoreSession() {
      if (!hasSupabaseConfig()) {
        setStudent((current) => ({ ...current, authenticated: false, authProvider: null, userId: null }));
        return;
      }

      const client = await getSupabaseClient();
      if (!active) return;

      const { data } = client.auth.onAuthStateChange((event, session) => {
        if (!active) return;
        if (event === "SIGNED_OUT") {
          setStudent((current) => ({ ...current, authenticated: false, authProvider: null, userId: null, profile: null }));
        } else if (session?.user?.email) {
          setStudent((current) => ({
            ...current,
            authenticated: true,
            email: session.user.email,
            authProvider: "supabase",
            userId: session.user.id,
            profile: current.userId === session.user.id ? current.profile : null,
          }));
        }
      });
      supabaseSubscription = data.subscription;

      const { data: { user }, error } = await client.auth.getUser();
      if (!active) return;
      if (error) {
        console.error("Could not restore Supabase session.", error);
        setStudent((current) => ({ ...current, authenticated: false, authProvider: null, userId: null, profile: null }));
      } else if (user?.email) {
        setStudent((current) => ({
          ...current,
          authenticated: true,
          email: user.email,
          authProvider: "supabase",
          userId: user.id,
          profile: current.userId === user.id ? current.profile : null,
        }));
      } else {
        setStudent((current) => ({ ...current, authenticated: false, authProvider: null, userId: null, profile: null }));
      }
    }

    restoreSession().catch((error) => {
      if (active) console.error("Could not restore authentication session.", error);
    });

    return () => {
      active = false;
      supabaseSubscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!student.authenticated || student.authProvider !== "supabase" || !student.userId) return undefined;

    let active = true;
    loadStudentProfile(student.userId).then((profile) => {
      if (active) setStudent((current) => ({ ...current, profile: current.profile || profile }));
    }).catch((error) => {
      if (active) console.error("Could not load student profile from Supabase.", error);
    });

    return () => {
      active = false;
    };
  }, [student.authenticated, student.authProvider, student.userId]);

  const actions = useMemo(
    () => ({
      rememberEmail(email) {
        setStudent((current) => ({ ...current, email }));
      },
      async loginWithEmail(email, password) {
        const client = await getSupabaseClient();
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (!data.user?.email) throw new Error("Supabase returned no authenticated user.");
        setStudent((current) => ({
          ...current,
          authenticated: true,
          email: data.user.email,
          authProvider: "supabase",
          userId: data.user.id,
        }));
      },
      async createEmailAccount(email, password) {
        const client = await getSupabaseClient();
        const { data, error } = await client.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.user?.email) throw new Error("Supabase returned no user after account creation.");
        if (!data.session) {
          setStudent((current) => ({ ...current, email: data.user.email }));
          return false;
        }
        setStudent((current) => ({
          ...current,
          authenticated: true,
          email: data.user.email,
          authProvider: "supabase",
          userId: data.user.id,
        }));
        return true;
      },
      async requestPasswordReset(email) {
        const client = await getSupabaseClient();
        const { error } = await client.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (error) throw error;
      },
      async updatePassword(password) {
        const client = await getSupabaseClient();
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
      },
      async logout() {
        const provider = student.authProvider;
        if (provider === "supabase" && hasSupabaseConfig()) {
          const client = await getSupabaseClient();
          const { error } = await client.auth.signOut();
          if (error) throw error;
        }
        setStudent((current) => ({ ...current, authenticated: false, authProvider: null, userId: null, profile: null }));
      },
      async saveProfile(profile) {
        if (student.authProvider !== "supabase") {
          throw new Error("Sign in with your Supabase email account before saving your profile.");
        }
        const savedProfile = await saveStudentProfile(profile);
        setStudent((current) => ({ ...current, profile: savedProfile }));
      },
      async saveBooking(booking) {
        if (student.authProvider !== "supabase") {
          throw new Error("Sign in with your Supabase email account before saving a booking.");
        }
        return saveLessonBooking(booking);
      },
    }),
    [student.authProvider],
  );

  const value = useMemo(() => ({ student, ...actions }), [student, actions]);
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}

export function useStudent() {
  const context = useContext(StudentContext);
  if (!context) throw new Error("useStudent must be used within StudentProvider.");
  return context;
}
