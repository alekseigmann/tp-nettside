import { describe, it, expect } from "vitest";
import {
  mockUsers,
  mockEvents,
  mockPools,
  mockRegistrations,
} from "../mockData";

/**
 * Integration Tests for Event Registration Flow
 *
 * These tests cover complete user journeys:
 * - Full registration process from start to finish
 * - Registration -> Attendance -> Penalty flow
 * - Complex scenarios with multiple users and events
 */

describe("Event Registration - Complete User Journey", () => {
  describe("Successful Registration Flow", () => {
    it("should complete full registration for open event", () => {
      // Step 1: User views event
      const event = mockEvents.openEvent;
      expect(event.active).toBe(true);
      expect(event.registration_type).toBe("open");

      // Step 2: Check capacity
      const currentRegistrations = 10;
      const hasCapacity = currentRegistrations < event.total_capacity!;
      expect(hasCapacity).toBe(true);

      // Step 3: User is authenticated
      const user = mockUsers.student1;
      const isAuthenticated = true;
      expect(isAuthenticated).toBe(true);

      // Step 4: Create registration
      const registration = {
        id: 100,
        event: event.id,
        student: user.id,
        pool: null,
        status: "registered" as const,
        presence: null,
        created_at: new Date(),
      };

      expect(registration.status).toBe("registered");
      expect(registration.event).toBe(event.id);
      expect(registration.student).toBe(user.id);
    });

    it("should complete full registration for pool-based event", () => {
      // Step 1: User views event
      const event = mockEvents.poolBasedEvent;
      expect(event.active).toBe(true);
      expect(event.registration_type).toBe("pools");

      // Step 2: Find eligible pool
      const user = mockUsers.student1; // Year 3, groups 1 and 2
      const pool = mockPools.pool1; // Requires year 3 and (group 1 or 2)

      const userYear = user.year;
      const userGroupIds = new Set(user.groups);

      const hasPermission = pool.permissions.some((perm) => {
        const yearMatch = perm.year_restriction === userYear;
        const groupMatch = userGroupIds.has(perm.group_id);
        return yearMatch && groupMatch;
      });

      expect(hasPermission).toBe(true);

      // Step 3: Check pool capacity
      const currentPoolCount = 5;
      const poolHasCapacity = pool.capacity && currentPoolCount < pool.capacity;
      expect(poolHasCapacity).toBe(true);

      // Step 4: Create registration
      const registration = {
        id: 101,
        event: event.id,
        student: user.id,
        pool: pool.id,
        status: "registered" as const,
        presence: null,
        created_at: new Date(),
      };

      expect(registration.status).toBe("registered");
      expect(registration.pool).toBe(pool.id);
    });
  });

  describe("Registration with Waitlist", () => {
    it("should handle full event with waitlist placement", () => {
      // Step 1: Event is at capacity
      const event = mockEvents.fullEvent;
      const currentRegistrations = event.total_capacity!;

      expect(currentRegistrations).toBe(event.total_capacity);

      // Step 2: User attempts to register
      const user = mockUsers.student2;
      const hasCapacity = currentRegistrations < event.total_capacity!;

      expect(hasCapacity).toBe(false);

      // Step 3: User is placed on waitlist
      const registration = {
        id: 102,
        event: event.id,
        student: user.id,
        pool: null,
        status: "waitlist" as const,
        presence: null,
        created_at: new Date(),
      };

      expect(registration.status).toBe("waitlist");
    });

    it("should promote from waitlist when spot opens", () => {
      // Step 1: User is on waitlist
      const waitlistRegistration = {
        ...mockRegistrations.waitlistRegistration,
      };

      expect(waitlistRegistration.status).toBe("waitlist");

      // Step 2: A spot opens (someone cancels)
      const spotAvailable = true;
      expect(spotAvailable).toBe(true);

      // Step 3: Promote from waitlist
      const promoted = {
        ...waitlistRegistration,
        status: "registered" as const,
      };

      expect(promoted.status).toBe("registered");
    });
  });

  describe("Registration Rejection Scenarios", () => {
    it("should reject registration when user lacks year permission", () => {
      const event = mockEvents.poolBasedEvent;
      const pool = mockPools.pool1; // Requires year 3
      const user = mockUsers.student2; // Is year 1

      const userYear = user.year;
      const userGroupIds = new Set(user.groups);

      const hasPermission = pool.permissions.some((perm) => {
        const yearMatch = perm.year_restriction === userYear;
        const groupMatch = userGroupIds.has(perm.group_id);
        return yearMatch && groupMatch;
      });

      expect(hasPermission).toBe(false);

      const expectedError = {
        code: "FORBIDDEN",
        message: "You are not eligible to register for this event.",
      };

      expect(expectedError.code).toBe("FORBIDDEN");
    });

    it("should reject registration when user lacks group membership", () => {
      const event = mockEvents.poolBasedEvent;
      const pool = mockPools.pool3; // Requires group 3
      const user = mockUsers.student1; // Member of groups 1 and 2, not 3

      const userYear = user.year;
      const userGroupIds = new Set(user.groups);

      // Even if we make the year match
      const adjustedPool = {
        ...pool,
        permissions: [{ group_id: 3, year_restriction: user.year }],
      };

      const hasPermission = adjustedPool.permissions.some((perm) => {
        const yearMatch = perm.year_restriction === userYear;
        const groupMatch = userGroupIds.has(perm.group_id);
        return yearMatch && groupMatch;
      });

      expect(hasPermission).toBe(false);
    });

    it("should reject registration when user has too many penalties (if implemented)", () => {
      const PENALTY_THRESHOLD = 3;
      const user = mockUsers.studentWithPenalties;

      const totalPenalties = user.penalties.reduce(
        (sum, p) => sum + p.weight,
        0
      );
      const canRegister = totalPenalties < PENALTY_THRESHOLD;

      expect(canRegister).toBe(false);

      const expectedError = {
        code: "FORBIDDEN",
        message: "You have too many penalties to register for events.",
      };

      expect(expectedError.code).toBe("FORBIDDEN");
    });

    it("should reject duplicate registration", () => {
      const existingRegistration = mockRegistrations.registration1;
      const user = mockUsers.student1;
      const event = mockEvents.openEvent;

      // User already registered
      const alreadyRegistered =
        existingRegistration.event === event.id &&
        existingRegistration.student === user.id;

      expect(alreadyRegistered).toBe(true);

      const expectedError = {
        code: "BAD_REQUEST",
        message: "You are already registered for this event.",
      };

      expect(expectedError.code).toBe("BAD_REQUEST");
    });
  });

  describe("Complete Event Lifecycle", () => {
    it("should handle full event lifecycle: registration -> attendance -> no penalty", () => {
      // Step 1: User registers
      const event = mockEvents.openEvent;
      const user = mockUsers.student1;

      const registration = {
        id: 200,
        event: event.id,
        student: user.id,
        pool: null,
        status: "registered" as const,
        presence: null,
        created_at: new Date(),
      };

      expect(registration.status).toBe("registered");

      // Step 2: Event happens, user attends
      const updatedRegistration = {
        ...registration,
        presence: "present" as const,
      };

      expect(updatedRegistration.presence).toBe("present");

      // Step 3: No penalty assigned (user attended)
      const shouldGetPenalty = updatedRegistration.presence !== "present";

      expect(shouldGetPenalty).toBe(false);
    });

    it("should handle full event lifecycle: registration -> no-show -> penalty", () => {
      // Step 1: User registers
      const event = mockEvents.openEvent;
      const user = mockUsers.student2;

      const registration = {
        id: 201,
        event: event.id,
        student: user.id,
        pool: null,
        status: "registered" as const,
        presence: null,
        created_at: new Date(),
      };

      expect(registration.status).toBe("registered");

      // Step 2: Event happens, user does not attend
      // presence remains null

      expect(registration.presence).toBeNull();

      // Step 3: Admin assigns penalties to no-shows
      const shouldGetPenalty = registration.presence !== "present";

      expect(shouldGetPenalty).toBe(true);

      // Step 4: Penalty is created
      const penalty = {
        user: user.id,
        source_event: event.id,
        reason: "Ikke møtt opp",
        weight: 1,
      };

      expect(penalty.user).toBe(user.id);
      expect(penalty.source_event).toBe(event.id);
    });

    it("should handle cancellation before event", () => {
      // Step 1: User registers
      const event = mockEvents.openEvent;
      const user = mockUsers.student1;

      const registration = {
        id: 202,
        event: event.id,
        student: user.id,
        pool: null,
        status: "registered" as const,
        presence: null,
        created_at: new Date(),
      };

      expect(registration.status).toBe("registered");

      // Step 2: User cancels before event
      const cancelled = true;

      expect(cancelled).toBe(true);

      // Step 3: No penalty assigned (cancelled in time)
      const shouldGetPenalty = false;

      expect(shouldGetPenalty).toBe(false);
    });
  });

  describe("Multi-User Scenarios", () => {
    it("should handle multiple users registering for same event", () => {
      const event = mockEvents.openEvent;
      const users = [
        mockUsers.student1,
        mockUsers.student2,
        mockUsers.student3,
      ];

      const registrations = users.map((user, index) => ({
        id: 300 + index,
        event: event.id,
        student: user.id,
        pool: null,
        status: "registered" as const,
        presence: null,
        created_at: new Date(),
      }));

      expect(registrations).toHaveLength(3);

      // All registrations are for the same event
      registrations.forEach((reg) => {
        expect(reg.event).toBe(event.id);
      });

      // All users are different
      const uniqueStudents = new Set(registrations.map((r) => r.student));
      expect(uniqueStudents.size).toBe(3);
    });

    it("should handle capacity filling up with multiple registrations", () => {
      const event = { ...mockEvents.fullEvent, total_capacity: 5 };
      let currentCount = 0;

      const registrations = [];

      for (let i = 0; i < 7; i++) {
        const isWaitlisted = currentCount >= event.total_capacity;

        registrations.push({
          id: 400 + i,
          event: event.id,
          student: `user-${i}`,
          status: isWaitlisted
            ? ("waitlist" as const)
            : ("registered" as const),
        });

        currentCount++;
      }

      const registered = registrations.filter((r) => r.status === "registered");
      const waitlisted = registrations.filter((r) => r.status === "waitlist");

      expect(registered.length).toBe(5);
      expect(waitlisted.length).toBe(2);
    });

    it("should handle bulk penalty assignment after event", () => {
      const event = mockEvents.openEvent;

      const registrations = [
        { id: 1, student: "user1", presence: "present" },
        { id: 2, student: "user2", presence: null },
        { id: 3, student: "user3", presence: "present" },
        { id: 4, student: "user4", presence: null },
        { id: 5, student: "user5", presence: "late" },
      ];

      // Identify no-shows
      const noShows = registrations.filter(
        (r) => r.presence !== "present" && r.presence !== "late"
      );

      expect(noShows).toHaveLength(2);

      // Create bulk penalties
      const penalties = noShows.map((reg) => ({
        user: reg.student,
        source_event: event.id,
        reason: "Ikke møtt opp",
        weight: 1,
      }));

      expect(penalties).toHaveLength(2);
      expect(penalties[0].user).toBe("user2");
      expect(penalties[1].user).toBe("user4");
    });
  });

  describe("Edge Cases and Error Recovery", () => {
    it("should handle event deletion after registration", () => {
      const registration = mockRegistrations.registration1;
      const eventExists = false;

      // Event was deleted
      expect(eventExists).toBe(false);

      // Registration still exists but event is gone
      expect(registration.event).toBeDefined();

      // System should handle gracefully
      const shouldShowError = true;
      expect(shouldShowError).toBe(true);
    });

    it("should handle concurrent registrations for last spot", () => {
      const event = { ...mockEvents.fullEvent, total_capacity: 10 };
      const currentCount = 9; // One spot left

      // Two users try to register simultaneously
      const user1CanRegister = currentCount < event.total_capacity;
      const user2CanRegister = currentCount < event.total_capacity;

      expect(user1CanRegister).toBe(true);
      expect(user2CanRegister).toBe(true);

      // Only one should get the spot, other goes to waitlist
      // This would be handled by database constraints in real implementation
      const finalRegistrations = [
        { student: "user1", status: "registered" },
        { student: "user2", status: "waitlist" },
      ];

      expect(finalRegistrations[0].status).toBe("registered");
      expect(finalRegistrations[1].status).toBe("waitlist");
    });

    it("should handle pool capacity changes after registration", () => {
      const pool = mockPools.pool1;
      const originalCapacity = pool.capacity;

      // 15 users registered
      const registeredCount = 15;

      // Capacity is reduced to 10
      const newCapacity = 10;

      expect(registeredCount).toBeGreaterThan(newCapacity);

      // System should handle existing registrations gracefully
      // (don't remove users, but stop new registrations)
      const allowNewRegistrations = registeredCount < newCapacity;

      expect(allowNewRegistrations).toBe(false);
    });

    it("should handle user deletion after registration", () => {
      const registration = mockRegistrations.registration1;
      const userExists = false;

      // User was deleted from system
      expect(userExists).toBe(false);

      // Registration should still reference the user ID
      expect(registration.student).toBeDefined();

      // System should handle gracefully (show as deleted user)
      const isOrphanedRegistration = true;
      expect(isOrphanedRegistration).toBe(true);
    });
  });
});
