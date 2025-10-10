# Test Suite for Teknologiporten Event System

This test suite provides comprehensive coverage for the event registration, penalty, and attendance systems.

## Setup

### Installation

First, install the testing dependencies:

```bash
pnpm install
```

This will install:

- `vitest` - Fast unit test framework
- `@vitest/ui` - Interactive UI for running tests
- `@vitest/coverage-v8` - Code coverage reporting

### Running Tests

```bash
# Run tests in watch mode (recommended for development)
pnpm test

# Run tests once (for CI/CD)
pnpm test:run

# Run tests with interactive UI
pnpm test:ui

# Run tests with coverage report
pnpm test:coverage
```

## Test Structure

```
tests/
├── setup.ts                    # Test setup and configuration
├── mockData.ts                 # Mock data for testing
├── events/
│   ├── registration.test.ts    # Event registration tests
│   ├── penalties.test.ts       # Penalty system tests
│   ├── attendance.test.ts      # Attendance marking tests
│   └── integration.test.ts     # Integration tests
└── README.md                   # This file
```

## Test Coverage

### 1. Event Registration Tests (`registration.test.ts`)

**Basic Functionality:**

- ✅ Open event registration with available capacity
- ✅ Waitlist placement when event is full
- ✅ Duplicate registration prevention
- ✅ Authentication requirements
- ✅ Pool selection for pool-based events
- ✅ Pool validation

**Permission Checks:**

- ✅ Year restriction validation
- ✅ Group membership validation
- ✅ Combined year and group restrictions
- ✅ Permission denial scenarios

**Capacity Management:**

- ✅ Pool capacity handling
- ✅ Event capacity handling
- ✅ Waitlist logic
- ✅ Null capacity (unlimited) handling

**Cancellation:**

- ✅ User can cancel own registration
- ✅ User cannot cancel others' registrations
- ✅ Non-existent registration handling

### 2. Penalty Tests (`penalties.test.ts`)

**Basic Operations:**

- ✅ Admin can add penalties
- ✅ Non-admin cannot add penalties
- ✅ Penalty weight validation
- ✅ UUID validation
- ✅ Event ID validation

**Bulk Operations:**

- ✅ Bulk penalty assignment
- ✅ Empty user list handling
- ✅ Consistent reason and weight application

**Queries:**

- ✅ Admin can view user penalties
- ✅ Non-admin cannot view penalties
- ✅ Penalties ordered by event
- ✅ Event information included

**Updates and Deletion:**

- ✅ Admin can update penalty reason
- ✅ Admin can update penalty weight
- ✅ Admin can delete penalties
- ✅ Non-admin restrictions

**Integration:**

- ✅ Total penalty weight calculation
- ✅ Penalty threshold checking
- ✅ No-show identification
- ✅ Penalty assignment after events

### 3. Attendance Tests (`attendance.test.ts`)

**Marking Attendance:**

- ✅ Mark attendance by email
- ✅ Find student by email
- ✅ Email not found handling
- ✅ Student not registered handling
- ✅ Duplicate attendance prevention
- ✅ Success response format

**Manual Updates:**

- ✅ Update presence to present
- ✅ Update presence to absent
- ✅ Update presence to late
- ✅ Presence value validation

**Statistics:**

- ✅ Count present attendees
- ✅ Count no-shows
- ✅ Calculate attendance rate
- ✅ Identify no-shows for penalties

**Authorization:**

- ✅ Authentication requirements
- ✅ Admin permissions
- ✅ Event validation

**Edge Cases:**

- ✅ Case-insensitive email handling
- ✅ Email whitespace trimming
- ✅ Email format validation
- ✅ Card ID scanning support

### 4. Integration Tests (`integration.test.ts`)

**Complete User Journeys:**

- ✅ Full registration for open events
- ✅ Full registration for pool-based events
- ✅ Registration with waitlist placement
- ✅ Waitlist promotion

**Rejection Scenarios:**

