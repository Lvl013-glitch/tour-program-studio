# Tour Program Studio — Version 2.2

แดชบอร์ดสร้างโปรแกรมทัวร์ (ไฟล์ HTML/JS ล้วน รันบน GitHub Pages ได้ทันที ไม่ต้องมี server)

## ไฟล์
- `index.html` หน้าเว็บ + ดีไซน์
- `app.js` ระบบคำนวณ/จัดโปรแกรม/บันทึก
- `geo.js` พิกัดสถานที่ ใช้คำนวณระยะทาง/เวลาเดินทาง และแทรกจุดแวะพักเมื่อนั่งรถเกิน 2 ชม.
- `data.js` ฐานข้อมูลประมาณการ (สายการบิน โรงแรม ร้านอาหาร กิจกรรม) — แก้ราคา/เพิ่มปลายทางได้ที่ไฟล์นี้
- `img/` รูปภาพ (ใส่เพิ่มได้ ถ้าไม่มีระบบจะใช้พื้นหลังสีแทน)

## รูปภาพที่ให้ Gemini สร้าง (ตั้งชื่อไฟล์ตามนี้ แล้ววางในโฟลเดอร์ img/)
| ไฟล์ | ขนาด | Prompt แนะนำ |
|---|---|---|
| logo.png | 512×512 | Minimal modern travel company logo, a paper plane forming a circle route, deep ocean blue #0a5c8f and coral #ff6b4a, flat vector, white background |
| dest-spain.jpg | 1600×900 | Cinematic golden-hour photo of Madrid Gran Vía and Barcelona Sagrada Família skyline, premium travel brochure style, no text |
| dest-south-india.jpg | 1600×900 | Mysore Palace illuminated at night with Bengaluru greenery, luxury travel brochure, no text |
| dest-tokyo.jpg | 1600×900 | Mount Fuji with cherry blossoms and Tokyo skyline at dusk, premium travel photo, no text |
| dest-osaka.jpg | 1600×900 | Kyoto Gion street with lanterns and Osaka Castle, autumn colors, premium travel photo, no text |
| dest-seoul.jpg | 1600×900 | Gyeongbokgung Palace with Seoul Lotte Tower in background, autumn, premium travel photo, no text |
| dest-uk.jpg | 1600×900 | London Tower Bridge at sunset and a packed English football stadium under floodlights, split composition, no logos, no text |
| dest-italy.jpg | 1600×900 | Rome Colosseum and Milan Duomo, warm Mediterranean light, premium travel photo, no text |
| dest-swiss.jpg | 1600×900 | Swiss Alps Jungfrau with lake Lucerne and red train, crisp morning, premium travel photo, no text |
| dest-paris.jpg | 1600×900 | Eiffel Tower and Seine river at blue hour, elegant luxury travel photo, no text |
| dest-dubai.jpg | 1600×900 | Burj Khalifa skyline and golden desert dunes at sunset, luxury travel photo, no text |
| dest-taipei.jpg | 1600×900 | Taipei 101 at night and Jiufen lantern street, premium travel photo, no text |
| dest-bali.jpg | 1600×900 | Ubud rice terraces and infinity pool villa at sunrise, wellness travel photo, no text |
| dest-finland.jpg | 1600×900 | Rovaniemi Lapland snowy forest with husky sled, reindeer and northern lights over a glass igloo, premium travel photo, no text |
| dest-custom.jpg | 1600×900 | World map with travel route lines, airplane and passport, soft blue and coral palette, no text |

## ราคา
ราคาทั้งหมดเป็นค่าประมาณการสำหรับวางแผน ทุกตัวเลือกมีลิงก์ Google Flights / Skyscanner / Booking.com / Agoda ไปเช็กราคาจริง และมีช่อง "ราคาจริงที่เช็กได้" เพื่อใช้แทน

## การบันทึก
บันทึกในเบราว์เซอร์ของเครื่องที่ใช้งาน (กด "โปรแกรมที่บันทึกไว้" → "ส่งออกไฟล์ทั้งหมด" เพื่อสำรอง/ย้ายเครื่อง) และ "คัดลอกลิงก์โปรแกรม" เพื่อเปิดโปรแกรมเดียวกันบนเครื่องอื่น

## V1.1
- โปรแกรมแนะนำ 3 แบบต่อปลายทาง + ตั้งชื่อโปรแกรมอัตโนมัติ
- เลือกโรงแรมรายคืน, งบอาหารต่อหัวรายมื้อ
- ระยะทาง/เวลาเดินทางทุกช่วง แทรกจุดพักเมื่อนั่งรถเกิน 2 ชม.
- เพิ่มปลายทางฟินแลนด์ ลาปแลนด์ (เฮลซิงกิ–โรวาเนียมิ–เฮลซิงกิ)
- ตัดช่องชื่อลูกค้า/กลุ่ม

## V2.0
- ใบนำเสนอลูกค้าแบบโบรชัวร์ (โครงเดียวกับโปรแกรมปีที่ผ่านมา): ปก + HIGHLIGHT, Experience of the Journey, Itinerary, Travel Map, หน้ารายวัน (DAY + เที่ยวบิน + SPECIAL + EXPERIENCE + ระยะทาง + ที่พัก + ฟิล์มรูป), หน้าโรงแรม, ตัวอย่างเมนูอาหาร, ราคาและเงื่อนไข
- โปรแกรมต้นแบบ 6 ชุด: Lapland, St.Moritz, Switzerland–Italy, Puglia–Rome, Normandy, Tasmania–Melbourne (รูปจากไฟล์โปรแกรมเดิม อยู่ใน img/)
- เปลี่ยนรูปได้ทุกช่องในหน้าใบนำเสนอ (ปุ่ม "เปลี่ยนรูปภาพ") + ใส่โลโก้บริษัท/ลูกค้า, ธีมสี 7 แบบ, ระดับแพ็กเกจ L/XL/XXL
- รองรับบินภายในประเทศ/บินช่วงบ่าย, ไฟลท์กลับหลังเที่ยงคืน, เปลี่ยนเมืองระหว่างทาง

## V2.1–V2.2
- แผนที่จริง (OpenStreetMap) ในขั้นที่ 5 และหน้า TRAVEL MAP พร้อมเส้นทางถนนจริง (OSRM) สีตามวัน
- ช่องเขียน Prompt สร้างโปรแกรมด้วย Gemini: แนะนำช่วงเวลา เมือง สถานที่ท่องเที่ยว แหล่งช้อปปิ้ง โรงแรม ร้านอาหาร ให้ติ๊กเลือก แล้วสร้างโปรแกรมอัตโนมัติ
- สร้างรูปด้วย Gemini (Nano Banana) ทีละรูปหรือทั้งโปรแกรม + ปุ่มค้นหารูป Google
- ไม่มี API Key ก็ใช้ได้: คัดลอก Prompt ไปแอป Gemini แล้ววางคำตอบกลับ
