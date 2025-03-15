"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { StudentRegistrationSchema } from "@/schemas";
import { z } from "zod";

// Helper function to handle redirects with encoded messages
export const encodedRedirect = (
  type: "error" | "success",
  path: string,
  message: string
) => {
  const searchParams = new URLSearchParams({
    [type]: message,
  });
  return redirect(`${path}?${searchParams.toString()}`);
};

export const signUpAction = async (formData: FormData) => {
  const email = formData.get("email")?.toString();
  const password = formData.get("password")?.toString();
  const firstname = formData.get("firstname")?.toString();
  const surname = formData.get("surname")?.toString();
  const yearStr = formData.get("year")?.toString();
  const programIdStr = formData.get("programId")?.toString();
  const specializationIdStr = formData.get("specializationId")?.toString();

  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  // Validate inputs
  try {
    const registrationData = {
      email,
      password,
      firstname,
      surname,
      year: yearStr ? parseInt(yearStr) : undefined,
      programId: programIdStr ? parseInt(programIdStr) : undefined,
      specializationId: specializationIdStr
        ? parseInt(specializationIdStr)
        : undefined,
    };

    // Optional validation - can be enabled for more robust validation
    // StudentRegistrationSchema.parse(registrationData);

    if (
      !email ||
      !password ||
      !firstname ||
      !surname ||
      !yearStr ||
      !programIdStr
    ) {
      return encodedRedirect(
        "error",
        "/sign-up",
        "All required fields must be filled in"
      );
    }

    // Sign up the user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          firstname,
          surname,
        },
      },
    });

    if (authError) {
      console.error(authError.code + " " + authError.message);
      return encodedRedirect("error", "/sign-up", authError.message);
    }

    // Create student record in the database
    if (authData?.user) {
      const { error: studentError } = await supabase.from("Student").insert({
        id: authData.user.id,
        firstname,
        surname,
        email,
        year: parseInt(yearStr),
        created_at: new Date().toISOString(),
      });

      if (studentError) {
        console.error("Student creation error:", studentError.message);
        return encodedRedirect(
          "error",
          "/sign-up",
          "Account created but student profile failed: " + studentError.message
        );
      }

      // Create membership records for study program and specialization
      const programId = parseInt(programIdStr);

      // Assign to program
      const { error: programError } = await supabase.from("Membership").insert({
        student: authData.user.id,
        group: programId,
        role: "student",
      });

      if (programError) {
        console.error("Program assignment error:", programError.message);
      }

      // Assign to specialization if provided
      if (specializationIdStr) {
        const specializationId = parseInt(specializationIdStr);
        const { error: specError } = await supabase.from("Membership").insert({
          student: authData.user.id,
          group: specializationId,
          role: "student",
        });

        if (specError) {
          console.error("Specialization assignment error:", specError.message);
        }
      }
    }

    return encodedRedirect(
      "success",
      "/sign-up",
      "Thanks for signing up! Please check your email for a verification link."
    );
  } catch (error) {
    console.error("Sign up error:", error);
    if (error instanceof z.ZodError) {
      return encodedRedirect(
        "error",
        "/sign-up",
        "Invalid form data: " + error.message
      );
    }
    return encodedRedirect(
      "error",
      "/sign-up",
      "An error occurred during sign up"
    );
  }
};

export const signInAction = async (formData: FormData) => {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const supabase = await createClient();

  if (!email || !password) {
    return encodedRedirect(
      "error",
      "/sign-in",
      "Email and password are required"
    );
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return encodedRedirect("error", "/sign-in", error.message);
  }

  return redirect("/");
};

export const forgotPasswordAction = async (formData: FormData) => {
  const email = formData.get("email")?.toString();
  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  if (!email) {
    return encodedRedirect("error", "/forgot-password", "Email is required");
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?redirect_to=/reset-password`,
  });

  if (error) {
    console.error(error.message);
    return encodedRedirect(
      "error",
      "/forgot-password",
      "Could not reset password"
    );
  }

  return encodedRedirect(
    "success",
    "/forgot-password",
    "Check your email for a link to reset your password."
  );
};

export const resetPasswordAction = async (formData: FormData) => {
  const supabase = await createClient();

  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password || !confirmPassword) {
    return encodedRedirect(
      "error",
      "/reset-password",
      "Password and confirm password are required"
    );
  }

  if (password !== confirmPassword) {
    return encodedRedirect(
      "error",
      "/reset-password",
      "Passwords do not match"
    );
  }

  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    return encodedRedirect(
      "error",
      "/reset-password",
      "Password update failed"
    );
  }

  return encodedRedirect(
    "success",
    "/sign-in",
    "Password updated successfully"
  );
};

export const signOutAction = async () => {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Error signing out:", error.message);
    // Even if there's an error, redirect to sign-in page
  }

  return redirect("/sign-in");
};
