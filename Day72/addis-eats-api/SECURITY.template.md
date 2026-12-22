# Day 71 - Security Findings

| #   | Attack                 | Expected       | Actual | Status |
| --- | ---------------------- | -------------- | ------ | ------ |
| 1   | Order enumeration      | 404            |        |        |
| 2   | Mass assignment        | 400            |        |        |
| 3   | Six wrong logins       | 429            |        |        |
| 4   | 5 MB body              | 413            |        |        |
| 5   | Customer deletes order | 403            |        |        |
| 6   | Missing token          | 401            |        |        |
| 7   | Expired token          | 401            |        |        |
| 8   | Production docs        | 404            |        |        |
| 9   | Evil CORS origin       | Blocked        |        |        |
| 10  | Forced 500             | No stack trace |        |        |

## Findings

### Problems discovered

Write the actual problems found during testing.

### Changes made

Describe the security fixes implemented.

### Final result

Record which attacks passed and which still need work.
