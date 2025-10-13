import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET as authCallback } from "@/app/auth/callback/route";
import { GET as emailConfirm } from "@/app/auth/confirm/route";
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// Mock dependencies
vi.mock("@/utils/supabase/server");
vi.mock("next/headers");

// Mock NextResponse
vi.mock("next/server", () => ({
  NextResponse: {
    redirect: vi.fn().mockReturnValue({ type: "redirect" }),
  },
}));

const mockSupabase = {
  auth: {
    exchangeCodeForSession: vi.fn(),
    verifyOtp: vi.fn(),
  },
};

const mockCookies = vi.mocked(cookies);

describe("Email Confirmation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);

    // Mock cookies
    const mockCookieSet = vi.fn();
    mockCookies.mockReturnValue({
      set: mockCookieSet,
    } as any);
  });

  describe("Auth Callback Route", () => {
    it("should successfully exchange code for session", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@stud.ntnu.no",
        email_confirmed_at: new Date().toISOString(),
        user_metadata: {
          pendingStudentCreation: true,
        },
      };

      mockSupabase.auth.exchangeCodeForSession.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const request = new Request(
        "http://localhost:3000/auth/callback?code=test-code"
      );
      const response = await authCallback(request);

      expect(mockSupabase.auth.exchangeCodeForSession).toHaveBeenCalledWith(
        "test-code"
      );
      expect(response).toBeDefined();
    });

    it("should handle missing code parameter", async () => {
      const request = new Request("http://localhost:3000/auth/callback");
      const response = await authCallback(request);

      expect(mockSupabase.auth.exchangeCodeForSession).not.toHaveBeenCalled();
      expect(response).toBeDefined();
    });

    it("should handle exchange error", async () => {
      mockSupabase.auth.exchangeCodeForSession.mockResolvedValue({
        data: null,
        error: { message: "Invalid code" },
      });

      const request = new Request(
        "http://localhost:3000/auth/callback?code=invalid-code"
      );
      const response = await authCallback(request);

      expect(mockSupabase.auth.exchangeCodeForSession).toHaveBeenCalledWith(
        "invalid-code"
      );
      expect(response).toBeDefined();
    });

    it("should set cookie for newly confirmed user with pending student creation", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@stud.ntnu.no",
        email_confirmed_at: new Date().toISOString(),
        confirmed_at: null,
        user_metadata: {
          pendingStudentCreation: true,
        },
      };

      mockSupabase.auth.exchangeCodeForSession.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockCookieSet = vi.fn();
      mockCookies.mockReturnValue({
        set: mockCookieSet,
      } as any);

      const request = new Request(
        "http://localhost:3000/auth/callback?code=test-code"
      );
      await authCallback(request);

      expect(mockCookieSet).toHaveBeenCalledWith("newly_confirmed", "true", {
        maxAge: 60 * 5, // 5 minutes
        path: "/",
      });
    });

    it("should not set cookie for user without pending student creation", async () => {
      const mockUser = {
        id: "user-123",
        email: "test@stud.ntnu.no",
        email_confirmed_at: new Date().toISOString(),
        confirmed_at: null,
        user_metadata: {
          pendingStudentCreation: false,
        },
      };

      mockSupabase.auth.exchangeCodeForSession.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const mockCookieSet = vi.fn();
      mockCookies.mockReturnValue({
        set: mockCookieSet,
      } as any);

      const request = new Request(
        "http://localhost:3000/auth/callback?code=test-code"
      );
      await authCallback(request);

      expect(mockCookieSet).not.toHaveBeenCalled();
    });

    it("should handle redirect_to parameter", async () => {
      const mockUser = {
        id: "user-123",
        email_confirmed_at: new Date().toISOString(),
        user_metadata: {},
      };

      mockSupabase.auth.exchangeCodeForSession.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const request = new Request(
        "http://localhost:3000/auth/callback?code=test-code&redirect_to=/dashboard"
      );
      const response = await authCallback(request);

      expect(response).toBeDefined();
    });

    it("should handle unexpected errors", async () => {
      mockSupabase.auth.exchangeCodeForSession.mockRejectedValue(
        new Error("Unexpected error")
      );

      const request = new Request(
        "http://localhost:3000/auth/callback?code=test-code"
      );
      const response = await authCallback(request);

      expect(response).toBeDefined();
    });
  });

  describe("Email Confirm Route", () => {
    it("should successfully verify OTP", async () => {
      mockSupabase.auth.verifyOtp.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const request = new Request(
        "http://localhost:3000/auth/confirm?token_hash=test-token&type=email"
      );
      const response = await emailConfirm(request);

      expect(mockSupabase.auth.verifyOtp).toHaveBeenCalledWith({
        token_hash: "test-token",
        type: "email",
      });
      expect(response).toBeDefined();
    });

    it("should handle missing token_hash or type", async () => {
      const request = new Request(
        "http://localhost:3000/auth/confirm?token_hash=test-token"
      );
      const response = await emailConfirm(request);

      expect(mockSupabase.auth.verifyOtp).not.toHaveBeenCalled();
      expect(response).toBeDefined();
    });

    it("should handle verification error", async () => {
      mockSupabase.auth.verifyOtp.mockResolvedValue({
        data: null,
        error: { message: "Invalid token" },
      });

      const request = new Request(
        "http://localhost:3000/auth/confirm?token_hash=invalid-token&type=email"
      );
      const response = await emailConfirm(request);

      expect(response).toBeDefined();
    });

    it("should handle unexpected errors", async () => {
      mockSupabase.auth.verifyOtp.mockRejectedValue(
        new Error("Unexpected error")
      );

      const request = new Request(
        "http://localhost:3000/auth/confirm?token_hash=test-token&type=email"
      );
      const response = await emailConfirm(request);

      expect(response).toBeDefined();
    });

    it("should handle different verification types", async () => {
      mockSupabase.auth.verifyOtp.mockResolvedValue({
        data: { user: { id: "user-123" } },
        error: null,
      });

      const request = new Request(
        "http://localhost:3000/auth/confirm?token_hash=test-token&type=recovery"
      );
      const response = await emailConfirm(request);

      expect(mockSupabase.auth.verifyOtp).toHaveBeenCalledWith({
        token_hash: "test-token",
        type: "recovery",
      });
      expect(response).toBeDefined();
    });
  });
});
