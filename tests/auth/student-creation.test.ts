import { describe, it, expect, vi, beforeEach } from "vitest";
import { createStudentRecord } from "@/app/actions";
import { createClient } from "@/utils/supabase/server";

// Mock dependencies
vi.mock("@/utils/supabase/server");

const mockSupabase = {
  from: vi.fn(),
  auth: {
    updateUser: vi.fn(),
  },
};

const mockFrom = vi.fn();
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockSingle = vi.fn();
const mockInsert = vi.fn();

describe("Student Creation", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockFrom.mockReturnValue({
      select: mockSelect,
      insert: mockInsert,
    });

    mockSelect.mockReturnValue({
      eq: mockEq,
    });

    mockEq.mockReturnValue({
      single: mockSingle,
    });

    mockSupabase.from = mockFrom;
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any);
  });

  describe("createStudentRecord", () => {
    it("should successfully create student record with all data", async () => {
      // Mock that no existing student exists
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: "PGRST116" }, // No rows found
      });

      // Mock successful insertions
      mockInsert.mockResolvedValue({ error: null });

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

      // Verify student record creation
      expect(mockFrom).toHaveBeenCalledWith("Student");
      expect(mockInsert).toHaveBeenCalledWith({
        id: "user-123",
        firstname: "Test",
        surname: "User",
        email: "test@stud.ntnu.no",
        year: 2,
        created_at: expect.any(String),
      });

      // Verify program membership creation
      expect(mockInsert).toHaveBeenCalledWith({
        student: "user-123",
        group: 1,
        role: "student",
      });

      // Verify specialization membership creation
      expect(mockInsert).toHaveBeenCalledWith({
        student: "user-123",
        group: 5,
        role: "student",
      });

      // Verify user metadata update
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        data: {
          pendingStudentCreation: false,
        },
      });
    });

    it("should create student record without specialization", async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: "PGRST116" },
      });

      mockInsert.mockResolvedValue({ error: null });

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

      // Should only create student record and program membership
      expect(mockInsert).toHaveBeenCalledTimes(2);
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        data: {
          pendingStudentCreation: false,
        },
      });
    });

    it("should handle existing student record", async () => {
      // Mock that student already exists
      mockSingle.mockResolvedValue({
        data: { id: "user-123" },
        error: null,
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
      expect(result.message).toBe("Student record already exists");

      // Should not create any new records
      expect(mockInsert).not.toHaveBeenCalled();
      expect(mockSupabase.auth.updateUser).not.toHaveBeenCalled();
    });

    it("should handle student creation error", async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: "PGRST116" },
      });

      // Mock student insertion failure
      mockInsert.mockResolvedValueOnce({
        error: { message: "Database error" },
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

      expect(result.success).toBe(false);
      expect(result.message).toBe("Database error");
    });

    it("should continue even if program membership fails", async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: "PGRST116" },
      });

      // Mock successful student creation, failed program membership, successful specialization
      mockInsert
        .mockResolvedValueOnce({ error: null }) // Student creation
        .mockResolvedValueOnce({ error: { message: "Program error" } }) // Program membership
        .mockResolvedValueOnce({ error: null }); // Specialization membership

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

      // Should still update user metadata even if some memberships failed
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        data: {
          pendingStudentCreation: false,
        },
      });
    });

    it("should continue even if specialization membership fails", async () => {
      mockSingle.mockResolvedValue({
        data: null,
        error: { code: "PGRST116" },
      });

      // Mock successful student and program creation, failed specialization
      mockInsert
        .mockResolvedValueOnce({ error: null }) // Student creation
        .mockResolvedValueOnce({ error: null }) // Program membership
        .mockResolvedValueOnce({ error: { message: "Specialization error" } }); // Specialization membership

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

      // Should still update user metadata
      expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
        data: {
          pendingStudentCreation: false,
        },
      });
    });

    it("should handle unexpected errors", async () => {
      // Mock unexpected error
      mockSingle.mockRejectedValue(new Error("Unexpected error"));

      const userData = {
        firstname: "Test",
        surname: "User",
        email: "test@stud.ntnu.no",
        year: 2,
        programId: 1,
        specializationId: 5,
      };

      const result = await createStudentRecord("user-123", userData);

      expect(result.success).toBe(false);
      expect(result.message).toBe(
        "An error occurred while creating the student record"
      );
    });
  });
});
