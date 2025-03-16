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
            try {
              return request.cookies.getAll();
            } catch (error) {
              console.error("Error getting cookies:", error);
              return [];
            }
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value }) =>
                request.cookies.set(name, value)
              );
              response = NextResponse.next({
                request,
              });
              cookiesToSet.forEach(({ name, value, options }) =>
                response.cookies.set(name, value, options)
              );
            } catch (error) {
              console.error("Error setting cookies:", error);
              // Continue without setting cookies
            }
          },
        },
      }
    );

    // This will refresh session if expired - required for Server Components
    // https://supabase.com/docs/guides/auth/server-side/nextjs
    try {
      const { data, error } = await supabase.auth.getUser();
      const user = data?.user;

      // Debug logging for profil page
      if (request.nextUrl.pathname.startsWith("/profil")) {
        // Explicitly allow access to /profil without redirection
        if (user) {
          return response;
        }
      }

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

      // Redirect from auth pages to min-side when user is logged in
      if (
        (request.nextUrl.pathname === "/sign-in" ||
          request.nextUrl.pathname === "/sign-up" ||
          request.nextUrl.pathname === "/forgot-password" ||
          request.nextUrl.pathname === "/reset-password") &&
        !error
      ) {
        return NextResponse.redirect(new URL("/min-side", request.url));
      }
    } catch (authError) {
      console.error("Middleware - Auth error:", authError);
      // If there's an error with auth but we're trying to access a protected route, redirect to sign-in
      if (
        request.nextUrl.pathname.startsWith("/admin") ||
        request.nextUrl.pathname.startsWith("/arrangementer")
      ) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
      }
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
