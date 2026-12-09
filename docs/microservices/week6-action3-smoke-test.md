# Week 6 - Action 3: Smoke Test

## Test Information

- Date: 2026-12-09
- Project: Product API
- Test Database: ./data/week6-check.sqlite
- Server: http://localhost:3000
- Initial Data State: Empty product list
- Test Result: PASS

## Test Results

| Command | Expected Result | Actual Result | Status |
|---|---|---|---|
| GET /health | 200 OK | 200 OK, {"status":"ok"} | PASS |
| GET /api/v1/Product | 200 OK, empty data | 200 OK, {"data":[]} | PASS |
| POST /api/v1/Product | 201 Created | 201 Created | PASS |
| GET /api/v1/Product/:id | 200 OK | 200 OK, product found | PASS |
| PUT /api/v1/Product/:id | 200 OK | 200 OK, product updated | PASS |
| DELETE /api/v1/Product/:id | 200 OK | 200 OK, product deleted | PASS |
| GET /api/v1/Product/:id after DELETE | 404 Not Found | 404 Not Found | PASS |

## Test Product

Created product:

- id: 7597cabd-395f-4e0a-9df9-1807e8b3bc4d
- code: smoke-pen
- name: ปากกาทดสอบ
- satang: 1500
- available: true

Updated product:

- code: smoke-pen-blue
- name: ปากกาสีน้ำเงิน
- satang: 1800
- available: false

The product was successfully deleted.
A subsequent GET request returned 404 Not Found.

## Rollback Test

- Test: transaction rolls back when duplicate code is inserted
- Result: PASS
- Product API tests: 9 pass, 0 fail
- Assertions: 19 expect() calls

## Conclusion

All Product API CRUD smoke tests passed.
The rollback test also passed.
The Product API works correctly with the test database.