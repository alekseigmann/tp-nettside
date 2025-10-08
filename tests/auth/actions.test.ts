import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  signUpAction,
  signInAction,
  forgotPasswordAction,
  resetPasswordAction,
  signOutAction,
} from "@/app/actions";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

// Mock dependencies
vi.mock("@/utils/supabase/server");
vi.mock("next/headers");
vi.mock("next/navigation");

const mockSupabase = {
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
    signOut: vi.fn(),
  },
  from: vi.fn(() => ({
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        single: vi.fn(),
      })),
    })),
    insert: vi.fn(),
  })),
};

const mockHeaders = vi.mocked(headers);
const mockRedirect = vi.mocked(redirect);

describe("Authentication Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);
    mockHeaders.mockReturnValue({
      get: vi.fn().mockImplementation((key) => {
        if (key === "origin") return "http://localhost:3000";
        return null;
      }),
    } as any);
  });

  describe("signUpAction", () => {
    it("should successfully register a new user with valid data", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@stud.ntnu.no",
        email_confirmed_at: null,
        confirmed_at: null,
      };

      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      formData.append("password", "password123");
      formData.append("firstname", "Test");
      formData.append("surname", "User");
      formData.append("year", "2");
      formData.append("programId", "1");

      const result = await signUpAction(formData);

      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: "test@stud.ntnu.no",
        password: "password123",
        options: {
          emailRedirectTo: "http://localhost:3000/auth/callback",
          data: {
            firstname: "Test",
            surname: "User",
            email: "test@stud.ntnu.no",
            year: 2,
            programId: 1,
            specializationId: null,
            pendingStudentCreation: true,
          },
        },
      });
      expect(mockRedirect).toHaveBeenCalledWith(
        "/sign-up?success=Registrering+mottatt%21+Sjekk+e-posten+din+for+bekreftelseslenke."
      );
    });

    it("should handle missing required fields", async () => {
      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      // Missing password, firstname, surname, year, programId

      const result = await signUpAction(formData);

      expect(mockSupabase.auth.signUp).not.toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith(
        "/sign-up?error=Alle+p%C3%A5krevde+felt+m%C3%A5+fylles+ut"
      );
    });

    it("should handle Supabase auth errors", async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: null,
        error: { message: "Email already registered" },
      });

      const formData = new FormData();
      formData.append("email", "existing@stud.ntnu.no");
      formData.append("password", "password123");
      formData.append("firstname", "Test");
      formData.append("surname", "User");
      formData.append("year", "2");
      formData.append("programId", "1");

      const result = await signUpAction(formData);

      expect(mockRedirect).toHaveBeenCalledWith(
        "/sign-up?error=Email+already+registered"
      );
    });

    it("should include specialization when provided", async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      formData.append("password", "password123");
      formData.append("firstname", "Test");
      formData.append("surname", "User");
      formData.append("year", "2");
      formData.append("programId", "1");
      formData.append("specializationId", "5");

      await signUpAction(formData);

      expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
        email: "test@stud.ntnu.no",
        password: "password123",
        options: expect.objectContaining({
          data: expect.objectContaining({
            specializationId: 5,
          }),
        }),
      });
    });
  });

  describe("signInAction", () => {
    it("should successfully sign in with valid credentials", async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      formData.append("password", "password123");

      const result = await signInAction(formData);

      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: "test@stud.ntnu.no",
        password: "password123",
      });
      expect(mockRedirect).toHaveBeenCalledWith("/");
    });

    it("should handle missing email or password", async () => {
      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      // Missing password

      const result = await signInAction(formData);

      expect(mockSupabase.auth.signInWithPassword).not.toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith(
        "/sign-in?error=Email+and+password+are+required"
      );
    });

    it("should handle invalid credentials", async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: null,
        error: { message: "Invalid login credentials" },
      });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      formData.append("password", "wrongpassword");

      const result = await signInAction(formData);

      expect(mockRedirect).toHaveBeenCalledWith(
        "/sign-in?error=Invalid+login+credentials"
      );
    });
  });

  describe("forgotPasswordAction", () => {
    it("should successfully send password reset email", async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        data: {},
        error: null,
      });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");

      const result = await forgotPasswordAction(formData);

      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        "test@stud.ntnu.no",
        { redirectTo: "http://localhost:3000/reset-password" }
      );
      expect(mockRedirect).toHaveBeenCalledWith(
        "/forgot-password?success=Check+your+email+for+a+link+to+reset+your+password."
      );
    });

    it("should handle missing email", async () => {
      const formData = new FormData();
      // Missing email

      const result = await forgotPasswordAction(formData);

      expect(mockSupabase.auth.resetPasswordForEmail).not.toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith(
        "/forgot-password?error=Email+is+required"
      );
    });

    it("should handle Supabase errors", async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        data: null,
        error: { message: "User not found" },
      });

      const formData = new FormData();
      formData.append("email", "nonexistent@stud.ntnu.no");

      const result = await forgotPasswordAction(formData);

      expect(mockRedirect).toHaveBeenCalledWith(
        "/forgot-password?error=Could+not+reset+password"
      );
    });
  });

  describe("resetPasswordAction", () => {
    it("should successfully reset password with matching passwords", async () => {
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const formData = new FormData();
      formData.append("password", "newpassword123");
      formData.append("confirmPassword", "newpassword123");

      const result = await resetPasswordAction(formData);

      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        password: "newpassword123",
      });
      expect(mockRedirect).toHaveBeenCalledWith(
        "/sign-in?success=Password+updated+successfully"
      );
    });

    it("should handle missing passwords", async () => {
      const formData = new FormData();
      formData.append("password", "newpassword123");
      // Missing confirmPassword

      const result = await resetPasswordAction(formData);

      expect(mockSupabase.auth.updateUser).not.toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith(
        "/reset-password?error=Passord+og+bekreftelsespassord+m%C3%A5+fylles+ut"
      );
    });

    it("should handle mismatched passwords", async () => {
      const formData = new FormData();
      formData.append("password", "newpassword123");
      formData.append("confirmPassword", "differentpassword");

      const result = await resetPasswordAction(formData);

      expect(mockSupabase.auth.updateUser).not.toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith(
        "/reset-password?error=Passordene+matcher+ikke"
      );
    });

    it("should handle weak password error", async () => {
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: null,
        error: { code: "weak_password", message: "Password too weak" },
      });

      const formData = new FormData();
      formData.append("password", "123");
      formData.append("confirmPassword", "123");

      const result = await resetPasswordAction(formData);

      expect(mockRedirect).toHaveBeenCalledWith(
        "/reset-password?error=Passordet+m%C3%A5+v%C3%A6re+minst+6+tegn+langt"
      );
    });

    it("should handle same password error", async () => {
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: null,
        error: { code: "same_password", message: "Same password" },
      });

      const formData = new FormData();
      formData.append("password", "oldpassword");
      formData.append("confirmPassword", "oldpassword");

      const result = await resetPasswordAction(formData);

      expect(mockRedirect).toHaveBeenCalledWith(
        "/reset-password?error=Nytt+passord+kan+ikke+v%C3%A6re+det+samme+som+gammelt+passord"
      );
    });
  });

  describe("signOutAction", () => {
    it("should successfully sign out user", async () => {
      mockSupabase.auth.signOut.mockResolvedValue({
        error: null,
      });

      const result = await signOutAction();

      expect(mockSupabase.auth.signOut).toHaveBeenCalled();
      expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
    });

    it("should redirect even if sign out fails", async () => {
      mockSupabase.auth.signOut.mockResolvedValue({
        error: { message: "Sign out failed" },
      });

      const result = await signOutAction();

      expect(mockRedirect).toHaveBeenCalledWith("/sign-in");
    });
  });
});
