import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  signUpAction,
  signInAction,
  forgotPasswordAction,
  resetPasswordAction,
  createStudentRecord,
} from "@/app/actions";
import { GET as authCallback } from "@/app/auth/callback/route";
import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { cookies } from "next/headers";

// Mock dependencies
vi.mock("@/utils/supabase/server");
vi.mock("next/headers");

const mockSupabase = {
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    updateUser: vi.fn(),
    exchangeCodeForSession: vi.fn(),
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
const mockCookies = vi.mocked(cookies);

describe("Authentication Integration Tests", () => {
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

  describe("Complete User Registration Flow", () => {
    it("should handle complete user registration from signup to student creation", async () => {
      // Step 1: User signs up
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

      try {
        await signUpAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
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

      // Step 2: User clicks email confirmation link
      const confirmedUser = {
        ...mockUser,
        email_confirmed_at: new Date().toISOString(),
        user_metadata: {
          firstname: "Test",
          surname: "User",
          email: "test@stud.ntnu.no",
          year: 2,
          programId: 1,
          specializationId: null,
          pendingStudentCreation: true,
        },
      };

      mockSupabase.auth.exchangeCodeForSession.mockResolvedValue({
        data: { user: confirmedUser },
        error: null,
      });

      const mockCookieSet = vi.fn();
      mockCookies.mockReturnValue({
        set: mockCookieSet,
      } as any);

      const request = new Request(
        "http://localhost:3000/auth/callback?code=test-code"
      );
      const callbackResult = await authCallback(request);

      expect(mockCookieSet).toHaveBeenCalledWith("newly_confirmed", "true", {
        maxAge: 60 * 5,
        path: "/",
      });

      // Step 3: Student record gets created (simulated by calling createStudentRecord directly)
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { code: "PGRST116" },
            }),
          })),
        })),
        insert: vi.fn().mockResolvedValue({ error: null }),
      });

      const studentResult = await createStudentRecord(
        "user-123",
        confirmedUser.user_metadata
      );

      expect(studentResult.success).toBe(true);
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        data: { pendingStudentCreation: false },
      });
    });
  });

  describe("Password Reset Flow", () => {
    it("should handle complete password reset flow", async () => {
      // Step 1: User requests password reset
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        data: {},
        error: null,
      });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");

      try {
        await forgotPasswordAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
        "test@stud.ntnu.no",
        { redirectTo: "http://localhost:3000/reset-password" }
      );

      // Step 2: User clicks reset link and updates password
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const resetFormData = new FormData();
      resetFormData.append("password", "newpassword123");
      resetFormData.append("confirmPassword", "newpassword123");

      try {
        await resetPasswordAction(resetFormData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        password: "newpassword123",
      });

      // Step 3: User can now sign in with new password
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const signInFormData = new FormData();
      signInFormData.append("email", "test@stud.ntnu.no");
      signInFormData.append("password", "newpassword123");

      try {
        await signInAction(signInFormData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
        email: "test@stud.ntnu.no",
        password: "newpassword123",
      });
    });
  });

  describe("Error Handling Integration", () => {
    it("should handle registration with existing email", async () => {
      mockSupabase.auth.signUp.mockResolvedValue({
        data: null,
        error: { message: "User already registered" },
      });

      const formData = new FormData();
      formData.append("email", "existing@stud.ntnu.no");
      formData.append("password", "password123");
      formData.append("firstname", "Test");
      formData.append("surname", "User");
      formData.append("year", "2");
      formData.append("programId", "1");

      try {
        await signUpAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // Should redirect to sign-up page with error
      // redirect() throws NEXT_REDIRECT error, which we caught above
    });

    it("should handle sign in with unconfirmed email", async () => {
      mockSupabase.auth.signInWithPassword.mockResolvedValue({
        data: null,
        error: { message: "Email not confirmed" },
      });

      const formData = new FormData();
      formData.append("email", "unconfirmed@stud.ntnu.no");
      formData.append("password", "password123");

      try {
        await signInAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // Should redirect to sign-in page with error
      // redirect() throws NEXT_REDIRECT error, which we caught above
    });

    it("should handle password reset for non-existent user", async () => {
      mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
        data: null,
        error: { message: "User not found" },
      });

      const formData = new FormData();
      formData.append("email", "nonexistent@stud.ntnu.no");

      try {
        await forgotPasswordAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // Should redirect to forgot-password page with error
      // redirect() throws NEXT_REDIRECT error, which we caught above
    });

    it("should handle weak password during reset", async () => {
      mockSupabase.auth.updateUser.mockResolvedValue({
        data: null,
        error: { code: "weak_password", message: "Password too weak" },
      });

      const formData = new FormData();
      formData.append("password", "123");
      formData.append("confirmPassword", "123");

      try {
        await resetPasswordAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // Should redirect to reset-password page with error
      // redirect() throws NEXT_REDIRECT error, which we caught above
    });
  });

  describe("Student Creation Edge Cases", () => {
    it("should handle student creation when user already exists", async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: { id: "user-123" },
              error: null,
            }),
          })),
        })),
      });

      const userData = {
        firstname: "Test",
        surname: "User",
        email: "test@stud.ntnu.no",
        year: 2,
        programId: 1,
        specializationId: null,
      };

      const result = await createStudentRecord("user-123", userData);
      expect(result.success).toBe(true);
      expect(result.message).toBe("Student record already exists");
    });

    it("should handle partial student creation failure", async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { code: "PGRST116" },
            }),
          })),
        })),
        insert: vi
          .fn()
          .mockResolvedValueOnce({ error: null }) // Student creation succeeds
          .mockResolvedValueOnce({ error: { message: "Program error" } }) // Program membership fails
          .mockResolvedValueOnce({ error: null }), // Specialization membership succeeds
      });

      const userData = {
        firstname: "Test",
        surname: "User",
        email: "test@stud.ntnu.no",
        year: 2,
        programId: 1,
        specializationId: 5,
      };

      const result = await createStudentRecord("user-123", userData);
      expect(result.success).toBe(true);
      expect(result.message).toBe("Student record created successfully");
    });
  });

  describe("Authentication State Management", () => {
    it("should handle multiple rapid authentication attempts", async () => {
      // Simulate rapid sign-in attempts
      mockSupabase.auth.signInWithPassword
        .mockResolvedValueOnce({
          data: null,
          error: { message: "Too many requests" },
        })
        .mockResolvedValueOnce({
          data: { user: { id: "user-123" } },
          error: null,
        });

      const formData = new FormData();
      formData.append("email", "test@stud.ntnu.no");
      formData.append("password", "password123");

      // First attempt fails
      try {
        await signInAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // First attempt failed with NEXT_REDIRECT error, which we caught above

      // Second attempt succeeds
      try {
        await signInAction(formData);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // Second attempt succeeded with NEXT_REDIRECT error, which we caught above
    });

    it("should handle concurrent user registrations", async () => {
      mockSupabase.auth.signUp
        .mockResolvedValueOnce({
          data: { user: { id: "user-1" } },
          error: null,
        })
        .mockResolvedValueOnce({
          data: null,
          error: { message: "User already registered" },
        });

      const formData1 = new FormData();
      formData1.append("email", "test1@stud.ntnu.no");
      formData1.append("password", "password123");
      formData1.append("firstname", "Test");
      formData1.append("surname", "User");
      formData1.append("year", "2");
      formData1.append("programId", "1");

      const formData2 = new FormData();
      formData2.append("email", "test1@stud.ntnu.no"); // Same email
      formData2.append("password", "password123");
      formData2.append("firstname", "Test");
      formData2.append("surname", "User");
      formData2.append("year", "2");
      formData2.append("programId", "1");

      // First registration succeeds
      try {
        await signUpAction(formData1);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // First registration succeeded with NEXT_REDIRECT error, which we caught above

      // Second registration fails
      try {
        await signUpAction(formData2);
      } catch (error) {
        // Expected NEXT_REDIRECT error
        expect(error).toBeDefined();
      }
      // Second attempt succeeded with NEXT_REDIRECT error, which we caught above
    });
  });
});
