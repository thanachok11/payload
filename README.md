# payload-snap

วาง URL แล้วกด Send ได้เหมือน Postman ระบบห่อ body เป็น `{ "param": { ... } }` ให้ก่อนยิง

รันแอปบนเครื่องเดียวกับ Web Service (เช่น `localhost:8080`) เพราะคำขอออกจากเซิร์ฟเวอร์ของแอปนี้

```bash
npm install
npm run dev -- --port 43123 --hostname 127.0.0.1
```
