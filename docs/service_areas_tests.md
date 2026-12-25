
# EventMatch – Service Areas Module Testing

## 1. Test Information

- Date: 25/12/2026
- Module: Service Areas Management
- Testing type: Manual functional, security and integration testing
- Tools: PowerShell, curl, pgAdmin, VS Code
- Backend: Node.js and Express
- Database: PostgreSQL

## 2. Testing Objectives

- Verify service area creation, retrieval, update and deletion.
- Verify geographic coordinate validation.
- Verify service radius validation.
- Verify authentication and role-based authorization.
- Verify ownership protection between businesses.
- Prevent unauthorized modification of business identifiers.
- Verify public access to service area information.
- Verify integration with the Search & Comparison module.

## 3. Database Constraints

The service_areas table includes the following constraints:

- Primary key on area_id.
- Foreign key referencing businesses.
- Required business identifier.
- Required area name.
- Required latitude and longitude.
- Required service radius.
- Latitude between -90 and 90.
- Longitude between -180 and 180.
- Radius greater than zero.

The API additionally limits the service radius
to a maximum of 500 kilometers.

## 4. API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/service-areas | Business owner |
| GET | /api/service-areas/me | Business owner |
| GET | /api/service-areas/business/:businessId | Public |
| PATCH | /api/service-areas/:areaId | Authorized owner |
| DELETE | /api/service-areas/:areaId | Authorized owner |

## 5. Functional Test Results

| ID | Test | Actual Result | Status |
|---|---|---|---|
| SA01 | Create service area | Jerusalem area created with 20 km radius | PASS |
| SA02 | Retrieve owner's service areas | One service area returned | PASS |
| SA03 | Public retrieval without authentication | Service area returned successfully | PASS |
| SA04 | Update service area | Name and radius updated to Greater Jerusalem and 30 km | PASS |
| SA05 | Verify updated owner data | Updated values returned | PASS |
| SA06 | Verify updated public data | Updated values returned | PASS |
| SA07 | Delete service area as owner | Service area deleted successfully | PASS |
| SA08 | Retrieve areas after deletion | Count 0 and empty array | PASS |

## 6. Input Validation Test Results

| ID | Test | Actual Result | Status |
|---|---|---|---|
| SA09 | Negative radius | HTTP 400 | PASS |
| SA10 | Radius greater than 500 km | HTTP 400 | PASS |
| SA11 | Zero radius | HTTP 400 | PASS |
| SA12 | Invalid latitude | HTTP 400 | PASS |
| SA13 | Invalid longitude | HTTP 400 | PASS |
| SA14 | Empty area name | HTTP 400 | PASS |
| SA15 | Unauthorized business_id field | HTTP 400 | PASS |
| SA16 | Empty update request | HTTP 400 | PASS |

## 7. Authentication and Authorization Tests

| ID | Test | Actual Result | Status |
|---|---|---|---|
| SA17 | Retrieve private areas without token | HTTP 401 | PASS |
| SA18 | Delete without token | HTTP 401 | PASS |
| SA19 | Invalid authentication token | Invalid or expired token rejected | PASS |
| SA20 | Another owner attempts to update an area | HTTP 404 | PASS |
| SA21 | Another owner attempts to delete an area | HTTP 404 | PASS |
| SA22 | Verify data after unauthorized operations | Original area remained unchanged | PASS |
| SA23 | Admin attempts to access owner-only endpoint | HTTP 403 | PASS |
| SA24 | Admin attempts to delete service area | HTTP 403 | PASS |

### Security Observations

Authentication is required for private management
operations.

Role-based authorization restricts management
operations to business owners.

Ownership checks prevent one business owner from
modifying or deleting another business's service areas.

HTTP 404 is returned for service areas that are not
accessible to the requesting owner.

Unauthorized requests did not modify the original
service area.

An expired or invalid token was initially encountered
during ownership testing.

The second owner authenticated again, and the ownership
tests were repeated successfully using a valid token.

## 8. Search Integration

The Service Areas module was integrated with the
Search & Comparison module.

The integration supports:

- Geographic coverage verification.
- Multiple service areas per business.
- Overlapping service areas.
- Prevention of duplicate package results.
- Compatibility with price and distance filters.
- Standard geographic search for businesses without
  configured service areas.

Detailed integration test results are documented
in search_tests.md.

## 9. Final Test Data

| Area Name | Latitude | Longitude | Radius |
|---|---|---|---|
| Jerusalem | 31.7683 | 35.2137 | 10 km |
| Northern Jerusalem | 31.9683 | 35.2137 | 10 km |
| Central Jerusalem | 31.7683 | 35.2137 | 15 km |

These service areas remain available for future
frontend development and integration testing.

## 10. Testing Summary

| Category | Passed | Failed |
|---|---|---|
| Functional Testing | 8 | 0 |
| Input Validation | 8 | 0 |
| Authentication and Authorization | 8 | 0 |
| Total | 24 | 0 |

- Total documented test cases: 24
- Passed: 24
- Failed: 0
- Manual test success rate: 100%

Search integration tests are documented separately
and are not counted again in this summary.

The success rate applies only to the documented
manual test cases, not full code coverage.

## 11. Conclusion

The Service Areas module passed all documented
manual test cases.

Business owners can create, retrieve, update and
delete their geographic service areas.

Input validation, authentication, authorization
and ownership protection behaved as expected.

Integration with the Search & Comparison module
was successfully tested.

## 12. Future Development

- Interactive map for service area management.
- Address geocoding.
- Automated unit and integration tests.
- Additional geographic boundary tests.
- Additional suspended business and account tests.
- Performance and scalability testing.
