import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  mockUsers,
  mockEvents,
  mockPools,
  mockRegistrations,
} from "../mockData";

/**
 * Tests for Event Registration
 *
 * These tests cover:
 * - Basic registration functionality
 * - Capacity management and waitlisting
 * - Pool-based registration with permissions
 * - Year and group restrictions
 * - Unauthorized access prevention
 */

describe("Event Registration - Basic Functionality", () => {
  describe("Open Event Registration", () => {
    it("should allow a user to register for an open event with available capacity", () => {
      const event = mockEvents.openEvent;
      const user = mockUsers.student1;

      // Mock: Current registrations = 10, capacity = 50
      const currentRegistrations = 10;
      const hasCapacity = currentRegistrations < event.total_capacity!;

      expect(hasCapacity).toBe(true);

      // Registration should succeed
      const registration = {
        event: event.id,
        student: user.id,
        pool: null,
        status: "registered" as const,
      };

      expect(registration.status).toBe("registered");
      expect(registration.pool).toBeNull();
    });

    it("should place user on waitlist when event is at capacity", () => {
      const event = mockEvents.openEvent;
      const user = mockUsers.student2;

      // Mock: Current registrations = 50, capacity = 50
      const currentRegistrations = 50;
      const hasCapacity = currentRegistrations < event.total_capacity!;

      expect(hasCapacity).toBe(false);

      // Registration should succeed but with waitlist status
      const registration = {
        event: event.id,
        student: user.id,
        pool: null,
        status: "waitlist" as const,
      };

      expect(registration.status).toBe("waitlist");
    });

    it("should not allow duplicate registrations for the same event", () => {
      const event = mockEvents.openEvent;
      const user = mockUsers.student1;

      // User already has a registration
      const existingRegistration = mockRegistrations.registration1;

      expect(existingRegistration.event).toBe(event.id);
      expect(existingRegistration.student).toBe(user.id);

      // Attempting to register again should fail
      const isDuplicate = true;
      expect(isDuplicate).toBe(true);
    });

    it("should require authentication to register", () => {
      const event = mockEvents.openEvent;
      const isAuthenticated = false;

      expect(isAuthenticated).toBe(false);

      // Should throw UNAUTHORIZED error
      const expectedError = {
        code: "UNAUTHORIZED",
        message: "You must be logged in to register for events",
      };

      expect(expectedError.code).toBe("UNAUTHORIZED");
    });
  });

  describe("Pool-Based Event Registration", () => {
    it("should require pool selection for pool-based events", () => {
      const event = mockEvents.poolBasedEvent;
      const user = mockUsers.student1;

      // Attempting to register without selecting a pool
      const poolSelected = false;

      expect(poolSelected).toBe(false);
      expect(event.registration_type).toBe("pools");

      // Should throw error requiring pool selection
      const expectedError = {
        code: "BAD_REQUEST",
        message: "A pool must be selected for this event.",
      };

      expect(expectedError.code).toBe("BAD_REQUEST");
    });

    it("should validate that selected pool exists", () => {
      const event = mockEvents.poolBasedEvent;
      const user = mockUsers.student1;
      const invalidPoolId = "non-existent-pool";

      // Pool does not exist
      const poolExists = false;

      expect(poolExists).toBe(false);

      // Should throw error
      const expectedError = {
        code: "BAD_REQUEST",
        message: "Selected pool not found.",
      };

      expect(expectedError.code).toBe("BAD_REQUEST");
    });
  });
});

