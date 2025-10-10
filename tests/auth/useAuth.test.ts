import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useAuth } from "@/hooks/useAuth";
import { createClient } from "@/utils/supabase/client";

// Mock dependencies
vi.mock("@/utils/supabase/client");

const mockSupabase = {
  auth: {
    getSession: vi.fn(),
    onAuthStateChange: vi.fn(),
  },
};

describe("useAuth Hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createClient).mockReturnValue(mockSupabase as any);
  });

  it("should initialize with loading state", () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.user).toBe(null);
    expect(result.current.error).toBe(null);
  });

  it("should handle successful session retrieval", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@stud.ntnu.no",
      email_confirmed_at: new Date().toISOString(),
    };

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: mockUser } },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.error).toBe(null);
  });

  it("should handle session retrieval error", async () => {
    const mockError = new Error("Session error");

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: mockError,
    });

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.user).toBe(null);
    expect(result.current.error).toBe(mockError);
  });

  it("should handle auth state changes", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@stud.ntnu.no",
    };

    let authStateChangeCallback: any;

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
      authStateChangeCallback = callback;
      return {
        data: { subscription: { unsubscribe: vi.fn() } },
      };
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Simulate auth state change
    act(() => {
      authStateChangeCallback("SIGNED_IN", { user: mockUser });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isLoading).toBe(false);
  });

  it("should handle sign out event", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@stud.ntnu.no",
    };

    let authStateChangeCallback: any;

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: { user: mockUser } },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
      authStateChangeCallback = callback;
      return {
        data: { subscription: { unsubscribe: vi.fn() } },
      };
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.user).toEqual(mockUser);
    });

    // Simulate sign out
    act(() => {
      authStateChangeCallback("SIGNED_OUT", null);
    });

    expect(result.current.user).toBe(null);
    expect(result.current.isLoading).toBe(false);
  });

  it("should handle token refresh event", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@stud.ntnu.no",
    };

    let authStateChangeCallback: any;

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
      authStateChangeCallback = callback;
      return {
        data: { subscription: { unsubscribe: vi.fn() } },
      };
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Simulate token refresh
    act(() => {
      authStateChangeCallback("TOKEN_REFRESHED", { user: mockUser });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isLoading).toBe(false);
  });

  it("should handle password recovery event", async () => {
    const mockUser = {
      id: "user-123",
      email: "test@stud.ntnu.no",
    };

    let authStateChangeCallback: any;

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
      authStateChangeCallback = callback;
      return {
        data: { subscription: { unsubscribe: vi.fn() } },
      };
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // Simulate password recovery
    act(() => {
      authStateChangeCallback("PASSWORD_RECOVERY", { user: mockUser });
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isLoading).toBe(false);
  });

  it("should provide refreshAuth function", async () => {
    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });

    const { result } = renderHook(() => useAuth());

    expect(typeof result.current.refreshAuth).toBe("function");

    // Test refreshAuth function
    const mockUser = {
      id: "user-123",
      email: "test@stud.ntnu.no",
    };

    mockSupabase.auth.getSession.mockResolvedValueOnce({
      data: { session: { user: mockUser } },
      error: null,
    });

    await act(async () => {
      await result.current.refreshAuth();
    });

    expect(result.current.user).toEqual(mockUser);
  });

  it("should handle refreshAuth error", async () => {
    const mockError = new Error("Refresh error");

    mockSupabase.auth.getSession
      .mockResolvedValueOnce({
        data: { session: null },
        error: null,
      })
      .mockResolvedValueOnce({
        data: { session: null },
        error: mockError,
      });

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.refreshAuth();
    });

    expect(result.current.error).toBe(mockError);
    expect(result.current.user).toBe(null);
  });

  it("should cleanup subscription on unmount", () => {
    const mockUnsubscribe = vi.fn();

    mockSupabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });

    const { unmount } = renderHook(() => useAuth());

    unmount();

    expect(mockUnsubscribe).toHaveBeenCalled();
  });

  it("should handle console errors gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    mockSupabase.auth.getSession.mockRejectedValue(new Error("Network error"));

    mockSupabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      "Error getting auth session:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });
});
