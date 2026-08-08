// Furniture Catalog Database & 3D Procedural Mesh Helpers

export const FURNITURE_CATEGORIES = [
  { id: 'all', name: 'ทั้งหมด (All)', icon: 'LayoutGrid' },
  { id: 'table', name: 'โต๊ะ (Tables)', icon: 'Table' },
  { id: 'chair', name: 'เก้าอี้ (Chairs)', icon: 'Armchair' },
  { id: 'bathroom', name: 'ห้องน้ำ (Bathroom)', icon: 'Bath' },
  { id: 'wardrobe', name: 'ตู้เสื้อผ้า (Wardrobes)', icon: 'DoorClosed' },
  { id: 'bed', name: 'เตียง (Beds)', icon: 'Bed' },
  { id: 'decor', name: 'ตกแต่งเพิ่มเติม (Decor)', icon: 'Flower2' }
];

export const FURNITURE_CATALOG = [
  // --- TABLES (โต๊ะ) ---
  {
    id: 'table_dining',
    category: 'table',
    name: 'โต๊ะอาหารไม้ (Dining Table)',
    desc: 'โต๊ะอาหารไม้สักขนาด 6 ที่นั่ง หรูหราและแข็งแรง',
    width: 1.8,
    depth: 0.9,
    height: 0.75,
    color: '#8B5A2B',
    accentColor: '#3D2314',
    type: 'dining_table'
  },
  {
    id: 'table_desk',
    category: 'table',
    name: 'โต๊ะทำงานโมเดิร์น (Work Desk)',
    desc: 'โต๊ะทำงานดีไซน์มินิมอล มีลิ้นชักและช่องสายไฟ',
    width: 1.4,
    depth: 0.7,
    height: 0.75,
    color: '#2C3E50',
    accentColor: '#E74C3C',
    type: 'work_desk'
  },
  {
    id: 'table_coffee',
    category: 'table',
    name: 'โต๊ะกาแฟกระจก (Coffee Table)',
    desc: 'โต๊ะกลางห้องรับแขก ท็อปกระจกนิรภัยกรอบไม้',
    width: 1.1,
    depth: 0.6,
    height: 0.42,
    color: '#D4AC0D',
    accentColor: '#1B2631',
    type: 'coffee_table'
  },
  {
    id: 'table_nightstand',
    category: 'table',
    name: 'โต๊ะข้างเตียง (Nightstand)',
    desc: 'โต๊ะข้างเตียงขนาดเล็ก พร้อมลิ้นชัก 2 ชั้น',
    width: 0.5,
    depth: 0.45,
    height: 0.55,
    color: '#5D4037',
    accentColor: '#D7CCC8',
    type: 'nightstand'
  },

  // --- CHAIRS (เก้าอี้) ---
  {
    id: 'chair_office',
    category: 'chair',
    name: 'เก้าอี้ทำงานเพื่อสุขภาพ (Ergonomic Chair)',
    desc: 'เก้าอี้สำนักงานปรับระดับได้ พนักพิงตาข่ายระบายอากาศ',
    width: 0.65,
    depth: 0.65,
    height: 1.1,
    color: '#1A252C',
    accentColor: '#3498DB',
    type: 'office_chair'
  },
  {
    id: 'chair_armchair',
    category: 'chair',
    name: 'เก้าอี้อาร์มแชร์นุ่ม (Lounge Armchair)',
    desc: 'เก้าอี้พักผ่อนบุเบาะนุ่ม ดึงดุมสไตล์วินเทจ',
    width: 0.85,
    depth: 0.85,
    height: 0.85,
    color: '#7D6608',
    accentColor: '#F5EEF8',
    type: 'armchair'
  },
  {
    id: 'chair_dining',
    category: 'chair',
    name: 'เก้าอี้รับประทานอาหาร (Dining Chair)',
    desc: 'เก้าอี้ไม้เบาะหนัง สไตล์สแกนดิเนเวียน',
    width: 0.5,
    depth: 0.52,
    height: 0.88,
    color: '#6E2C00',
    accentColor: '#EDBB99',
    type: 'dining_chair'
  },
  {
    id: 'chair_stool',
    category: 'chair',
    name: 'เก้าอี้บาร์สตูล (Bar Stool)',
    desc: 'เก้าอี้สตูลทรงสูง ขาเหล็กดำ เบาะวงกลม',
    width: 0.4,
    depth: 0.4,
    height: 0.75,
    color: '#212F3D',
    accentColor: '#F39C12',
    type: 'stool'
  },

  // --- BATHROOM (ห้องน้ำ) ---
  {
    id: 'bath_toilet',
    category: 'bathroom',
    name: 'สุขภัณฑ์ชักโครกโมเดิร์น (Modern Toilet)',
    desc: 'ชักโครกเซรามิกสีขาว ระบบประหยัดน้ำ',
    width: 0.45,
    depth: 0.7,
    height: 0.75,
    color: '#F2F4F4',
    accentColor: '#BDC3C7',
    type: 'toilet'
  },
  {
    id: 'bath_vanity',
    category: 'bathroom',
    name: 'อ่างล้างหน้าพร้อมตู้ (Vanity Sink)',
    desc: 'เคาน์เตอร์อ่างล้างหน้า พร้อมตู้เก็บของใต้เคาน์เตอร์',
    width: 1.0,
    depth: 0.5,
    height: 0.85,
    color: '#E5E8E8',
    accentColor: '#34495E',
    type: 'vanity_sink'
  },
  {
    id: 'bath_bathtub',
    category: 'bathroom',
    name: 'อ่างอาบน้ำตั้งพื้น (Freestanding Bathtub)',
    desc: 'อ่างอาบน้ำรูปทรงโค้งมน เรียบหรูสไตล์รีสอร์ท',
    width: 1.7,
    depth: 0.8,
    height: 0.6,
    color: '#FBFCFC',
    accentColor: '#7F8C8D',
    type: 'bathtub'
  },
  {
    id: 'bath_shower',
    category: 'bathroom',
    name: 'ฉากกั้นอาบน้ำกระจก (Shower Enclosure)',
    desc: 'ตู้อาบน้ำกระจกนิรภัย พร้อมชุดเรนโชว์เวอร์',
    width: 1.0,
    depth: 1.0,
    height: 2.1,
    color: '#A6ACAF',
    accentColor: '#E5E7E9',
    type: 'shower_box'
  },

  // --- WARDROBES / CLOSETS (ตู้เสื้อผ้า) ---
  {
    id: 'wardrobe_2door',
    category: 'wardrobe',
    name: 'ตู้เสื้อผ้าบานเปิด 2 บาน (2-Door Wardrobe)',
    desc: 'ตู้เสื้อผ้าไม้ลายธรรมชาติ พร้อมกระจกเงาด้านใน',
    width: 1.2,
    depth: 0.6,
    height: 2.0,
    color: '#4A235A',
    accentColor: '#D2B4DE',
    type: 'wardrobe_2door'
  },
  {
    id: 'wardrobe_sliding',
    category: 'wardrobe',
    name: 'ตู้เสื้อผ้าบานเลื่อนใหญ่ (Sliding Closet)',
    desc: 'ตู้เสื้อผ้าขนาดใหญ่ บานเลื่อนกระจกฝ้า จุของได้มาก',
    width: 2.0,
    depth: 0.65,
    height: 2.2,
    color: '#1B2631',
    accentColor: '#85929E',
    type: 'sliding_closet'
  },
  {
    id: 'wardrobe_bookshelf',
    category: 'wardrobe',
    name: 'ชั้นวางหนังสือ 5 ชั้น (Bookshelf)',
    desc: 'ชั้นวางของและหนังสือดีไซน์โปร่ง โโครงเหล็กพ่นสี',
    width: 0.9,
    depth: 0.35,
    height: 1.8,
    color: '#7E5109',
    accentColor: '#17202A',
    type: 'bookshelf'
  },
  {
    id: 'wardrobe_dresser',
    category: 'wardrobe',
    name: 'ตู้ลิ้นชักเก็บของ 4 ชั้น (Chest of Drawers)',
    desc: 'ตู้ลิ้นชักมัลติฟังก์ชัน สำหรับจัดเก็บเสื้อผ้าและของใช้',
    width: 0.8,
    depth: 0.45,
    height: 1.0,
    color: '#1F618D',
    accentColor: '#EAF2F8',
    type: 'dresser'
  },

  // --- BEDS (เตียง) ---
  {
    id: 'bed_single',
    category: 'bed',
    name: 'เตียงนอนเดี่ยว 3.5 ฟุต (Single Bed)',
    desc: 'เตียงนอนเดี่ยวพร้อมหัวเตียงไม้ และฟูกนุ่มสบาย',
    width: 1.1,
    depth: 2.0,
    height: 0.9,
    color: '#28B463',
    accentColor: '#EAFAF1',
    type: 'single_bed'
  },
  {
    id: 'bed_king',
    category: 'bed',
    name: 'เตียงนอนคิงไซส์ 6 ฟุต (King Luxury Bed)',
    desc: 'เตียงหรูหราขนาดคิงไซส์ หัวเตียงบุหนังนุ่มพิเศษ',
    width: 1.9,
    depth: 2.1,
    height: 1.1,
    color: '#6C3483',
    accentColor: '#F4ECF7',
    type: 'king_bed'
  },
  {
    id: 'bed_bunk',
    category: 'bed',
    name: 'เตียง 2 ชั้นสำหรับเด็ก (Bunk Bed)',
    desc: 'เตียงสองชั้นประหยัดพื้นที่ พร้อมบันไดทางขึ้นแข็งแรง',
    width: 1.0,
    depth: 2.05,
    height: 1.75,
    color: '#D68910',
    accentColor: '#FEF9E7',
    type: 'bunk_bed'
  },

  // --- DECORATION & LIVING (ตกแต่ง) ---
  {
    id: 'decor_sofa',
    category: 'decor',
    name: 'โซฟา 3 ที่นั่ง (3-Seater Sofa)',
    desc: 'โซฟารับแขกบุผ้าสไตล์โมเดิร์น พร้อมหมอนอิง',
    width: 2.1,
    depth: 0.9,
    height: 0.82,
    color: '#1E8449',
    accentColor: '#D5F5E3',
    type: 'sofa'
  },
  {
    id: 'decor_tv_unit',
    category: 'decor',
    name: 'ชุดตู้วางทีวีพร้อมสมาร์ททีวี (TV Console)',
    desc: 'เคาน์เตอร์วางทีวี พร้อมทีวีหน้าจอโค้งขนาด 65 นิ้ว',
    width: 1.8,
    depth: 0.45,
    height: 1.4,
    color: '#17202A',
    accentColor: '#566573',
    type: 'tv_unit'
  },
  {
    id: 'decor_plant',
    category: 'decor',
    name: 'ต้นไม้มงคลกระถาง (Indoor House Plant)',
    desc: 'ต้นมอนสเตอร่าประดับในกระถางเซรามิกสีขาว',
    width: 0.6,
    depth: 0.6,
    height: 1.2,
    color: '#27AE60',
    accentColor: '#F4F6F6',
    type: 'plant'
  },
  {
    id: 'decor_lamp',
    category: 'decor',
    name: 'โคมไฟตั้งพื้นทรงโค้ง (Arc Floor Lamp)',
    desc: 'โคมไฟอ่านหนังสือสไตล์ลอฟท์ ให้แสงสว่างอบอุ่น',
    width: 0.5,
    depth: 0.5,
    height: 1.7,
    color: '#F39C12',
    accentColor: '#2C3E50',
    type: 'floor_lamp'
  }
];

