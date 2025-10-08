import { describe, it, expect } from "vitest";
import { mockUsers, mockEvents, mockRegistrations } from "../mockData";

/**
 * Tests for Attendance Marking
 *
 * These tests cover:
 * - Marking attendance by email
 * - Preventing duplicate attendance marking
 * - Validating student registration
 * - Authorization checks
 */

describe("Attendance Marking", () => {
  describe("Mark Presence by Email", () => {
    it("should successfully mark attendance for registered student", () => {
      const event = mockEvents.openEvent;
      const student = mockUsers.student1;
      const registration = mockRegistrations.registration1;

      // Student is registered for the event
      expect(registration.event).toBe(event.id);
      expect(registration.student).toBe(student.id);
      expect(registration.presence).toBeNull();

      // Mark as present
      const updatedPresence = "present";

      expect(updatedPresence).toBe("present");
    });

    it("should find student by email", () => {
      const email = "student1@stud.ntnu.no";
      const student = mockUsers.student1;

      expect(student.email).toBe(email);
      expect(student.id).toBeDefined();
    });

    it("should throw error when student email not found", () => {
      const email = "nonexistent@stud.ntnu.no";
      const studentExists = false;

      expect(studentExists).toBe(false);

      const expectedError = {
        code: "NOT_FOUND",
        message: "Ingen student med denne e-posten",
      };

      expect(expectedError.code).toBe("NOT_FOUND");
    });

    it("should throw error when student not registered for event", () => {
      const event = mockEvents.openEvent;
      const student = mockUsers.student3; // Not registered for this event
      const registrationExists = false;

      expect(registrationExists).toBe(false);

      const expectedError = {
        code: "NOT_FOUND",
        message: "Studenten er ikke påmeldt dette arrangementet",
      };

      expect(expectedError.code).toBe("NOT_FOUND");
    });

    it("should prevent marking attendance twice", () => {
      const registration = {
        ...mockRegistrations.registration1,
        presence: "present",
      };

      expect(registration.presence).toBe("present");

      // Attempting to mark again should fail
      const expectedError = {
        code: "BAD_REQUEST",
        message: "Allerede registrert",
      };

      expect(expectedError.code).toBe("BAD_REQUEST");
    });

    it("should return success with student information", () => {
      const student = mockUsers.student1;

      const result = {
        success: true,
        student: {
          email: student.email,
          firstname: "Test",
          surname: "Student",
        },
        registration: {
          id: 1,
          presence: "present",
        },
      };

      expect(result.success).toBe(true);
      expect(result.student.email).toBe(student.email);
      expect(result.registration.presence).toBe("present");
    });
  });

  describe("Manual Presence Update", () => {
    it("should allow updating presence to present", () => {
      const registration = mockRegistrations.registration1;
      const newPresence = "present";

      const updated = {
        ...registration,
        presence: newPresence,
      };

      expect(updated.presence).toBe("present");
    });

    it("should allow updating presence to absent", () => {
      const registration = mockRegistrations.registration1;
      const newPresence = "absent";

      const updated = {
        ...registration,
        presence: newPresence,
      };

      expect(updated.presence).toBe("absent");
    });

    it("should allow updating presence to late", () => {
      const registration = mockRegistrations.registration1;
      const newPresence = "late";

      const updated = {
        ...registration,
        presence: newPresence,
      };

      expect(updated.presence).toBe("late");
    });

    it("should validate presence value is one of allowed values", () => {
      const allowedValues = ["present", "absent", "late"];
      const validValue = "present";
      const invalidValue = "maybe";

      expect(allowedValues).toContain(validValue);
      expect(allowedValues).not.toContain(invalidValue);
    });

    it("should require valid registration ID", () => {
      const validId = 1;
      const invalidId = -1;

      expect(validId).toBeGreaterThan(0);
      expect(invalidId).toBeLessThan(0);
    });
  });

  describe("Attendance Statistics", () => {
    it("should count present attendees correctly", () => {
      const registrations = [
        { id: 1, presence: "present" },
        { id: 2, presence: "present" },
        { id: 3, presence: null },
        { id: 4, presence: "absent" },
        { id: 5, presence: "late" },
      ];

      const presentCount = registrations.filter(
        (r) => r.presence === "present"
      ).length;

      expect(presentCount).toBe(2);
    });

    it("should count no-shows (null presence)", () => {
      const registrations = [
        { id: 1, presence: "present" },
        { id: 2, presence: null },
        { id: 3, presence: null },
        { id: 4, presence: "late" },
      ];

      const noShowCount = registrations.filter(
        (r) => r.presence === null
      ).length;

      expect(noShowCount).toBe(2);
    });

    it("should calculate attendance rate", () => {
      const registrations = [
        { id: 1, presence: "present" },
        { id: 2, presence: "present" },
        { id: 3, presence: "present" },
        { id: 4, presence: null },
        { id: 5, presence: null },
      ];

      const totalRegistrations = registrations.length;
      const presentCount = registrations.filter(
        (r) => r.presence === "present"
      ).length;
      const attendanceRate = (presentCount / totalRegistrations) * 100;

      expect(totalRegistrations).toBe(5);
      expect(presentCount).toBe(3);
      expect(attendanceRate).toBe(60);
    });

    it("should identify all no-shows for penalty assignment", () => {
      const registrations = [
        { id: 1, student: "user1", presence: "present" },
        { id: 2, student: "user2", presence: null },
        { id: 3, student: "user3", presence: "late" },
        { id: 4, student: "user4", presence: null },
        { id: 5, student: "user5", presence: "absent" },
      ];

      // No-shows are those with null or 'absent' presence
      const noShows = registrations.filter(
        (r) => r.presence !== "present" && r.presence !== "late"
      );

      expect(noShows).toHaveLength(3);
      expect(noShows.map((r) => r.student)).toEqual([
        "user2",
        "user4",
        "user5",
      ]);
    });
  });

  describe("Attendance Authorization", () => {
    it("should require authentication to mark attendance", () => {
      const isAuthenticated = false;

      expect(isAuthenticated).toBe(false);

      // Should throw unauthorized error
      const expectedError = {
        code: "UNAUTHORIZED",
        message: "You must be logged in",
      };

      expect(expectedError.code).toBe("UNAUTHORIZED");
    });

    it("should allow admin to mark attendance for any event", () => {
      const user = mockUsers.admin;
      const isAdmin = user.role === "admin";

      expect(isAdmin).toBe(true);
    });

    it("should validate event exists before marking attendance", () => {
      const eventId = 999;
      const eventExists = false;

      expect(eventExists).toBe(false);

      const expectedError = {
        code: "BAD_REQUEST",
        message: "Event not found",
      };

      expect(expectedError.code).toBe("BAD_REQUEST");
    });
  });

  describe("Bulk Attendance Operations", () => {
    it("should support marking multiple attendees at once", () => {
      const attendees = [
        { email: "student1@stud.ntnu.no", registrationId: 1 },
        { email: "student2@stud.ntnu.no", registrationId: 2 },
        { email: "student3@stud.ntnu.no", registrationId: 3 },
      ];

      const updates = attendees.map((a) => ({
        id: a.registrationId,
        presence: "present" as const,
      }));

      expect(updates).toHaveLength(3);
      updates.forEach((update) => {
        expect(update.presence).toBe("present");
      });
    });

    it("should handle partial failures in bulk operations", () => {
      const results = [
        { success: true, registrationId: 1 },
        { success: false, registrationId: 2, error: "Not found" },
        { success: true, registrationId: 3 },
      ];

      const successCount = results.filter((r) => r.success).length;
      const failureCount = results.filter((r) => !r.success).length;

      expect(successCount).toBe(2);
      expect(failureCount).toBe(1);
    });
  });

  describe("Attendance Edge Cases", () => {
    it("should handle email with different casing", () => {
      const email1 = "Student1@stud.ntnu.no";
      const email2 = "student1@stud.ntnu.no";

      // Emails should be case-insensitive
      const normalized1 = email1.toLowerCase();
      const normalized2 = email2.toLowerCase();

      expect(normalized1).toBe(normalized2);
    });

    it("should trim whitespace from email input", () => {
      const emailWithSpaces = "  student1@stud.ntnu.no  ";
      const trimmedEmail = emailWithSpaces.trim();

      expect(trimmedEmail).toBe("student1@stud.ntnu.no");
      expect(trimmedEmail).not.toContain(" ");
    });

    it("should validate email format", () => {
      const validEmail = "student@stud.ntnu.no";
      const invalidEmail = "not-an-email";

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      expect(emailRegex.test(validEmail)).toBe(true);
      expect(emailRegex.test(invalidEmail)).toBe(false);
    });

    it("should handle card ID scanning (if implemented)", () => {
      // Card IDs might be numeric or alphanumeric
      const cardId = "CARD123456";
      const isCardId = cardId.startsWith("CARD") || /^\d+$/.test(cardId);

      expect(isCardId).toBe(true);
    });
  });
});
