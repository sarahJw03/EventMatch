# EventMatch - Business Module Tests

## Test Information

- Project: EventMatch
- Module: Business Management
- Test Date: 2026-12-22
- Testing Method: Manual API Testing
- Testing Tools: PowerShell and pgAdmin
- Backend: Node.js and Express
- Database: PostgreSQL
- Authentication: JWT

## Test 1 - Create Business Profile

Endpoint: POST /api/businesses

Expected Result:
- Create a business profile successfully.
- Associate the business with the authenticated owner.
- Generate a unique business ID.
- Set the default status to active.
- Store the business in PostgreSQL.

Result: PASSED

## Test 2 - Get My Business

Endpoint: GET /api/businesses/me

Expected Result:
- Return the authenticated owner's business profile.

Result: PASSED

## Test 3 - Update Business Profile

Endpoint: PATCH /api/businesses/me

Expected Result:
- Update the provided fields.
- Preserve fields that were not provided.
- Preserve business ID, owner ID and creation date.
- Update the modification timestamp.

Result: PASSED

## Test 4 - Get All Public Businesses

Endpoint: GET /api/businesses

Expected Result:
- Allow access without authentication.
- Return public business information.
- Exclude internal owner information.

Result: PASSED

## Test 5 - Get Business By ID

Endpoint: GET /api/businesses/:id

Expected Result:
- Return the requested public business profile.
- Allow access without authentication.
- Exclude internal owner information.

Result: PASSED

## Test 6 - Duplicate Business Prevention

Endpoint: POST /api/businesses

Expected Result:
- Reject a second business profile for the same owner.
- Preserve the existing business profile.
- Expected HTTP status: 409.

Result: PASSED

## Test 7 - Authentication and Authorization

### 7.1 Missing Token - GET
Result: PASSED

### 7.2 Missing Token - POST
Result: PASSED

### 7.3 Missing Token - PATCH
Result: PASSED

### 7.4 Invalid Token
Result: PASSED

### 7.5 Admin Authorization

- Admin cannot access owner-only business endpoints.
- Current database role is enforced.

Result: PASSED

### 7.6 Business Ownership Isolation

- A second owner without a business cannot retrieve
  or update the first owner's private business profile.
- The original business remains unchanged.

Result: PASSED

## Test 8 - Input Validation

| Test Case | Result |
|---|---|
| Missing business name | PASSED |
| Empty business name | PASSED |
| Invalid latitude | PASSED |
| Unauthorized status field | PASSED |
| Invalid Instagram URL | PASSED |
| Invalid business ID | PASSED |

Expected HTTP status: 400.

## Test 9 - Suspended Business Visibility

Expected Result:
- Suspended businesses are excluded from public lists.
- Direct public access to suspended businesses is denied.
- Reactivated businesses become publicly visible again.

Actual Result:
- Public business count after suspension: 0.
- Direct access returned "Business profile not found".
- Public business count after reactivation: 1.

Result: PASSED

## Final Summary

- Total test groups: 9
- Passed test groups: 9
- Failed test groups: 0
- Manual test group pass rate: 100%

## Testing Limitations

- Results are based on manual testing.
- Some results were confirmed by the tester.
- Numeric HTTP error codes were not consistently
  captured in screenshots.
- Automated testing and broader edge-case coverage
  remain future work.

## Conclusion

The core Business Profile API successfully passed
the planned manual functional, authentication,
authorization, validation and visibility tests.

The module is ready for integration with the
next development modules.