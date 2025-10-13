/**
 * Mock data for testing event registration and penalties
 */

export const mockUsers = {
  student1: {
    id: "11111111-1111-1111-1111-111111111111",
    email: "student1@stud.ntnu.no",
    year: 3,
    groups: [1, 2], // Member of groups 1 and 2
  },
  student2: {
    id: "22222222-2222-2222-2222-222222222222",
    email: "student2@stud.ntnu.no",
    year: 1,
    groups: [1], // Member of group 1 only
  },
  student3: {
    id: "33333333-3333-3333-3333-333333333333",
    email: "student3@stud.ntnu.no",
    year: 5,
    groups: [3], // Member of group 3 only
  },
  studentWithPenalties: {
    id: "44444444-4444-4444-4444-444444444444",
    email: "penalized@stud.ntnu.no",
    year: 2,
    groups: [1],
    penalties: [
      { weight: 1, reason: "Ikke møtt opp", source_event: 3 },
      { weight: 1, reason: "Ikke møtt opp", source_event: 2 },
      { weight: 1, reason: "Ikke møtt opp", source_event: 1 },
    ],
  },
  admin: {
    id: "99999999-9999-9999-9999-999999999999",
    email: "admin@teknologiporten.no",
    role: "admin",
  },
};

export const mockEvents = {
  openEvent: {
    id: 1,
    title: "Åpent arrangement",
    description: "Et arrangement åpent for alle",
    start_time: new Date("2025-12-01T18:00:00Z"),
    end_time: new Date("2025-12-01T22:00:00Z"),
    location: "Realfagsbygget",
    restaurant: "Cibus",
    company: 1,
    active: true,
    registration_type: "open" as const,
    total_capacity: 50,
  },
  poolBasedEvent: {
    id: 2,
    title: "Pool-basert arrangement",
    description: "Et arrangement med pools",
    start_time: new Date("2025-12-05T18:00:00Z"),
    end_time: new Date("2025-12-05T22:00:00Z"),
    location: "Hovedbygget",
    restaurant: "Hangaren",
    company: 1,
    active: true,
    registration_type: "pools" as const,
    total_capacity: null,
  },
  fullEvent: {
    id: 3,
    title: "Fullt arrangement",
    description: "Et fullt arrangement",
    start_time: new Date("2025-12-10T18:00:00Z"),
    end_time: new Date("2025-12-10T22:00:00Z"),
    location: "Stripa",
    restaurant: "Deli de Luca",
    company: 2,
    active: true,
    registration_type: "open" as const,
    total_capacity: 2, // Small capacity for testing
  },
};

export const mockPools = {
  pool1: {
    id: "pool-1",
    name: "Pool 1 - 3. trinn, Gruppe 1 og 2",
    capacity: 20,
    activation_date: new Date("2025-11-01T00:00:00Z"),
    event: 2,
    permissions: [
      { group_id: 1, year_restriction: 3 },
      { group_id: 2, year_restriction: 3 },
    ],
  },
  pool2: {
    id: "pool-2",
    name: "Pool 2 - 1. trinn, Gruppe 1",
    capacity: 15,
    activation_date: new Date("2025-11-01T00:00:00Z"),
    event: 2,
    permissions: [{ group_id: 1, year_restriction: 1 }],
  },
  pool3: {
    id: "pool-3",
    name: "Pool 3 - 5. trinn, Gruppe 3",
    capacity: 10,
    activation_date: new Date("2025-11-01T00:00:00Z"),
    event: 2,
    permissions: [{ group_id: 3, year_restriction: 5 }],
  },
  fullPool: {
    id: "pool-full",
    name: "Full Pool",
    capacity: 1,
    activation_date: new Date("2025-11-01T00:00:00Z"),
    event: 2,
    permissions: [{ group_id: 1, year_restriction: 3 }],
  },
};

export const mockGroups = {
  group1: {
    id: 1,
    name: "Smørekoppen",
  },
  group2: {
    id: 2,
    name: "H.M. Aarhønen",
  },
  group3: {
    id: 3,
    name: "EMIL",
  },
};

export const mockCompanies = {
  company1: {
    id: 1,
    name: "DNV",
  },
  company2: {
    id: 2,
    name: "Equinor",
  },
};

export const mockRegistrations = {
  registration1: {
    id: 1,
    event: 1,
    student: mockUsers.student1.id,
    pool: null,
    status: "registered" as const,
    presence: null,
    created_at: new Date("2025-11-15T10:00:00Z"),
  },
  registration2: {
    id: 2,
    event: 2,
    student: mockUsers.student1.id,
    pool: mockPools.pool1.id,
    status: "registered" as const,
    presence: null,
    created_at: new Date("2025-11-15T11:00:00Z"),
  },
  waitlistRegistration: {
    id: 3,
    event: 3,
    student: mockUsers.student2.id,
    pool: null,
    status: "waitlist" as const,
    presence: null,
    created_at: new Date("2025-11-15T12:00:00Z"),
  },
};
