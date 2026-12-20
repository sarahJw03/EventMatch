
# EventMatch - Login API Testing

## Test Information

- Date: 20/12/2026
- Module: Authentication
- Endpoint: POST /api/auth/login
- Testing Tool: PowerShell
- Database: PostgreSQL
- Testing Type: Manual API Integration Testing

## Test Results

| ID | Test Case | Expected Result | Status |
|---|---|---|---|
| L01 | Valid credentials | Login successful | PASS |
| L02 | Token generation | Authentication token returned | PASS |
| L03 | Incorrect password | Invalid email or password | PASS |
| L04 | Unregistered email | Invalid email or password | PASS |
| L05 | Missing password | Email and password are required | PASS |
| L06 | Suspended account | Account is not active | PASS |

## Security Checks

- Password verification using bcrypt.
- Authentication token generation.
- Rejection of invalid credentials.
- Required field validation.
- Suspended account login prevention.

## Database Verification

The test account status was changed from active to
suspended to verify login restrictions.

After testing, the account was successfully restored
to active.

## Summary

- Total checks: 6
- Passed: 6
- Failed: 0
- Functional success rate: 100%

All tested functional scenarios returned the expected
results.

HTTP status codes, token signature verification and
protected route access require further verification.
