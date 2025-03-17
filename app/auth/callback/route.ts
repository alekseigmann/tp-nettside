import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  // The `/auth/callback` route is required for the server-side auth flow implemented
  // by the SSR package. It exchanges an auth code for the user's session.
  // https://supabase.com/docs/guides/auth/server-side/nextjs
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const origin = requestUrl.origin;
  const redirectTo = requestUrl.searchParams.get("redirect_to")?.toString();

  if (code) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        console.error("Auth callback error:", error);
      } else if (data?.user) {
        // Check if email is confirmed
        const isEmailConfirmed =
          data.user.email_confirmed_at || data.user.confirmed_at;
        const userData = data.user.user_metadata;

        if (isEmailConfirmed && userData.pendingStudentCreation) {
          // Set a cookie to trigger student creation on the home page via tRPC
          cookies().set("newly_confirmed", "true", {
            maxAge: 60 * 5, // 5 minutes
            path: "/",
          });
        }
      }
    } catch (err) {
      console.error("Failed to exchange code for session:", err);
    }
  }

  if (redirectTo) {
    return NextResponse.redirect(`${origin}${redirectTo}`);
  }

  // URL to redirect to after sign up process completes
  return NextResponse.redirect(`${origin}/`);
}
