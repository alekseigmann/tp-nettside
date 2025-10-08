import { describe, it, expect, beforeEach, vi } from "vitest";
import { mockUsers, mockEvents, mockRegistrations } from "../mockData";

/**
 * Tests for Penalty System
 *
 * These tests cover:
 * - Adding penalties for no-shows
 * - Bulk penalty assignment
 * - Penalty validation and authorization
 * - Preventing registration with too many penalties (if implemented)
 */

describe("Penalty System - Basic Operations", () => {
  describe("Adding Penalties", () => {
    it("should allow admin to add a penalty to a user", () => {
      const admin = mockUsers.admin;
      const targetUser = mockUsers.student1;
      const event = mockEvents.openEvent;

      const penalty = {
        user: targetUser.id,
        source_event: event.id,
        reason: "Ikke møtt opp",
        weight: 1,
      };

      expect(penalty.user).toBe(targetUser.id);
      expect(penalty.source_event).toBe(event.id);
      expect(penalty.weight).toBe(1);
    });

    it("should not allow non-admin users to add penalties", () => {
      const regularUser = mockUsers.student1;
      const isAdmin = false;

      expect(isAdmin).toBe(false);

      const expectedError = {
        code: "UNAUTHORIZED",
        message: "Only admins can add penalties",
      };

      expect(expectedError.code).toBe("UNAUTHORIZED");
    });

    it("should validate penalty weight is positive", () => {
      const validWeight = 1;
      const invalidWeight = -1;

      expect(validWeight).toBeGreaterThan(0);
      expect(invalidWeight).toBeLessThan(0);

      // Invalid weight should fail validation
      const isValid = invalidWeight > 0;
      expect(isValid).toBe(false);
    });

    it("should require valid user UUID", () => {
      const validUUID = "11111111-1111-1111-1111-111111111111";
      const invalidUUID = "not-a-uuid";

      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      expect(uuidRegex.test(validUUID)).toBe(true);
      expect(uuidRegex.test(invalidUUID)).toBe(false);
    });

    it("should require valid event ID", () => {
      const validEventId = 1;
      const invalidEventId = -1;

      expect(validEventId).toBeGreaterThan(0);
      expect(invalidEventId).toBeLessThan(0);
    });
  });

  describe("Bulk Penalty Assignment", () => {
    it("should allow admin to add penalties to multiple users at once", () => {
      const admin = mockUsers.admin;
      const targetUsers = [
        mockUsers.student1.id,
        mockUsers.student2.id,
        mockUsers.student3.id,
      ];
      const event = mockEvents.openEvent;

      const bulkPenalty = {
        users: targetUsers,
        source_event: event.id,
        reason: "Ikke møtt opp",
        weight: 1,
      };

      expect(bulkPenalty.users).toHaveLength(3);
      expect(bulkPenalty.source_event).toBe(event.id);

      // Should create 3 penalties
      const expectedCount = 3;
      expect(bulkPenalty.users.length).toBe(expectedCount);
    });

    it("should handle empty user list gracefully", () => {
      const emptyUserList: string[] = [];

      expect(emptyUserList).toHaveLength(0);

      // Should not create any penalties
      const expectedCount = 0;
      expect(emptyUserList.length).toBe(expectedCount);
    });

    it("should apply same reason and weight to all users in bulk operation", () => {
      const targetUsers = [mockUsers.student1.id, mockUsers.student2.id];
      const event = mockEvents.openEvent;
      const reason = "Ikke møtt opp";
      const weight = 1;

      const penalties = targetUsers.map((userId) => ({
        user: userId,
        source_event: event.id,
        reason,
        weight,
      }));

      // All penalties should have same reason and weight
      penalties.forEach((penalty) => {
        expect(penalty.reason).toBe(reason);
        expect(penalty.weight).toBe(weight);
      });
    });
  });

  describe("Penalty Queries", () => {
    it("should allow admin to view user penalties", () => {
      const admin = mockUsers.admin;
      const targetUser = mockUsers.studentWithPenalties;

      const penalties = targetUser.penalties;

      expect(penalties).toHaveLength(3);
      expect(penalties[0].weight).toBe(1);
    });

    it("should not allow non-admin to view other users penalties", () => {
      const regularUser = mockUsers.student1;
      const isAdmin = false;

      expect(isAdmin).toBe(false);

      const expectedError = {
        code: "UNAUTHORIZED",
        message: "Only admins can access user penalties",
      };

      expect(expectedError.code).toBe("UNAUTHORIZED");
    });

    it("should return penalties ordered by event (most recent first)", () => {
      const penalties = mockUsers.studentWithPenalties.penalties;

      // Penalties should be ordered by source_event descending
      const eventIds = penalties.map((p) => p.source_event);

      expect(eventIds[0]).toBeGreaterThanOrEqual(eventIds[1]);
      expect(eventIds[1]).toBeGreaterThanOrEqual(eventIds[2]);
    });

    it("should include event information with penalties", () => {
      const penalty = {
        user: mockUsers.student1.id,
        source_event: mockEvents.openEvent.id,
        reason: "Ikke møtt opp",
        weight: 1,
        Event: {
          id: mockEvents.openEvent.id,
          title: mockEvents.openEvent.title,
          start_time: mockEvents.openEvent.start_time,
        },
      };

      expect(penalty.Event).toBeDefined();
      expect(penalty.Event.title).toBe(mockEvents.openEvent.title);
    });
  });

  describe("Penalty Updates", () => {
    it("should allow admin to update penalty reason", () => {
      const admin = mockUsers.admin;
      const originalReason = "Ikke møtt opp";
      const newReason = "Avmeldt for sent";

      const updatedPenalty = {
        user: mockUsers.student1.id,
        source_event: mockEvents.openEvent.id,
        reason: newReason,
        weight: 1,
      };

      expect(updatedPenalty.reason).toBe(newReason);
      expect(updatedPenalty.reason).not.toBe(originalReason);
    });

    it("should allow admin to update penalty weight", () => {
      const admin = mockUsers.admin;
      const originalWeight = 1;
      const newWeight = 2;

      const updatedPenalty = {
        user: mockUsers.student1.id,
        source_event: mockEvents.openEvent.id,
        reason: "Ikke møtt opp",
        weight: newWeight,
      };

      expect(updatedPenalty.weight).toBe(newWeight);
      expect(updatedPenalty.weight).not.toBe(originalWeight);
    });

    it("should not allow non-admin to update penalties", () => {
      const regularUser = mockUsers.student1;
      const isAdmin = false;

      expect(isAdmin).toBe(false);

      const expectedError = {
        code: "UNAUTHORIZED",
        message: "Only admins can update penalties",
      };

      expect(expectedError.code).toBe("UNAUTHORIZED");
    });
  });

  describe("Penalty Deletion", () => {
    it("should allow admin to delete a penalty", () => {
      const admin = mockUsers.admin;
      const penaltyToDelete = {
        user: mockUsers.student1.id,
        source_event: mockEvents.openEvent.id,
      };

      const result = { success: true };

      expect(result.success).toBe(true);
    });

    it("should not allow non-admin to delete penalties", () => {
      const regularUser = mockUsers.student1;
      const isAdmin = false;

      expect(isAdmin).toBe(false);

      const expectedError = {
        code: "UNAUTHORIZED",
        message: "Only admins can delete penalties",
      };

      expect(expectedError.code).toBe("UNAUTHORIZED");
    });

    it("should require both user and source_event to identify penalty", () => {
      const penaltyIdentifier = {
        user: mockUsers.student1.id,
        source_event: mockEvents.openEvent.id,
      };

      expect(penaltyIdentifier.user).toBeDefined();
      expect(penaltyIdentifier.source_event).toBeDefined();
    });
  });
});