- ✅ Year permission rejection
- ✅ Group membership rejection
- ✅ Too many penalties rejection
- ✅ Duplicate registration rejection

**Event Lifecycle:**

- ✅ Registration → Attendance → No penalty
- ✅ Registration → No-show → Penalty
- ✅ Registration → Cancellation

**Multi-User Scenarios:**

- ✅ Multiple users registering
- ✅ Capacity filling up
- ✅ Bulk penalty assignment

**Edge Cases:**

- ✅ Event deletion after registration
- ✅ Concurrent registrations
- ✅ Pool capacity changes
- ✅ User deletion after registration

## Key Test Scenarios

### Scenario 1: Successful Registration Flow

```typescript
User views event → Check capacity → Authenticate → Create registration
```

**Validates:**

- Event is active
- Capacity is available
- User is authenticated
- Registration is created with correct status

### Scenario 2: Permission-Based Registration

```typescript
User views event → Find eligible pool → Check permissions → Create registration
```

**Validates:**

- Year matches pool requirement
- User is member of required group
- Pool has capacity
- Registration is created with correct pool

### Scenario 3: No-Show Penalty Flow

```typescript
User registers → Event happens → User doesn't attend → Admin assigns penalty
```

**Validates:**

- Registration is created
- Presence remains null
- No-show is identified
- Penalty is assigned correctly

### Scenario 4: Waitlist Management

```typescript
User registers → Event is full → Placed on waitlist → Spot opens → Promoted
```

**Validates:**

- Capacity check works
- Waitlist status is assigned
- Promotion logic works

## Mock Data

The test suite uses realistic mock data defined in `mockData.ts`:

- **Users**: Students with different years, groups, and penalty statuses
- **Events**: Open events, pool-based events, and full events
- **Pools**: Pools with various permission configurations
- **Registrations**: Different registration states

## Best Practices

### When Writing New Tests

1. **Use descriptive test names**: Tests should read like documentation
2. **Follow AAA pattern**: Arrange, Act, Assert
3. **Test one thing at a time**: Each test should validate one specific behavior
4. **Use mock data**: Leverage existing mock data or add new data as needed
5. **Test edge cases**: Don't just test the happy path

### Example Test Structure

```typescript
it("should allow registration when user year matches pool requirement", () => {
  // Arrange
  const pool = mockPools.pool1; // Requires year 3
  const user = mockUsers.student1; // Is year 3

  // Act
  const yearMatches = pool.permissions.some(
    (perm) => perm.year_restriction === user.year
  );

  // Assert
  expect(yearMatches).toBe(true);
});
```

## Continuous Integration

These tests are designed to run in CI/CD pipelines. Use:

```bash
pnpm test:run
```

This runs all tests once and exits, perfect for automated testing.

## Coverage Goals

Current coverage targets:

- **Registration logic**: 100%
- **Penalty system**: 100%
- **Attendance marking**: 100%
- **Permission checks**: 100%

Run `pnpm test:coverage` to see detailed coverage reports.

## Troubleshooting

### Tests failing after code changes

1. Check if the business logic has changed
2. Update mock data if needed
3. Adjust test expectations to match new behavior
4. Ensure all edge cases are still covered

### Mock data issues

1. Verify UUIDs are valid format
2. Check that relationships are consistent
3. Ensure dates are in correct format
4. Validate all required fields are present

## Future Improvements

Potential areas for expansion:

1. **API Integration Tests**: Test actual tRPC endpoints
2. **Database Tests**: Test with real database (using test database)
3. **E2E Tests**: Test complete user flows through UI
4. **Performance Tests**: Test system under load
5. **Security Tests**: Test authorization and authentication thoroughly

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure all existing tests pass
3. Add integration tests for complex flows
4. Update this README if adding new test categories
5. Maintain high code coverage

## Questions?

If you have questions about the tests or need help writing new ones, refer to:

- [Vitest Documentation](https://vitest.dev/)
- Existing test files for examples
- Mock data structure in `mockData.ts`
