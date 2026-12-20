# EventMatch - Authentication Middleware Tests

## Test Information

- Date: 20/12/2026
- Module: Authentication Middleware
- Endpoint: GET /api/auth/me
- Testing Method: Manual API Testing using PowerShell
- Database: PostgreSQL

## Test Results

| ID | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| AUTH-01 | Valid JWT token | Access granted | Authenticated successfully | PASS |
| AUTH-02 | Missing JWT token | Access denied | Authentication token is required | PASS |
| AUTH-03 | Invalid JWT token | Access denied | Invalid or expired token | PASS |
| AUTH-04 | Suspended account with valid token | Access denied | Account is not active | PASS |

## Security Features

- JWT signature verification.
- JWT expiration validation.
- Bearer token authentication.
- User identity verification.
- Database-based account status verification.
- Prevention of suspended account access.
- Password hash excluded from API responses.

## Test Summary

- Total executed tests: 4
- Passed: 4
- Failed: 0
- Success rate: 100%

## Additional Notes

The test account was restored to active status
after completing the suspended account test.

Expired token and role-based authorization tests
are planned for future testing.