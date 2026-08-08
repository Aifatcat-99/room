# 🌐 3D Home Planner 360° Studio (React & Three.js)

เว็บแอปพลิเคชันวางแปลนบ้านและตกแต่งห้อง 3 มิติ สมจริง (Interactive 3D Room Planner Web Application) พัฒนาด้วย **React 18**, **Three.js**, **Vite** และ **Lucide Icons**

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![Three.js](https://img.shields.io/badge/Three.js-r128-black?logo=three.js)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite)

---

## 🌟 ฟีเจอร์หลัก (Key Features)

1. **หมุนมอง 3 มิติ ได้ทุกทิศทาง 360° x 360° (Full Spherical Orbit)**:
   - ปลดล็อกมุมกล้องก้มมองดูใต้บ้าน ดูพื้นใต้โต๊ะ เก้าอี้ และเตียงได้อย่างสมบูรณ์แบบ
   - มุมกล้องสำเร็จรูป: **Free 360° Orbit**, **Underneath View (ดูด้านใต้)**, **Top View (มุมตรงจากบน)**, **Isometric 3D**

2. **แบบบ้านแบบเต็มจอภาพ (Collapsible Fullscreen View)**:
   - ปุ่มกดซ่อนคลังเฟอร์นิเจอร์และแถบปรับแต่ง เพื่อรับชมแบบบ้าน 3D เต็มจอภาพอย่างลื่นไหล

3. **คลังเฟอร์นิเจอร์และของตกแต่งห้องละเอียดสูง**:
   - **โต๊ะ (Tables)**: โต๊ะอาหารไม้สัก, โต๊ะทำงานผู้บริหาร, โต๊ะกาแฟกระจกนิรภัย, โต๊ะข้างเตียง
   - **เก้าอี้ (Seating)**: เก้าอี้ Ergonomic Pro, อาร์มแชร์วินเทจ, เก้าอี้กินข้าวสแกนดิเนเวีย, สตูลบาร์
   - **สุขภัณฑ์ (Bathroom)**: ชักโครกสมาร์ทอัตโนมัติ, อ่างล้างหน้าหินอ่อน, อ่างอาบน้ำตั้งพื้น, ฉากกั้นกระจก
   - **ตู้เสื้อผ้า (Storage)**: ตู้เสื้อผ้า 2 บานพร้อมกระจกเงา, ตู้บานเลื่อน XL, ชั้นวางหนังสือ 5 ชั้น, ตู้ลิ้นชัก
   - **เตียงนอน (Beds)**: เตียงเดี่ยว 3.5 ฟุต, เตียงคิงไซส์ 6 ฟุตหุ้มหนัง, เตียง 2 ชั้นเด็ก
   - **ของตกแต่ง (Decor)**: โซฟา 3 ที่นั่ง, ชุดตู้วาง TV 65", ต้นมอนสเตอร่า, โคมไฟตั้งพื้น Arc Lamp, พรมปูพื้นผืนใหญ่, โคมไฟเพดานระย้า

4. **ปรับองศาการหันด้านวัตถุละเอียด 1 องศา**:
   - ปุ่มกดค้าง **↺ หมุนซ้าย (Rotate Left)** หมุนลื่นไหลต่อเนื่อง
   - ปุ่มลัดหมุนตามองศา `-15°`, `-45°`, `+45°` และ Slider หมุนความละเอียด 1° (0° - 360°)
   - ปรับระดับความลอยสูงเหนือพื้น (Y Offset) และเปลี่ยนสีวัสดุวัตถุได้ตามใจชอบ

---

## 🚀 วิธีติดตั้งและสั่งรันบนเครื่อง (Getting Started)

### Requirements
- [Node.js](https://nodejs.org/) (v18+)

### Steps
1. Clone Repository:
   ```bash
   git clone https://github.com/Aifatcat-99/room.git
   cd room
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start Dev Server:
   ```bash
   npm run dev
   ```

4. เปิดเบราว์เซอร์เข้าใช้งานที่:
   ```text
   http://localhost:3000/
   ```

---

## 📜 License
MIT License
