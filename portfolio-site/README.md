# Portfolio + Blog + Guestbook

เว็บส่วนตัวสร้างด้วย **Next.js 14 (App Router) + TypeScript + Tailwind CSS**
ประกอบด้วย 3 ส่วน:

- **หน้าแรก / Work** — พอร์ตโฟลิโอแสดงผลงาน (ข้อมูลอยู่ในโค้ด แก้ไขตรงๆ ได้เลย ไม่ต้องใช้ฐานข้อมูล)
- **Field Notes (Blog)** — เขียนโพสต์เป็นไฟล์ Markdown ในโฟลเดอร์ `content/posts/`
- **Visitors' Log (Guestbook)** — ผู้เข้าชมทุกคนฝากข้อความได้โดยไม่ต้องล็อกอิน ข้อมูลเก็บใน **Supabase**

## 1. ติดตั้งและรันในเครื่อง

```bash
npm install
cp .env.example .env.local   # แล้วกรอกค่า Supabase ตามขั้นตอนด้านล่าง
npm run dev
```

เปิด http://localhost:3000

## 2. ตั้งค่า Supabase (สำหรับ Guestbook, ระบบสมาชิก, ยอดวิว)

1. สมัคร/ล็อกอินที่ [supabase.com](https://supabase.com) แล้วสร้างโปรเจกต์ใหม่ (มีแผนฟรี)
2. ไปที่ **SQL Editor** ในโปรเจกต์ → เปิดไฟล์ `supabase/schema.sql` ในโปรเจกต์นี้ → คัดลอกทั้งหมดไปวางแล้วกด Run
   - จะได้ตาราง `guestbook`, `profiles`, `site_visits`, `product_views` พร้อม Row Level Security และ trigger ที่สร้างโปรไฟล์อัตโนมัติเมื่อมีคนสมัครสมาชิก
3. ไปที่ **Settings → API** แล้วคัดลอกค่า 2 ตัว:
   - `Project URL` → ใส่ใน `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key (หรือ "Publishable key" ในหน้า API Keys เวอร์ชันใหม่) → ใส่ใน `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. วางค่าทั้งสองใน `.env.local` (ตอน dev) และใน environment variables ของที่โฮสต์ (ตอน deploy จริง)

### ตั้งให้ตัวเองเป็น Admin คนแรก
1. สมัครสมาชิกผ่านหน้าเว็บ (`/signup`) ด้วยอีเมลของคุณเองก่อน 1 ครั้ง
2. กลับไปที่ Supabase → SQL Editor → รันคำสั่งนี้ (แก้อีเมลเป็นของคุณ):
   ```sql
   update profiles set role = 'admin', can_shop = true, can_notes = true,
     can_finance = true, can_reviews = true
   where id = (select id from auth.users where email = 'you@example.com');
   ```
3. ล็อกอินใหม่อีกครั้ง จะเห็นเมนู "จัดการสิทธิ์สมาชิก" ในหน้าโปรไฟล์

### เปิดใช้งาน "เข้าสู่ระบบด้วย Google"
1. ไปที่ [Google Cloud Console](https://console.cloud.google.com/) → สร้างโปรเจกต์ (หรือใช้ของเดิม) → **APIs & Services → Credentials**
2. สร้าง **OAuth 2.0 Client ID** ประเภท "Web application"
3. ใน **Authorized redirect URIs** ใส่:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
   (หาค่า `<your-project-ref>` จาก Project URL ของ Supabase)
4. คัดลอก **Client ID** และ **Client Secret** ที่ได้
5. กลับไปที่ Supabase Dashboard → **Authentication → Providers → Google** → เปิดใช้งาน แล้ววาง Client ID / Secret ที่ได้ → Save
6. ในหน้า **Authentication → URL Configuration** ของ Supabase ให้ใส่ **Site URL** เป็น URL จริงของเว็บ (เช่น `https://tiny-charm-studio.vercel.app`) เพื่อให้ redirect กลับถูกที่หลัง deploy

### หมายเหตุเรื่องยืนยันอีเมล
ค่าเริ่มต้นของ Supabase จะบังคับให้ยืนยันอีเมลก่อนล็อกอินได้ ถ้าอยากให้สมัครแล้วใช้งานได้ทันที ไปปิดที่ **Authentication → Providers → Email → Confirm email** (toggle ปิด)



## 3. เพิ่มโพสต์บล็อก

สร้างไฟล์ใหม่ใน `content/posts/ชื่อโพสต์.md` ตามรูปแบบ:

```markdown
---
title: "ชื่อโพสต์"
date: "2026-08-01"
excerpt: "สรุปสั้นๆ ที่จะโชว์ในหน้ารายการ"
---

เนื้อหาโพสต์เขียนเป็น Markdown ธรรมดา
```

ไม่ต้องแก้โค้ด ระบบจะดึงไฟล์ทั้งหมดในโฟลเดอร์นี้มาแสดงอัตโนมัติ

## 4. แก้ไขเนื้อหาร้าน

### สินค้า (หน้า Shop)
แก้ array `products` ใน `app/works/page.tsx` — แต่ละชิ้นมี:
- `title`, `price` — ชื่อและราคา
- `image` — path รูปภาพ เช่น `/products/product-1.svg` (ตอนนี้เป็นรูป placeholder)
- `links.line` / `links.shopee` / `links.tiktok` — ใส่ลิงก์ช่องทางซื้อของสินค้าชิ้นนั้น เอาบรรทัดไหนออกก็ได้ถ้าไม่มีช่องทางนั้น ไอคอนจะไม่แสดง

**ใส่รูปสินค้าจริง:**
1. เตรียมรูปสินค้า (แนะนำสัดส่วนสี่เหลี่ยมจัตุรัส 1:1)
2. เอาไฟล์ไปวางในโฟลเดอร์ `public/products/` เช่น `product-1.jpg`
3. แก้ `image: "/products/product-1.svg"` เป็น `image: "/products/product-1.jpg"` ในไฟล์ `app/works/page.tsx`

**หมายเหตุเรื่องไอคอน LINE/Shopee/TikTok:** ตอนนี้ผมทำเป็นป้ายวงกลมสีเรียบง่าย (ไม่ใช่โลโก้ทางการของแพลตฟอร์ม) อยู่ในไฟล์ `components/PlatformIcons.tsx` ถ้าอยากใช้โลโก้ทางการ ให้ไปโหลดจาก brand kit ของแต่ละแพลตฟอร์มเอง แล้วนำมาแทนที่ในไฟล์นั้น

### ข้อมูลติดต่อ
แก้ array `links` ใน `app/contact/page.tsx`

### ชื่อ/หัวเว็บ
แก้ `app/layout.tsx` (metadata) และ `components/Nav.tsx`

## 5. Deploy ขึ้นจริง (แนะนำ Vercel)

1. Push โปรเจกต์นี้ขึ้น GitHub
2. เข้า [vercel.com](https://vercel.com) → New Project → เลือก repo นี้
3. ก่อนกด Deploy ให้เพิ่ม Environment Variables 2 ตัวเดียวกับใน `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. กด Deploy — เสร็จแล้วจะได้ URL ให้ใช้งานจริงทันที (ต่อโดเมนของตัวเองได้ภายหลังจากหน้า Project Settings → Domains)

Vercel ฟรีสำหรับโปรเจกต์ส่วนตัว และรองรับ Next.js โดยตรงไม่ต้องตั้งค่าเพิ่ม

## โครงสร้างสิทธิ์การใช้งาน

- ผู้เข้าชมทั่วไป (ไม่ล็อกอิน): เห็น Home, Shop, Field Notes, Visitors' Log, Contact
- สมาชิกที่ล็อกอินแล้ว: เห็นเมนูเพิ่มตามสิทธิ์ที่ Admin เปิดให้ — Notes, รายรับ-รายจ่าย, ยอดหนี้, รีวิว
- Admin: เห็นและใช้ได้ทุกโมดูลเสมอ และมีหน้า "จัดการสิทธิ์สมาชิก" ในหน้าโปรไฟล์ (`/profile`) สำหรับติ๊กเปิด/ปิดสิทธิ์ของสมาชิกแต่ละคน

โมดูล รายรับ-รายจ่าย และ ยอดหนี้ ตอนนี้เป็นหน้า "coming soon" ที่มีระบบตรวจสิทธิ์พร้อมแล้ว — จะสร้างเนื้อหาจริงในขั้นถัดไป

**โมดูล Notes สร้างเสร็จแล้ว** ประกอบด้วย:
- เพิ่ม/ลบโปรเจกต์ พร้อมเลือกไอคอนและตั้งวันกำหนดส่ง
- หัวข้อย่อยแบบเช็กลิสต์ (ติ๊กถูก/ลบ) พร้อมหลอดความคืบหน้าอัตโนมัติ
- ปฏิทินกำหนดส่งงาน แสดงไอคอนโปรเจกต์ในวันที่ครบกำหนด
- กราฟสถิติภาพรวม (ความคืบหน้าแต่ละโปรเจกต์ + งานเสร็จ/ยังไม่เสร็จ)
- ปฏิทินบันทึกรายวัน คลิกวันที่เพื่อเขียน/แก้ไขบันทึก

ข้อมูลในโมดูล Notes เป็นข้อมูลส่วนตัว เห็นเฉพาะเจ้าของบัญชีเท่านั้น (Admin ไม่เห็นข้อมูล Notes ของคนอื่น เห็นแค่ว่ามีสิทธิ์เข้าถึงโมดูลนี้หรือไม่)

**โมดูลรายรับ-รายจ่าย สร้างเสร็จแล้ว** ประกอบด้วย:
- เลือกดูรายการตามเดือน (ปุ่มเลื่อนเดือนก่อน-ถัดไป)
- เพิ่มรายการรายรับ/รายจ่ายพร้อมจำนวนเงิน แยกเป็น 2 คอลัมน์ (รายรับสีเขียวอ่อน, รายจ่ายสีแดงอ่อน)
- คลิกที่ชื่อรายการเพื่อขีดฆ่า (ทำเครื่องหมายว่าจ่าย/ได้รับแล้ว)
- กราฟแท่งเปรียบเทียบรายรับ-รายจ่ายย้อนหลัง 6 เดือน

**โมดูลยอดหนี้ สร้างเสร็จแล้ว** ประกอบด้วย:
- เพิ่มรายการหนี้พร้อมยอดเต็ม
- บันทึกยอดชำระแต่ละเดือน (ตัดยอดจริงอัตโนมัติ)
- หลอดความคืบหน้า + กราฟวงกลมแสดงสัดส่วนจ่ายแล้ว/คงเหลือ ต่อรายการหนี้

ข้อมูลรายรับ-รายจ่ายและยอดหนี้เป็นข้อมูลส่วนตัวเช่นเดียวกับ Notes เห็นเฉพาะเจ้าของบัญชี

## โครงสร้างโปรเจกต์

```
app/
  page.tsx              หน้าแรก (hero)
  works/page.tsx         หน้า Shop (กริดสินค้า + ยอดวิว + ลิงก์ซื้อ)
  blog/page.tsx           รายการโพสต์
  blog/[slug]/page.tsx    หน้าโพสต์แต่ละอัน
  guestbook/page.tsx      Visitors' log
  contact/page.tsx        ติดต่อ
  login/page.tsx          เข้าสู่ระบบ (อีเมล/รหัสผ่าน + Google)
  signup/page.tsx         สมัครสมาชิก
  auth/callback/route.ts  รับ redirect จาก Google OAuth
  profile/page.tsx        โปรไฟล์ + หน้าจัดการสิทธิ์ (เฉพาะ Admin)
  notes/, finance/, debt/, reviews/   โมดูลสมาชิก (permission-gated, coming soon)
components/
  Nav.tsx                 เมนู (auth-aware, กรองตามสิทธิ์)
  Footer.tsx, GuestbookForm.tsx, PlatformIcons.tsx, ProductViews.tsx, ViewCounterBadge.tsx
  LogoutButton.tsx, AdminPermissionsPanel.tsx
content/posts/            ไฟล์ .md ของบล็อก
lib/
  posts.ts                อ่านไฟล์ Markdown
  supabase/client.ts      Supabase client ฝั่ง browser
  supabase/server.ts      Supabase client ฝั่ง server
  requireModule.ts        ตรวจสิทธิ์เข้าถึงโมดูลสมาชิก
  types.ts                ชนิดข้อมูล Profile, GuestbookEntry
middleware.ts               ป้องกันหน้าที่ต้องล็อกอิน (notes, finance, debt, reviews, profile)
supabase/schema.sql         SQL สร้างตารางทั้งหมด + สิทธิ์ + ตัวนับยอดวิว
```