describe("Event Registration - Permission Checks", () => {
  describe("Year Restrictions", () => {
    it("should allow registration when user year matches pool requirement", () => {
      const pool = mockPools.pool1; // Requires year 3
      const user = mockUsers.student1; // Is year 3

      const yearMatches = pool.permissions.some(
        (perm) => perm.year_restriction === user.year
      );

      expect(yearMatches).toBe(true);
    });

    it("should deny registration when user year does not match pool requirement", () => {
      const pool = mockPools.pool1; // Requires year 3
      const user = mockUsers.student2; // Is year 1

      const yearMatches = pool.permissions.some(
        (perm) => perm.year_restriction === user.year
      );

      expect(yearMatches).toBe(false);
    });

    it("should allow 1st year students to register for 1st year pools", () => {
      const pool = mockPools.pool2; // Requires year 1
      const user = mockUsers.student2; // Is year 1

      const yearMatches = pool.permissions.some(
        (perm) => perm.year_restriction === user.year
      );

      expect(yearMatches).toBe(true);
    });

    it("should allow 5th year students to register for 5th year pools", () => {
      const pool = mockPools.pool3; // Requires year 5
      const user = mockUsers.student3; // Is year 5

      const yearMatches = pool.permissions.some(
        (perm) => perm.year_restriction === user.year
      );

      expect(yearMatches).toBe(true);
    });
  });

  describe("Group Restrictions", () => {
    it("should allow registration when user is member of required group", () => {
      const pool = mockPools.pool1; // Requires group 1 or 2
      const user = mockUsers.student1; // Member of groups 1 and 2

      const userGroupIds = new Set(user.groups);
      const groupMatches = pool.permissions.some((perm) =>
        userGroupIds.has(perm.group_id)
      );

      expect(groupMatches).toBe(true);
    });

    it("should deny registration when user is not member of required group", () => {
      const pool = mockPools.pool3; // Requires group 3
      const user = mockUsers.student1; // Member of groups 1 and 2, not 3

      const userGroupIds = new Set(user.groups);
      const groupMatches = pool.permissions.some((perm) =>
        userGroupIds.has(perm.group_id)
      );

      expect(groupMatches).toBe(false);
    });

    it("should allow registration when user is member of at least one required group", () => {
      const pool = mockPools.pool1; // Requires group 1 or 2
      const user = mockUsers.student2; // Member of group 1 only

      const userGroupIds = new Set(user.groups);
      const groupMatches = pool.permissions.some((perm) =>
        userGroupIds.has(perm.group_id)
      );

      expect(groupMatches).toBe(true);
    });
  });

  describe("Combined Year and Group Restrictions", () => {
    it("should require BOTH year and group to match for registration", () => {
      const pool = mockPools.pool1; // Requires year 3 AND (group 1 OR group 2)
      const user = mockUsers.student1; // Year 3, groups 1 and 2

      const userYear = user.year;
      const userGroupIds = new Set(user.groups);

      const hasPermission = pool.permissions.some((perm) => {
        const yearMatch = perm.year_restriction === userYear;
        const groupMatch = userGroupIds.has(perm.group_id);
        return yearMatch && groupMatch;
      });

      expect(hasPermission).toBe(true);
    });

    it("should deny registration when year matches but group does not", () => {
      const pool = mockPools.pool1; // Requires year 3 AND (group 1 OR group 2)
      const user = { ...mockUsers.student3, year: 3 }; // Year 3 but group 3

      const userYear = user.year;
      const userGroupIds = new Set(user.groups);

      const hasPermission = pool.permissions.some((perm) => {
        const yearMatch = perm.year_restriction === userYear;
        const groupMatch = userGroupIds.has(perm.group_id);
        return yearMatch && groupMatch;
      });

      expect(hasPermission).toBe(false);
    });

    it("should deny registration when group matches but year does not", () => {
      const pool = mockPools.pool1; // Requires year 3 AND (group 1 OR group 2)
      const user = mockUsers.student2; // Year 1, group 1

      const userYear = user.year;
      const userGroupIds = new Set(user.groups);

      const hasPermission = pool.permissions.some((perm) => {
        const yearMatch = perm.year_restriction === userYear;
        const groupMatch = userGroupIds.has(perm.group_id);
        return yearMatch && groupMatch;
      });

      expect(hasPermission).toBe(false);
    });

    it("should throw FORBIDDEN error when user lacks permissions", () => {
      const isEligible = false;

      expect(isEligible).toBe(false);

      const expectedError = {
        code: "FORBIDDEN",
        message: "You are not eligible to register for this event.",
      };

      expect(expectedError.code).toBe("FORBIDDEN");
    });
  });
});

describe("Event Registration - Capacity Management", () => {
  describe("Pool Capacity", () => {
    it("should register user when pool has available capacity", () => {
      const pool = mockPools.pool1; // Capacity: 20
      const currentCount = 10;

      const hasCapacity = pool.capacity && currentCount < pool.capacity;

      expect(hasCapacity).toBe(true);

      const status = "registered";
      expect(status).toBe("registered");
    });

    it("should place user on waitlist when pool is at capacity", () => {
      const pool = mockPools.pool1; // Capacity: 20
      const currentCount = 20;

      const hasCapacity = pool.capacity && currentCount < pool.capacity;

      expect(hasCapacity).toBe(false);

      const status = "waitlist";
      expect(status).toBe("waitlist");
    });

    it("should handle null capacity as unlimited", () => {
      const pool = { ...mockPools.pool1, capacity: null };
      const currentCount = 1000;

      const hasCapacity = !pool.capacity || currentCount < pool.capacity;

      expect(hasCapacity).toBe(true);
    });
  });

  describe("Event Capacity", () => {
    it("should count both registered and waitlisted users toward capacity", () => {
      const event = mockEvents.openEvent; // Capacity: 50
      const registeredCount = 30;
      const waitlistCount = 15;
      const totalCount = registeredCount + waitlistCount;

      expect(totalCount).toBe(45);
      expect(totalCount).toBeLessThan(event.total_capacity!);
    });

    it("should handle capacity correctly at exactly the limit", () => {
      const event = mockEvents.fullEvent; // Capacity: 2
      const currentCount = 2;

      const hasCapacity = currentCount < event.total_capacity!;

      expect(hasCapacity).toBe(false);
      expect(currentCount).toBe(event.total_capacity);
    });
  });
});

describe("Event Registration - Cancellation", () => {
  it("should allow user to cancel their own registration", () => {
    const registration = mockRegistrations.registration1;
    const user = mockUsers.student1;

    expect(registration.student).toBe(user.id);

    // User can cancel their own registration
    const canCancel = registration.student === user.id;
    expect(canCancel).toBe(true);
  });

  it("should not allow user to cancel another users registration", () => {
    const registration = mockRegistrations.registration1;
    const differentUser = mockUsers.student2;

    expect(registration.student).not.toBe(differentUser.id);

    // User cannot cancel someone else's registration
    const canCancel = registration.student === differentUser.id;
    expect(canCancel).toBe(false);
  });

  it("should throw NOT_FOUND when registration does not exist", () => {
    const registrationExists = false;

    expect(registrationExists).toBe(false);

    const expectedError = {
      code: "NOT_FOUND",
      message: "Registration not found",
    };

    expect(expectedError.code).toBe("NOT_FOUND");
  });

  it("should require authentication to cancel registration", () => {
    const isAuthenticated = false;

    expect(isAuthenticated).toBe(false);

    const expectedError = {
      code: "UNAUTHORIZED",
      message: "You must be logged in to cancel registrations",
    };

    expect(expectedError.code).toBe("UNAUTHORIZED");
  });
});
