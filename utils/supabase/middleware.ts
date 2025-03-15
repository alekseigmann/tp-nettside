import { type CookieOptions, createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

export const updateSession = async (request: NextRequest) => {
  try {
    // Create an unmodified response
    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            response = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    // This will refresh session if expired - required for Server Components
    // https://supabase.com/docs/guides/auth/server-side/nextjs
    const user = await supabase.auth.getUser();

    // Protected routes
    if (request.nextUrl.pathname.startsWith("/arrangementer") && user.error) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    // Only protect specific routes that need authentication
    // For example:
    if (request.nextUrl.pathname.startsWith("/admin_dashboard") && user.error) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    // Redirect from auth pages to dashboard when user is logged in
    if (
      (request.nextUrl.pathname === "/sign-in" ||
        request.nextUrl.pathname === "/sign-up" ||
        request.nextUrl.pathname === "/forgot-password" ||
        request.nextUrl.pathname === "/reset-password") &&
      !user.error
    ) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return response;
  } catch (e) {
    // If Supabase client could not be created
    return NextResponse.next({
      request: {
        headers: request.headers,
      },
    });
  }
};
