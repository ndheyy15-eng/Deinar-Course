export function classifySignUp(data, error) {
  if (error) return { status: "error", error };
  if (data?.session?.user) return { status: "signed-in", user: data.session.user, session: data.session };
  if (data?.user?.email) return { status: "needs-email-confirmation", user: data.user, session: null };
  return {
    status: "unknown",
    error: new Error("Supabase returned an unexpected response while creating the account. Check the browser console and Network response."),
  };
}
