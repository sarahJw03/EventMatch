
# EventMatch – Search & Comparison Module Testing

## 1. Test Information

- Date: 25/12/2026
- Module: Search & Comparison
- Testing type: Manual functional and integration testing
- Tools: PowerShell, curl, pgAdmin, VS Code
- Backend: Node.js and Express
- Database: PostgreSQL
- Endpoint: GET /api/search

## 2. Testing Objectives

- Verify public search without authentication.
- Verify geographic distance calculation using Haversine.
- Verify distance, price and currency filtering.
- Verify search result sorting.
- Validate incorrect user inputs.
- Exclude inactive packages and suspended accounts.
- Verify correct handling of empty results.
- Verify integration with business service areas.
- Verify support for multiple service areas.
- Prevent duplicate packages when service areas overlap.
- Verify that existing search filters remain functional after integration.

## 3. Test Data

| Business | Location | Package | Price |
|---|---|---|---|
| First Test Business | Jerusalem | Basic Birthday Package | 500 ILS |
| First Test Business | Jerusalem | Premium Birthday Package | 950 ILS |
| Second Test Business | Ramallah | Luxury Event Package | 1500 ILS |

### Service Area Test Data

| Area Name | Latitude | Longitude | Radius |
|---|---|---|---|
| Jerusalem | 31.7683 | 35.2137 | 10 km |
| Northern Jerusalem | 31.9683 | 35.2137 | 10 km |
| Central Jerusalem | 31.7683 | 35.2137 | 15 km |

All three service areas belong to the first test business.

## 4. Core Search Test Results

| ID | Test | Actual Result | Status |
|---|---|---|---|
| 01 | Server and database connection | Connected successfully | PASS |
| 02 | Public search without authentication | Search results returned | PASS |
| 03 | Haversine distance calculation | 0, 0 and 15.10 km in the latest test | PASS |
| 04 | Search radius filtering | Correct geographic filtering | PASS |
| 05 | Minimum price filtering | Correct results returned | PASS |
| 06 | Maximum price filtering | Correct results returned | PASS |
| 07 | Price ascending | 500, 950, 1500 | PASS |
| 08 | Price descending | 1500, 950, 500 | PASS |
| 09 | Distance sorting | 0, 0, 15.10 km in the latest test | PASS |
| 10 | Invalid or missing coordinates | HTTP 400 | PASS |
| 11 | Invalid radius | HTTP 400 | PASS |
| 12 | Invalid price range | HTTP 400 | PASS |
| 13 | Invalid sorting option | HTTP 400 | PASS |
| 14 | Currency filtering and validation | Correct results and HTTP 400 | PASS |
| 15 | Inactive package exclusion | Inactive package excluded | PASS |
| 16 | Suspended business exclusion | Suspended business excluded | PASS |
| 17 | Suspended owner exclusion | Owner's packages excluded | PASS |
| 18 | Empty search results | HTTP 200 with empty array | PASS |

## 5. Service Areas Integration

The search module was extended to consider the geographic
service areas defined by business owners.

The system checks whether the event location is covered
by at least one configured service area.

Businesses without configured service areas continue
to use the standard geographic search behavior.

The distance displayed in search results represents
the straight-line distance between the event location
and the business location.

Multiple matching service areas must not cause
duplicate package results.

## 6. Integration Test Results

| ID | Test | Actual Result | Status |
|---|---|---|---|
| 19 | Search without configured service areas | Three packages returned | PASS |
| 20 | Event inside a configured service area | Three packages returned | PASS |
| 21 | Event outside configured service areas | First business excluded; one package returned | PASS |
| 22 | Multiple service areas | First business included through its second service area; three packages returned | PASS |
| 23 | Overlapping service areas | Three unique packages returned without duplication | PASS |
| 24 | Combined minimum and maximum price filtering | Two packages returned: 500 and 950 ILS | PASS |
| 25 | Price descending after integration | 1500, 950, 500 ILS | PASS |
| 26 | Search radius of 5 km after integration | Two packages from the first business returned | PASS |

## 7. Data Restoration

All temporarily modified test statuses from the
core search tests were restored.

The following active packages remain available
for future development and frontend testing:

- Basic Birthday Package: 500 ILS
- Premium Birthday Package: 950 ILS
- Luxury Event Package: 1500 ILS

The three configured service areas remain available
for further integration testing.

## 8. Testing Summary

| Test Category | Passed | Failed |
|---|---|---|
| Core Search and Comparison | 18 | 0 |
| Service Areas Integration | 8 | 0 |
| Total | 26 | 0 |

- Total test groups: 26
- Passed: 26
- Failed: 0
- Manual test success rate: 100%

The success rate represents the executed manual test
groups and does not represent full code coverage.

## 9. Conclusion

The implemented search and comparison functionality
passed all documented manual functional and
integration tests.

Geographic distance calculation, price filtering,
currency filtering, sorting, input validation and
visibility restrictions behaved as expected.

Integration with business service areas was successful.

The system supports multiple and overlapping service
areas without returning duplicate packages.

Existing search filters remained functional after
the service area integration.

## 10. Future Development

- Address geocoding integration.
- Additional geographic boundary tests.
- Additional security tests.
- Frontend integration.
- Automated unit and integration testing.
- Performance and scalability testing.
- Search optimization for larger datasets.
