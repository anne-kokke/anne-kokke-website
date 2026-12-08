# ANNE KOKKE storefront
ซอร์สสำหรับโปรแกรมเมอร์ อ้างอิง Site v233 commit 7376430a83e1bd188e338f294767c1f5a83dce0c

## Build
ใช้ Node.js 18 ขึ้นไป จากโฟลเดอร์ที่มี package.json รัน
```sh
npm ci
npm run build
```
โปรเจกต์เดิมเขียนเป็น HTML, CSS และ JavaScript รวมถึง ES modules สำหรับ Worker โดยตรง จึงไม่มีขั้นตอนคอมไพล์เฟรมเวิร์ก สคริปต์ใหม่ล้าง dist และประกอบไฟล์จาก src ทุกครั้ง

- src/site/ — แก้หน้าเว็บ สไตล์ สคริปต์ รูปและข้อมูลหน้าร้าน ผลลัพธ์อยู่ใน dist/client/
- src/server/ — แก้ Worker ผลลัพธ์เริ่มที่ dist/server/index.js
- drizzle/ — SQL migrations สำหรับฐานข้อมูล
- build-site-search.py — หลังแก้เนื้อหาหน้าเว็บ ใช้ Python 3 ที่ติดตั้ง lxml แล้วรัน python3 build-site-search.py ก่อน build เพื่ออัปเดตดัชนีค้นหา
- CHECKOUT_HANDOFF.md และ FINAL_DESIGN_HANDOFF.md — เอกสารส่งต่องานเดิม ชื่อโฟลเดอร์ในเอกสารเดิมอ้างถึงเวอร์ชันก่อนจัดชุดนี้

## ตรวจและนำขึ้นโฮสต์
ดูเฉพาะหน้าตาเว็บในเครื่องด้วย python3 -m http.server 8000 --directory dist/client แล้วเปิด http://localhost:8000/
ระบบ API ต้องรัน Worker พร้อม ASSETS (dist/client), DB (D1) และ BUCKET (R2) และตั้งค่า secrets ผ่านโฮสต์ ใช้ dist/server เป็นโค้ดฝั่งเซิร์ฟเวอร์ ห้ามอัปโหลดเป็นไฟล์สาธารณะ
การ build สำเร็จยืนยันเฉพาะการสร้างไฟล์ ให้ทดสอบสมาชิก Checkout การรับเงิน ใบเสร็จ และขนส่งบน staging ตามเอกสารก่อนเปิดขาย

## Public handoff
Customer review records, photos and videos are distributed separately by the store. To restore the full gallery from the authorized handoff, restore src/site/reviews.js, src/server/approved-reviews.js, src/site/reviews/media/ and src/site/review-photos/ before building. The public build runs with an empty curated review list and the customer gallery hidden.
