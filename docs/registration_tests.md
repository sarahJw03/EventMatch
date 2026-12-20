# EventMatch - Registration Tests

## Test Information

- Date: 20/12/2026
- Module: Authentication
- Feature: Business Owner Registration
- Endpoint: POST /api/auth/register
- Testing Method: Manual API Testing
- Tools: PowerShell and pgAdmin 4

## Test Results

| ID | Test Case | Result |
|---|---|---|
| TC-01 | Register a valid user | PASS |
| TC-02 | Verify password hashing and database storage | PASS |
| TC-03 | Reject duplicate email | PASS |
| TC-04 | Reject short password | PASS |
| TC-05 | Reject invalid email address | PASS |
| TC-06 | Reject missing required fields | PASS |

## Summary

Total Tests: 6
Passed: 6
Failed: 0

All six basic manual registration tests passed.
The registration API successfully communicates
with the PostgreSQL database.

Passwords are hashed using bcrypt with
a cost factor of 12.