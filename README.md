# Copy object สำหรับ Chrome Network Payload

Chrome DevTools เวอร์ชันใหม่แยกแท็บ Payload ออกจาก Headers และเปลี่ยน Tree view
ทำให้ root `{…}` เป็นแค่ container ไม่มีเมนูคลิกขวา Copy object เหมือน property ข้างใน

วาง payload (JSON หรือบล็อก `{{param ... }}`) แล้วกด Copy จะได้ JSON ครบฟิลด์นัดหมายที่ parse ได้

## รันเครื่อง

```bash
npm install
npm run dev -- --port 43123 --hostname 127.0.0.1
```

เปิด http://127.0.0.1:43123

## ทางลัดใน Chrome

คลิกขวาชื่อ request ด้านซ้ายของแท็บ Network แล้วเลือก Copy → Copy request value หรือ Copy as fetch แล้วนำมาวางที่นี่