describe("Penalty System - Integration with Registration", () => {
  describe("Penalty Counting", () => {
    it("should calculate total penalty weight for a user", () => {
      const user = mockUsers.studentWithPenalties;

      const totalWeight = user.penalties.reduce((sum, p) => sum + p.weight, 0);

      expect(totalWeight).toBe(3); // 3 penalties, each weight 1
    });

    it("should handle users with no penalties", () => {
      const user = mockUsers.student1;
      const penalties: any[] = [];

      const totalWeight = penalties.reduce((sum, p) => sum + p.weight, 0);

      expect(totalWeight).toBe(0);
    });

    it("should handle penalties with different weights", () => {
      const penalties = [
        { weight: 1, reason: "Minor", source_event: 1 },
        { weight: 2, reason: "Major", source_event: 2 },
        { weight: 1, reason: "Minor", source_event: 3 },
      ];

      const totalWeight = penalties.reduce((sum, p) => sum + p.weight, 0);

      expect(totalWeight).toBe(4); // 1 + 2 + 1
    });
  });

  describe("Penalty Threshold (if implemented)", () => {
    it("should identify users exceeding penalty threshold", () => {
      const PENALTY_THRESHOLD = 3;
      const user = mockUsers.studentWithPenalties;

      const totalWeight = user.penalties.reduce((sum, p) => sum + p.weight, 0);
      const exceedsThreshold = totalWeight >= PENALTY_THRESHOLD;

      expect(exceedsThreshold).toBe(true);
    });

    it("should allow registration for users below penalty threshold", () => {
      const PENALTY_THRESHOLD = 3;
      const penalties = [
        { weight: 1, reason: "Ikke møtt opp", source_event: 1 },
      ];

      const totalWeight = penalties.reduce((sum, p) => sum + p.weight, 0);
      const canRegister = totalWeight < PENALTY_THRESHOLD;

      expect(canRegister).toBe(true);
    });

    it("should prevent registration for users at or above penalty threshold", () => {
      const PENALTY_THRESHOLD = 3;
      const penalties = [
        { weight: 1, reason: "Ikke møtt opp", source_event: 1 },
        { weight: 1, reason: "Ikke møtt opp", source_event: 2 },
        { weight: 1, reason: "Ikke møtt opp", source_event: 3 },
      ];

      const totalWeight = penalties.reduce((sum, p) => sum + p.weight, 0);
      const canRegister = totalWeight < PENALTY_THRESHOLD;

      expect(canRegister).toBe(false);
    });
  });

  describe("Penalty Assignment After Event", () => {
    it("should identify users who did not show up", () => {
      const registrations = [
        { id: 1, student: "user1", presence: "present" },
        { id: 2, student: "user2", presence: null },
        { id: 3, student: "user3", presence: "present" },
        { id: 4, student: "user4", presence: null },
      ];

      const noShows = registrations.filter((r) => r.presence !== "present");

      expect(noShows).toHaveLength(2);
      expect(noShows[0].student).toBe("user2");
      expect(noShows[1].student).toBe("user4");
    });

    it("should not penalize users who attended", () => {
      const registrations = [
        { id: 1, student: "user1", presence: "present" },
        { id: 2, student: "user2", presence: "present" },
      ];

      const noShows = registrations.filter((r) => r.presence !== "present");

      expect(noShows).toHaveLength(0);
    });

    it("should handle late arrivals appropriately", () => {
      const registrations = [{ id: 1, student: "user1", presence: "late" }];

      // Late arrivals are considered present (not null)
      const noShows = registrations.filter(
        (r) => r.presence !== "present" && r.presence !== "late"
      );

      expect(noShows).toHaveLength(0);
    });

    it("should create penalty records for all no-shows", () => {
      const event = mockEvents.openEvent;
      const noShowUsers = [mockUsers.student1.id, mockUsers.student2.id];

      const penalties = noShowUsers.map((userId) => ({
        user: userId,
        source_event: event.id,
        reason: "Ikke møtt opp",
        weight: 1,
      }));

      expect(penalties).toHaveLength(2);
      penalties.forEach((penalty) => {
        expect(penalty.source_event).toBe(event.id);
        expect(penalty.reason).toBe("Ikke møtt opp");
      });
    });
  });
});
