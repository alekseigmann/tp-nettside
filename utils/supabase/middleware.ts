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
    const { data, error } = await supabase.auth.getUser();
    const user = data?.user;

    // Protected routes
    if (request.nextUrl.pathname.startsWith("/arrangementer") && error) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    // Admin routes protection
    if (request.nextUrl.pathname.startsWith("/admin")) {
      // If no user or error, redirect to sign-in
      if (error || !user) {
        console.log("Middleware - No user found, redirecting to sign-in");
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }

      try {
        // Check if user has admin role using the user_roles table
        const { data: roleData, error: roleError } = await supabase
          .from("user_roles")
          .select("role")
          .eq("id", user.id)
          .single();

        console.log("Middleware - User ID:", user.id);
        console.log("Middleware - Role data:", roleData);

        if (roleError || roleData?.role !== "admin") {
          console.log(
            "Middleware - User is not an admin, redirecting to unauthorized"
          );
          return NextResponse.redirect(new URL("/unauthorized", request.url));
        }

        console.log("Middleware - User is admin, allowing access");
      } catch (roleCheckError) {
        console.error(
          "Middleware - Error checking admin role:",
          roleCheckError
        );
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }

    // Redirect from auth pages to dashboard when user is logged in
    if (
      (request.nextUrl.pathname === "/sign-in" ||
        request.nextUrl.pathname === "/sign-up" ||
        request.nextUrl.pathname === "/forgot-password" ||
        request.nextUrl.pathname === "/reset-password") &&
      !error
    ) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return response;
  } catch (e) {
    console.error("Middleware - Unexpected error:", e);
    // If Supabase client could not be created
    return NextResponse.next({
      request: {
        headers: request.headers,
      },
    });
  }
};
