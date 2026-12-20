
# EventMatch - Role-Based Authorization Tests

## Test Information

- Date: 20/12/2026
- Module: Authorization Middleware
- Testing method: Manual REST API testing using PowerShell
- Backend: Node.js / Express.js
- Database: PostgreSQL
- Authorization mechanism: Role-Based Access Control (RBAC)

## Objective

Verify that authenticated users can only access routes
permitted by their current roles and that unauthenticated
users cannot access protected resources.

## Tested Endpoints

- GET /api/auth/business-only
- GET /api/auth/admin-only

## Test Cases

| ID | Test Scenario | Expected HTTP Status | Result |
|---|---|---|---|
| RBAC-01 | Business owner accesses business route | 200 OK | PASS |
| RBAC-02 | Business owner accesses admin route | 403 Forbidden | PASS |
| RBAC-03 | Administrator accesses admin route | 200 OK | PASS |
| RBAC-04 | Administrator accesses business-only route | 403 Forbidden | PASS |
| RBAC-05 | Guest accesses protected route without token | 401 Unauthorized | PASS |
| RBAC-06 | Previous admin token used after role downgrade | 403 Forbidden | PASS |

## Security Features

- Role-based access control.
- Separation of authentication and authorization.
- Verification of current user roles from PostgreSQL.
- Prevention of unauthorized access.
- Immediate enforcement of role changes.
- Protection against outdated role permissions in JWT tokens.

## Test Summary

- Total executed tests: 6
- Passed: 6
- Failed: 0
- Success rate: 100%

## Additional Notes

The test account was temporarily assigned the admin role
for authorization testing.

After testing, the original business_owner role was restored.

The previous admin token was then used to verify that
administrative access was denied after the role change.

All six manual test scenarios produced the expected
response behavior.

The exact HTTP status codes were not independently
recorded during these manual tests.

Automated tests and resource ownership authorization
tests are planned for future development.
