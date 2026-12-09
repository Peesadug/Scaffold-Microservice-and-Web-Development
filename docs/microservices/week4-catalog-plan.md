| ค่าที่ส่งใน Query | HTTP Status ที่คาด | ผลตอบกลับที่คาด | เหตุผล |
|---|---|---|---|
| available=yes | 422 | Error Code VALIDATION_ERROR | yes ไม่ใช่ค่าที่ API อนุญาต |
| available=no | 422 | Error Code VALIDATION_ERROR | no ไม่ใช่ค่าที่ API อนุญาต |
| available=true | 200 | OK — SUCCESS | true เป็นค่าที่ API อนุญาต |
| available=false | 200 | OK — SUCCESS | false เป็นค่าที่ API อนุญาต |
| available= | 422 | Error Code VALIDATION_ERROR | ส่งค่าเป็นข้อความว่าง |