# Testing Guide

This project uses [Vitest](https://vitest.dev/) for testing.

## Test Files

- `src/index.test.ts` - Basic plugin tests

## Running Tests

### Run all tests
```bash
pnpm test
```

### Run tests in watch mode
```bash
pnpm test:watch
```

## Current Tests

The current test suite covers:
- ✅ Plugin instance creation
- ✅ Error codes export

## Integration Tests

Integration tests that verify password validation with Better Auth require access to Better Auth's internal test utilities, which are not publicly exported. If you need to run integration tests, you can set up a test environment with Better Auth's source code.

Example integration test structure:

```typescript
import { getTestInstance } from "better-auth/src/test-utils/test-instance"
import { zxcvbnPlugin } from "./index"

describe("integration tests", async () => {
  const { client } = await getTestInstance({
    plugins: [zxcvbnPlugin()],
  })
  
  it("should reject weak passwords", async () => {
    const result = await client.signUp.email({
      email: "test@example.com",
      password: "123456",
      name: "Test User"
    })
    expect(result.error).toBeDefined()
    expect(result.error?.message).toContain("too weak")
  })

  it("should accept strong passwords", async () => {
    const result = await client.signUp.email({
      email: "test@example.com",
      password: "MyStr0ng!P@ssw0rd",
      name: "Test User"
    })
    expect(result.error).toBeNull()
  })
})
```

## CI/CD Integration

Add this to your CI workflow:

```yaml
- name: Run tests
  run: pnpm test
```
