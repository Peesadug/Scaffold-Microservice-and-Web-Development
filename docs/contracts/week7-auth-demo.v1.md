# Week 7 Authentication Demo Contract

Status: PROPOSED — local teaching fixture only

## GET /api/v1/week7/demo/resources

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| week7-test-buyer | buyer-01 / buyer | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit |
| week7-test-admin | admin-01 / admin | 200 | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit จาก endpoint นี้ |

## GET /api/v1/week7/demo/admin/audit

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| week7-test-buyer | buyer-01 / buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit |
| week7-test-admin | admin-01 / admin | 200 | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต |

## Constraints

- เป็นข้อเสนอ demo เท่านั้น ยังไม่ได้รับรอง
- ไม่ใช่ระบบ login จริง
- ไม่มีการส่ง contract นี้ให้ Web ใช้
- ใช้สำหรับเรียนรู้ Authentication และ Authorization ภายใน local teaching fixture เท่านั้น