export const ROOM_PRESETS = [
  { id: 'medium', name: 'ห้องมาตรฐาน (5m x 4m)', width: 5, length: 4, height: 2.8 },
  { id: 'small', name: 'ห้องนอนเล็ก (3.5m x 3m)', width: 3.5, length: 3, height: 2.6 },
  { id: 'large', name: 'ห้องนั่งเล่นใหญ่ (7m x 5m)', width: 7, length: 5, height: 3.0 },
  { id: 'studio', name: 'ห้องคอนโด Studio (6m x 3.5m)', width: 6, length: 3.5, height: 2.7 }
];

export const FLOOR_MATERIALS = [
  { id: 'wood_light', name: 'ไม้แอชสีอ่อน', color: '#D0B388', gridColor: '#B8996B' },
  { id: 'wood_dark', name: 'ไม้วอลนัทเข้ม', color: '#4A3425', gridColor: '#362417' },
  { id: 'marble_white', name: 'หินอ่อนสีขาว', color: '#E8ECEF', gridColor: '#D1D7DC' },
  { id: 'tile_grey', name: 'กระเบื้องโมเดิร์นเทา', color: '#7F8C8D', gridColor: '#626D6E' },
  { id: 'concrete', name: 'ปูนลอฟท์คอนกรีต', color: '#95A5A6', gridColor: '#7F8C8D' }
];

export const WALL_COLORS = [
  { id: 'cream', name: 'ครีมอุ่น (Warm Cream)', hex: '#F9F6F0' },
  { id: 'nordic_white', name: 'ขาวนอร์ดิก (Nordic White)', hex: '#FFFFFF' },
  { id: 'sage_green', name: 'เขียวเซจ (Sage Green)', hex: '#C2D4C2' },
  { id: 'soft_blue', name: 'ฟ้าพาสเทล (Soft Blue)', hex: '#D0E1FD' },
  { id: 'modern_grey', name: 'เทาโมเดิร์น (Modern Slate)', hex: '#34495E' }
];
