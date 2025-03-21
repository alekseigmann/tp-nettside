import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const token_hash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const origin = requestUrl.origin;

  if (token_hash && type) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.verifyOtp({
        token_hash,
        type: type as any,
      });

      if (error) {
        console.error("Email confirmation error:", error);
        return NextResponse.redirect(
          `${origin}/auth-error?error=${encodeURIComponent(error.message)}`
        );
      }
    } catch (err) {
      console.error("Failed to verify email:", err);
      return NextResponse.redirect(
        `${origin}/auth-error?error=Failed%20to%20verify%20email`
      );
    }
  }

  // Redirect to min-side after successful confirmation
  return NextResponse.redirect(`${origin}/min-side`);
}
