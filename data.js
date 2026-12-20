/* Tour Program Studio – ฐานข้อมูลประมาณการ (ราคาเป็นบาท ปรับได้ในหน้าแอป)
   ราคาทั้งหมดเป็น "ค่าประมาณการ" สำหรับวางแผน ต้องตรวจราคาจริงผ่านลิงก์ในแต่ละตัวเลือกก่อนขาย
   โครงสร้าง:
   hotels: [ชื่อ, ลำดับเมือง, ระดับ(3/4/5/6=ลักชัวรี), ย่าน, ราคาห้องคู่/คืน, คะแนน]
   rest:   [ชื่อ, ลำดับเมือง(-1=ทุกเมือง), มื้อ L/D/LD, ประเภท, ราคา/คน, สไตล์, ระดับ1-4]
   act:    [ชื่อ, ลำดับเมือง(-1=ทุกเมือง), สไตล์, ราคา/คน, ชั่วโมง, หมายเหตุ]            */

const AIRLINES = {
  TG:{n:'การบินไทย (Thai Airways)',q:8,pf:1.05,biz:3.6,first:0,web:'https://www.thaiairways.com'},
  EK:{n:'Emirates',q:9,pf:1.0,biz:4.0,first:7.5,web:'https://www.emirates.com'},
  QR:{n:'Qatar Airways',q:9.5,pf:0.98,biz:3.8,first:0,web:'https://www.qatarairways.com'},
  EY:{n:'Etihad Airways',q:8.5,pf:0.92,biz:3.7,first:7.5,web:'https://www.etihad.com'},
  TK:{n:'Turkish Airlines',q:8,pf:0.85,biz:3.4,first:0,web:'https://www.turkishairlines.com'},
  SQ:{n:'Singapore Airlines',q:9.5,pf:1.08,biz:4.0,first:7,web:'https://www.singaporeair.com'},
  CX:{n:'Cathay Pacific',q:9,pf:1.02,biz:3.9,first:7,web:'https://www.cathaypacific.com'},
  LH:{n:'Lufthansa',q:8,pf:1.02,biz:3.8,first:7,web:'https://www.lufthansa.com'},
  AF:{n:'Air France',q:8.5,pf:1.03,biz:4.0,first:9,web:'https://www.airfrance.com'},
  KL:{n:'KLM',q:8,pf:0.96,biz:3.6,first:0,web:'https://www.klm.com'},
  LX:{n:'Swiss International',q:8.5,pf:1.08,biz:4.0,first:7,web:'https://www.swiss.com'},
  BA:{n:'British Airways',q:8,pf:1.05,biz:3.8,first:6.5,web:'https://www.britishairways.com'},
  JL:{n:'Japan Airlines',q:9,pf:1.1,biz:3.7,first:0,web:'https://www.jal.co.jp'},
  NH:{n:'ANA All Nippon',q:9,pf:1.1,biz:3.7,first:0,web:'https://www.ana.co.jp'},
  KE:{n:'Korean Air',q:8.5,pf:1.05,biz:3.3,first:0,web:'https://www.koreanair.com'},
  OZ:{n:'Asiana Airlines',q:8,pf:0.98,biz:3.2,first:0,web:'https://flyasiana.com'},
  BR:{n:'EVA Air',q:8.5,pf:1.0,biz:3.3,first:0,web:'https://www.evaair.com'},
  CI:{n:'China Airlines',q:8,pf:0.92,biz:3.2,first:0,web:'https://www.china-airlines.com'},
  JX:{n:'Starlux Airlines',q:9,pf:1.05,biz:3.5,first:0,web:'https://www.starlux-airlines.com'},
  '6E':{n:'IndiGo',q:6.5,pf:0.75,biz:2.2,first:0,web:'https://www.goindigo.in'},
  AI:{n:'Air India',q:6.5,pf:0.85,biz:3.0,first:0,web:'https://www.airindia.com'},
  FD:{n:'Thai AirAsia',q:5.5,pf:0.6,biz:0,first:0,web:'https://www.airasia.com'},
  XJ:{n:'Thai AirAsia X',q:6,pf:0.65,biz:2.2,first:0,web:'https://www.airasia.com'},
  '7C':{n:'Jeju Air',q:6,pf:0.62,biz:0,first:0,web:'https://www.jejuair.net'},
  FZ:{n:'flydubai',q:6.5,pf:0.7,biz:2.8,first:0,web:'https://www.flydubai.com'},
  MH:{n:'Malaysia Airlines',q:7.5,pf:0.85,biz:3.0,first:0,web:'https://www.malaysiaairlines.com'},
  QF:{n:'Qantas',q:8.5,pf:1.05,biz:3.8,first:6.5,web:'https://www.qantas.com'}
};

const ORIGINS = [
  {id:'BKK',n:'สนามบินสุวรรณภูมิ (BKK)',add:0,h:0},
  {id:'DMK',n:'สนามบินดอนเมือง (DMK)',add:0,h:0},
  {id:'CNX',n:'สนามบินเชียงใหม่ (CNX)',add:3500,h:1.3},
  {id:'HKT',n:'สนามบินภูเก็ต (HKT)',add:3500,h:1.4},
  {id:'HDY',n:'สนามบินหาดใหญ่ (HDY)',add:3200,h:1.4},
  {id:'KKC',n:'สนามบินขอนแก่น (KKC)',add:3000,h:1.1},
  {id:'UTH',n:'สนามบินอุดรธานี (UTH)',add:3000,h:1.1},
  {id:'USM',n:'สนามบินสมุย (USM)',add:6500,h:1.2},
  {id:'CEI',n:'สนามบินเชียงราย (CEI)',add:3500,h:1.3}
];

const DESTS = [
{id:'spain',n:'สเปน มาดริด–บาร์เซโลนา',flag:'🇪🇸',iata:'MAD',cities:['มาดริด','บาร์เซโลนา'],cityIata:['MAD','BCN'],cur:'EUR',fx:38,tz:-6,fh:13,out:true,back:true,eco:38000,coach:32000,guide:9000,visa:{p:3300,t:'วีซ่าเชงเก้น (ยื่นล่วงหน้า 15–30 วัน)'},ins:1200,inter:{p:3200,t:'รถไฟความเร็วสูง AVE มาดริด → บาร์เซโลนา ~2.5 ชม.'},peak:[4,5,6,7,8,10],season:'ใบไม้ผลิ (เม.ย.–มิ.ย.) และใบไม้ร่วง (ก.ย.–ต.ค.) อากาศดีที่สุด ฤดูหนาว 3–12°C',
 airlines:[['EK','DXB'],['QR','DOH'],['TK','IST'],['EY','AUH'],['LH','FRA'],['AF','CDG'],['KL','AMS'],['LX','ZRH'],['BA','LHR'],['SQ','SIN'],['TG','FRA']],
 hotels:[['Ibis Madrid Centro las Cortes',0,3,'ใจกลางเมือง',4200,7.6],['Meliá Madrid Princesa',0,4,'Plaza de España',7800,8.3],['NH Collection Madrid Gran Vía',0,4,'Gran Vía',9200,8.6],['Gran Meliá Palacio de los Duques',0,5,'ใกล้พระราชวัง',17000,9.1],['Rosewood Villa Magna',0,6,'Paseo de la Castellana',33000,9.4],['Four Seasons Hotel Madrid',0,6,'Puerta del Sol',39000,9.5],['Ibis Barcelona Centro',1,3,'Sagrada Família',4000,7.7],['Catalonia Barcelona Plaza',1,4,'Plaza España',7200,8.2],['Hotel Arts Barcelona',1,5,'ริมทะเล Port Olímpic',21000,9.0],['Mandarin Oriental Barcelona',1,6,'Passeig de Gràcia',29000,9.3]],
 rest:[['Sobrino de Botín (ร้านอาหารเก่าแก่ที่สุดในโลก)',0,'LD','สเปน หมูหันโคชินิโย',2400,'food,culture',3],['Mercado de San Miguel (ตลาดทาปาส)',0,'L','ทาปาส',1300,'food,newera',2],['Casa Lucio',0,'D','สเปนดั้งเดิม',2300,'food',3],['Corral de la Morería (ดินเนอร์+ฟลาเมงโก)',0,'D','ดินเนอร์โชว์',4200,'culture,luxury',4],['DiverXO (3 ดาวมิชลิน)',0,'D','Fine dining',14500,'food,luxury',4],['El Nacional',1,'LD','ฟู้ดฮอลล์สเปน',1600,'food,newera',2],['7 Portes (ปาเอญ่า)',1,'LD','ปาเอญ่า',1900,'food,culture',3],['La Boqueria tapas bar',1,'L','ทาปาสในตลาด',900,'food',1],['Disfrutar (มิชลิน)',1,'D','Fine dining',13000,'food,luxury',4],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',850,'',1]],
 act:[['ทัวร์สนาม Santiago Bernabéu (Real Madrid)',0,'football',1300,2,'ห้องแต่งตัว + พิพิธภัณฑ์ถ้วยรางวัล'],['ชมเกม La Liga (ตั๋วโซนกลาง)',-1,'football',7500,3,'ต้องเช็กตารางแข่งจริง'],['ทัวร์ Spotify Camp Nou (FC Barcelona)',1,'football',1200,2,'สนามบาร์ซ่า + พิพิธภัณฑ์'],['พระราชวังหลวงมาดริด',0,'culture',600,2,''],['พิพิธภัณฑ์ปราโด',0,'culture',650,2,''],['เมืองเก่าโตเลโด (มรดกโลก)',0,'culture',1800,6,'ทริปครึ่งวัน–เต็มวัน'],['Sagrada Família (บัตรพร้อมหอคอย)',1,'culture',1500,2,'จองล่วงหน้า'],['Park Güell',1,'culture',650,1.5,''],['Casa Batlló ประสบการณ์ 10D',1,'newera',1700,1.5,'สถาปัตยกรรมเกาดี้แบบ immersive'],['ย่าน El Born + คาเฟ่ฮอปปิ้ง',1,'newera',0,2,''],['Las Rozas Village Outlet',0,'shopping',0,3,'แบรนด์เนมราคาเอาท์เล็ต'],['La Roca Village Outlet',1,'shopping',0,3,''],['ช้อปปิ้ง Gran Vía / Passeig de Gràcia',-1,'shopping',0,2,''],['Aire Ancient Baths (สปาน้ำแร่)',1,'wellness',3200,2,''],['ภูเขา Montserrat + รถไฟฟันเฟือง',1,'nature',1600,6,''],['ล่องเรือใบชายฝั่งบาร์เซโลนา',1,'adventure',2600,2,''],['คลาสทำปาเอญ่า + ตลาด Boqueria',1,'food',3200,3,''],['ชิมไวน์แคว้น Penedès',1,'food',2900,6,''],['Private shopper ถนน Serrano',0,'luxury',2500,3,'']]},

{id:'south-india',n:'อินเดียใต้ เบงกาลูรู–ไมซอร์',flag:'🇮🇳',iata:'BLR',cities:['เบงกาลูรู','ไมซอร์'],cityIata:['BLR','BLR'],cur:'INR',fx:0.41,tz:-1.5,fh:4,out:false,back:false,eco:14000,coach:6500,guide:2500,visa:{p:1200,t:'e-Visa อินเดีย (ยื่นออนไลน์ล่วงหน้า)'},ins:600,inter:{p:0,t:'รถโค้ช เบงกาลูรู → ไมซอร์ ~3.5 ชม.'},peak:[10,11,12,1,2],season:'ต.ค.–ก.พ. อากาศเย็นสบาย 18–29°C มิ.ย.–ก.ย. ฤดูมรสุม',
 airlines:[['TG','D'],['6E','D'],['AI','D'],['FD','D'],['SQ','SIN'],['MH','KUL']],
 hotels:[['Ibis Bengaluru City Centre',0,3,'MG Road',2200,7.5],['Taj MG Road Bengaluru',0,4,'MG Road',5200,8.5],['ITC Gardenia',0,5,'Residency Road',9500,9.0],['The Leela Palace Bengaluru',0,6,'Old Airport Road',14500,9.3],['Taj West End',0,6,'Race Course',15500,9.4],['Grand Mercure Mysuru',1,4,'ใจกลางเมือง',3800,8.2],['Radisson Blu Plaza Mysore',1,4,'ใจกลางเมือง',4200,8.4],['Lalitha Mahal Palace',1,5,'พระราชวังเก่า',7500,8.0]],
 rest:[['MTR – Mavalli Tiffin Room',0,'L','อินเดียใต้ดั้งเดิม',350,'food,culture',1],['Farzi Café',0,'LD','อินเดียโมเดิร์น',1200,'newera,food',2],['Karavalli (Taj)',0,'D','อาหารชายฝั่งตะวันตก',2600,'food,luxury',3],['Jamavar (The Leela)',0,'D','อินเดียรอยัล',3800,'luxury,food',4],['Toit Brewpub',0,'D','คราฟต์เบียร์',1000,'newera',2],['Hanumanthu Mess',1,'L','บิรยานีท้องถิ่น',300,'food',1],['RRR Restaurant',1,'L','Andhra meals',350,'food',1],['Dynasty (Lalitha Mahal)',1,'D','อาหารอินเดียในวัง',2200,'luxury,culture',3],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',600,'',1]],
 act:[['พระราชวังไมซอร์ (ชมไฟยามค่ำ)',1,'culture',400,2,''],['วัด Chamundeshwari บนเขา',1,'culture',0,1.5,''],['สวน Brindavan น้ำพุดนตรี',1,'nature',150,2,''],['พระราชวังเบงกาลูรู',0,'culture',700,1.5,''],['สวนพฤกษศาสตร์ Lalbagh',0,'nature',100,1.5,''],['Ayurveda Spa ที่ Soukya Holistic',0,'wellness',6500,4,'บำบัดแบบอายุรเวท'],['คลาสโยคะ + สมาธิ',-1,'wellness',1500,2,''],['ไร่กาแฟ Coorg (เต็มวัน)',1,'nature',2800,8,''],['UB City ลักชัวรีมอลล์',0,'luxury',0,2,''],['ช้อปผ้าไหมไมซอร์ KSIC',1,'shopping',0,1.5,''],['Commercial Street / Phoenix Marketcity',0,'shopping',0,2,''],['Church Street & Indiranagar คาเฟ่',0,'newera',0,2,''],['Nandi Hills ชมพระอาทิตย์ขึ้น + ปั่นจักรยาน',0,'adventure',1500,4,''],['ชิมไวน์ Grover Zampa',0,'food',2200,3,''],['ชมคริกเก็ต IPL ที่ Chinnaswamy',0,'football',3000,4,'กีฬา – ตรวจตารางจริง']]},

{id:'tokyo',n:'ญี่ปุ่น โตเกียว–ฟูจิ',flag:'🇯🇵',iata:'NRT',cities:['โตเกียว'],cityIata:['TYO'],cur:'JPY',fx:0.23,tz:2,fh:6,out:false,back:false,eco:22000,coach:35000,guide:8000,visa:{p:0,t:'ยกเว้นวีซ่าสำหรับคนไทย (ไม่เกิน 15 วัน)'},ins:600,inter:{p:0,t:''},peak:[3,4,10,11,12],season:'ซากุระ ปลาย มี.ค.–ต้น เม.ย. / ใบไม้เปลี่ยนสี พ.ย. / หิมะ ม.ค.–ก.พ.',
 airlines:[['TG','D'],['JL','D'],['NH','D'],['XJ','D'],['CX','HKG'],['BR','TPE']],
 hotels:[['Sotetsu Fresa Inn Ginza',0,3,'Ginza',4200,8.0],['Hotel Gracery Shinjuku',0,3,'Shinjuku',5200,8.2],['Keio Plaza Hotel Tokyo',0,4,'Shinjuku',8500,8.5],['Hilton Tokyo Odaiba',0,4,'Odaiba',9000,8.4],['The Prince Gallery Tokyo Kioicho',0,5,'Akasaka',18000,9.0],['Park Hyatt Tokyo',0,6,'Shinjuku',42000,9.4],['Aman Tokyo',0,6,'Otemachi',65000,9.6]],
 rest:[['Ichiran Ramen',0,'L','ราเมง',450,'food',1],['Gyukatsu Motomura',0,'L','เนื้อชุบทอด',600,'food',1],['Tsukiji Outer Market food walk',0,'L','ซีฟู้ด/ซูชิ',1100,'food,culture',2],['Gonpachi Nishi-Azabu',0,'D','อิซากายะ',1800,'newera,food',2],['Yakiniku Jojoen',0,'D','เนื้อย่างวากิว',3200,'food',3],['Shabu-shabu Imahan',0,'D','ชาบูวากิว',4500,'food,luxury',3],['Kaiseki ในเรียวกัง (ฮาโกเนะ)',0,'D','ไคเซกิ',5500,'wellness,culture',4],['Omakase ซูชิระดับมิชลิน (จองล่วงหน้า)',0,'D','โอมากาเสะ',15000,'luxury,food',4],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',900,'',1]],
 act:[['วัดอาซากุสะ เซ็นโซจิ',0,'culture',0,1.5,''],['ภูเขาไฟฟูจิ + ทะเลสาบคาวากูจิโกะ',0,'nature',1800,8,'เต็มวัน'],['ออนเซ็นฮาโกเนะ + ล่องเรือ',0,'wellness',2500,6,''],['teamLab Planets',0,'newera',1300,2,''],['Shibuya Sky + Shibuya Crossing',0,'newera',900,1.5,''],['Gotemba Premium Outlets',0,'shopping',0,3,''],['ช้อปปิ้งกินซ่า',0,'shopping',0,2,''],['อากิฮาบาระ & ฮาราจูกุ',0,'newera',0,2,''],['Tokyo DisneySea',0,'adventure',3200,8,'เต็มวัน'],['ชมเกม J.League',0,'football',2200,3,'ตรวจตาราง'],['ทัวร์ Japan National Stadium',0,'football',800,1.5,''],['คลาสทำซูชิ',0,'food',3500,2,''],['พิธีชงชา + ใส่กิโมโน',0,'culture',2200,1.5,''],['สวน Shinjuku Gyoen',0,'nature',150,1.5,'ซากุระ/ใบไม้เปลี่ยนสีตามฤดู'],['Private dinner cruise อ่าวโตเกียว',0,'luxury',6500,2.5,'']]},

{id:'osaka',n:'ญี่ปุ่น โอซาก้า–เกียวโต',flag:'🇯🇵',iata:'KIX',cities:['โอซาก้า','เกียวโต'],cityIata:['OSA','OSA'],cur:'JPY',fx:0.23,tz:2,fh:5.5,out:false,back:false,eco:20000,coach:35000,guide:8000,visa:{p:0,t:'ยกเว้นวีซ่าสำหรับคนไทย (ไม่เกิน 15 วัน)'},ins:600,inter:{p:0,t:'รถโค้ช โอซาก้า → เกียวโต ~1 ชม.'},peak:[3,4,10,11,12],season:'ซากุระ ปลาย มี.ค.–ต้น เม.ย. / ใบไม้แดงเกียวโต กลาง–ปลาย พ.ย.',
 airlines:[['TG','D'],['XJ','D'],['NH','D'],['CX','HKG'],['BR','TPE'],['CI','TPE']],
 hotels:[['Dormy Inn Namba',0,3,'Namba',4500,8.4],['Hotel Keihan Universal Tower',0,4,'USJ',6500,8.3],['Cross Hotel Osaka',0,4,'Shinsaibashi',7000,8.6],['Conrad Osaka',0,5,'Nakanoshima',22000,9.2],['Hotel Vischio Kyoto',1,3,'สถานีเกียวโต',5000,8.4],['Hotel The Celestine Kyoto Gion',1,4,'Gion',9500,8.9],['Suiran, a Luxury Collection',1,6,'Arashiyama',45000,9.4],['The Ritz-Carlton Kyoto',1,6,'ริมแม่น้ำคาโมะ',60000,9.6]],
 rest:[['Kani Doraku (ปูยักษ์)',0,'LD','ปู',2200,'food',2],['Mizuno Okonomiyaki',0,'L','โอโคโนมิยากิ',500,'food',1],['Kuromon Market food walk',0,'L','สตรีทฟู้ด',900,'food',1],['Matsusaka Yakiniku M',0,'D','เนื้อมัตสึซากะ',4800,'food,luxury',3],['Nishiki Market lunch',1,'L','อาหารในตลาด',800,'food',1],['Yudofu Sagano (เต้าหู้ร้อน)',1,'L','อาหารมังสวิรัติญี่ปุ่น',2300,'wellness,culture',2],['Gion Tanto (ริมคลอง)',1,'D','โอโคโนมิยากิ/เทปัน',1500,'food',2],['Kitcho Arashiyama (ไคเซกิมิชลิน)',1,'D','ไคเซกิ',22000,'luxury,culture',4],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',850,'',1]],
 act:[['Universal Studios Japan',0,'adventure',3300,8,'เต็มวัน'],['ปราสาทโอซาก้า',0,'culture',300,1.5,''],['โดทงโบริ & ชินไซบาชิ',0,'shopping',0,2,''],['Rinku Premium Outlets',0,'shopping',0,3,''],['Umeda Sky Building',0,'newera',500,1,''],['teamLab Botanical Garden',0,'newera',600,1.5,''],['ออนเซ็นอาริมะ',0,'wellness',2500,5,''],['สวนกวางนารา',-1,'nature',0,3,''],['ชมเกม Gamba / Cerezo Osaka',0,'football',2000,3,'ตรวจตาราง'],['ศาลเจ้าฟูชิมิ อินาริ',1,'culture',0,1.5,''],['วัดคิโยมิสึ + นิเนนซากะ',1,'culture',100,2,''],['ป่าไผ่อาราชิยามะ + รถไฟ Sagano',1,'nature',800,4,''],['ล่องแก่งโฮซุกาวะ',1,'adventure',1300,2,''],['พิธีชงชาเกียวโต',1,'culture',1800,1.5,''],['Private Geisha dinner ย่านกิอง',1,'luxury',18000,2,'']]},

{id:'seoul',n:'เกาหลีใต้ โซล',flag:'🇰🇷',iata:'ICN',cities:['โซล'],cityIata:['SEL'],cur:'KRW',fx:0.025,tz:2,fh:5.5,out:true,back:false,eco:16000,coach:18000,guide:5000,visa:{p:400,t:'ตรวจสอบเงื่อนไข K-ETA ล่าสุดก่อนเดินทาง'},ins:600,inter:{p:0,t:''},peak:[4,10,11,12,1],season:'ใบไม้ผลิ เม.ย. / ใบไม้เปลี่ยนสี ต.ค.–พ.ย. / หิมะและสกี ธ.ค.–ก.พ.',
 airlines:[['KE','D'],['OZ','D'],['TG','D'],['7C','D'],['CX','HKG'],['BR','TPE']],
 hotels:[['Ibis Styles Ambassador Myeongdong',0,3,'Myeongdong',4000,8.2],['L7 Myeongdong by Lotte',0,4,'Myeongdong',6000,8.6],['Lotte Hotel World',0,4,'Jamsil',8000,8.7],['Grand Hyatt Seoul',0,5,'Namsan',13000,9.0],['Four Seasons Hotel Seoul',0,6,'Gwanghwamun',24000,9.4],['Signiel Seoul (Lotte World Tower)',0,6,'Jamsil',28000,9.5]],
 rest:[['Myeongdong Kyoja (คาลกุกซู)',0,'L','ก๋วยเตี๋ยวเกาหลี',350,'food',1],['Tosokchon Samgyetang',0,'L','ไก่ตุ๋นโสม',600,'wellness,food',1],['Gwangjang Market',0,'L','สตรีทฟู้ด',500,'food,culture',1],['Seongsu café & brunch',0,'L','คาเฟ่',700,'newera',1],['Maple Tree House',0,'D','บาร์บีคิวเกาหลี',1500,'food',2],['Hanwoo beef – Born & Bred',0,'D','เนื้อฮันอู',5500,'food,luxury',3],['Jungsik (มิชลิน)',0,'D','Korean fine dining',9500,'luxury,food',4],['Mingles (มิชลิน)',0,'D','Korean fine dining',10500,'luxury',4],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',800,'',1]],
 act:[['พระราชวังเคียงบก + ใส่ฮันบก',0,'culture',500,2,''],['หมู่บ้านบุกชอนฮันอก',0,'culture',0,1,''],['เกาะนามิ + Petite France',0,'nature',1300,7,'เต็มวัน'],['Lotte World Adventure',0,'adventure',1500,5,''],['สกีรีสอร์ท (ฤดูหนาว)',0,'adventure',3500,7,'ธ.ค.–ก.พ.'],['Starfield COEX Library',0,'newera',0,1.5,''],['ย่านซองซู คาเฟ่ดีไซน์',0,'newera',0,2,''],['HYBE Insight / K-pop experience',0,'newera',900,2,''],['Seoul Sky (Lotte World Tower)',0,'newera',1000,1,''],['เมียงดง & ฮงแด',0,'shopping',0,2,''],['Lotte Premium Outlet / ดิวตี้ฟรี',0,'shopping',0,2.5,''],['จิมจิลบัง Spa Land',0,'wellness',600,2,''],['K-Beauty Clinic treatment',0,'wellness',3500,2,''],['ชมเกม K League (FC Seoul)',0,'football',900,3,'ตรวจตาราง'],['ทัวร์ DMZ',0,'culture',1600,6,'']]},

{id:'uk',n:'อังกฤษ ลอนดอน–แมนเชสเตอร์ (ฟุตบอล)',flag:'🇬🇧',iata:'LHR',cities:['ลอนดอน','แมนเชสเตอร์'],cityIata:['LON','MAN'],cur:'GBP',fx:44,tz:-7,fh:13,out:true,back:true,eco:36000,coach:30000,guide:9500,visa:{p:7200,t:'วีซ่าท่องเที่ยวสหราชอาณาจักร (ยื่นล่วงหน้า 3–6 สัปดาห์)'},ins:1200,inter:{p:2500,t:'รถไฟ Avanti ลอนดอน → แมนเชสเตอร์ ~2 ชม.'},peak:[6,7,8,12],season:'ฤดูกาลพรีเมียร์ลีก ส.ค.–พ.ค. / ฤดูหนาว 2–8°C',
 airlines:[['TG','D'],['BA','D'],['EK','DXB'],['QR','DOH'],['EY','AUH'],['TK','IST'],['CX','HKG'],['SQ','SIN']],
 hotels:[['Premier Inn London County Hall',0,3,'Westminster',6500,8.3],['The Tower Hotel',0,4,'Tower Bridge',9800,8.3],['Park Plaza Westminster Bridge',0,4,'Westminster',10500,8.6],['Shangri-La The Shard',0,6,'London Bridge',38000,9.3],['The Savoy',0,6,'Strand',42000,9.4],['Kimpton Clocktower Manchester',1,4,'ใจกลางเมือง',6800,8.5],['Hotel Football (Old Trafford)',1,4,'ติดสนามโอลด์แทรฟฟอร์ด',7500,8.6],['The Lowry Hotel',1,5,'Salford',11000,8.8]],
 rest:[['Borough Market lunch',0,'L','อาหารในตลาด',800,'food',1],['Poppies Fish & Chips',0,'L','ฟิชแอนด์ชิปส์',900,'food,culture',1],['Dishoom Covent Garden',0,'LD','อินเดียสไตล์บอมเบย์',1400,'food,newera',2],['Afternoon Tea ที่ The Ritz',0,'L','ชายามบ่าย',3600,'luxury,culture',4],['Hawksmoor',0,'D','สเต๊ก',3800,'food,luxury',3],['Restaurant Gordon Ramsay (มิชลิน)',0,'D','Fine dining',12000,'luxury',4],["Rudy's Pizza",1,'L','พิซซ่า',600,'food',1],['Chinatown Manchester',1,'D','จีน',900,'',1],['Mana (มิชลิน)',1,'D','Fine dining',9000,'luxury',4],['ร้านอาหารไทย/จีน สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',1000,'',1]],
 act:[['ชมเกม Premier League (ตั๋ว Hospitality)',-1,'football',28000,4,'ราคาขึ้นกับคู่แข่ง – ตรวจตารางจริง'],['ชมเกม Premier League (ตั๋วทั่วไป)',-1,'football',9000,3,'ตรวจตาราง / เงื่อนไขสมาชิก'],['Old Trafford Stadium Tour',1,'football',1300,1.5,''],['Etihad Stadium Tour (Man City)',1,'football',1300,1.5,''],['Anfield Stadium Tour (Liverpool)',1,'football',1600,5,'รวมเดินทาง'],['Emirates / Stamford Bridge Tour',0,'football',1400,1.5,''],['Tower of London',0,'culture',1500,2,''],['British Museum',0,'culture',0,2,''],['Bicester Village Outlet',0,'shopping',0,4,''],['Oxford Street & Harrods',0,'shopping',0,3,''],['London Eye',0,'newera',1500,1,''],['Warner Bros. Studio Tour – Harry Potter',0,'newera',3000,4,''],['Cotswolds หมู่บ้านชนบท',0,'nature',1500,8,'เต็มวัน'],['Stonehenge + Bath (โรมันบาธ)',0,'wellness',2500,9,'เต็มวัน'],['ล่องเรือแม่น้ำเทมส์',0,'nature',800,1,'']]},

{id:'italy',n:'อิตาลี มิลาน–โรม',flag:'🇮🇹',iata:'MXP',cities:['มิลาน','โรม'],cityIata:['MIL','ROM'],cur:'EUR',fx:38,tz:-6,fh:12,out:true,back:true,eco:34000,coach:32000,guide:9000,visa:{p:3300,t:'วีซ่าเชงเก้น (ยื่นล่วงหน้า 15–30 วัน)'},ins:1200,inter:{p:3200,t:'รถไฟ Frecciarossa มิลาน → โรม ~3 ชม.'},peak:[4,5,6,7,8,9,10],season:'เม.ย.–มิ.ย. และ ก.ย.–ต.ค. อากาศดี ฤดูหนาว 4–13°C',
 airlines:[['TG','D'],['EK','DXB'],['QR','DOH'],['TK','IST'],['EY','AUH'],['LH','FRA'],['SQ','SIN'],['AF','CDG']],
 hotels:[['Ibis Milano Centro',0,3,'สถานีกลาง',4500,7.8],['Hotel Berna',0,4,'สถานีกลาง',7500,8.6],['Hotel Principe di Savoia',0,5,'Repubblica',22000,9.1],['Armani Hotel Milano',0,6,'Quadrilatero',42000,9.4],['Hotel Quirinale',1,4,'Via Nazionale',7500,8.4],['Hotel Artemide',1,4,'Via Nazionale',8500,9.0],['Hotel de Russie',1,6,'Piazza del Popolo',45000,9.4],['Hotel Eden',1,6,'Via Veneto',48000,9.5]],
 rest:[['Luini Panzerotti',0,'L','ขนมอบมิลาน',300,'food',1],['Trattoria Milanese',0,'LD','ริซอตโต้มิลาน',1800,'food,culture',2],['Ristorante Cracco (มิชลิน)',0,'D','Fine dining',9000,'luxury',4],['Da Enzo al 29',1,'L','คาโบนาร่าโรมัน',1300,'food',2],['Pizzeria Da Baffetto',1,'L','พิซซ่า',700,'food',1],['Roscioli Salumeria',1,'LD','อาหารโรมัน',2200,'food',3],['La Pergola (3 ดาวมิชลิน)',1,'D','Fine dining',18000,'luxury',4],['Eataly',-1,'L','ฟู้ดฮอลล์อิตาเลียน',1000,'newera,food',1],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',850,'',1]],
 act:[['มหาวิหารดูโอโม่ + ดาดฟ้า',0,'culture',900,1.5,''],['ภาพ The Last Supper',0,'culture',900,1,'ต้องจองล่วงหน้า'],['Galleria Vittorio Emanuele II & Montenapoleone',0,'luxury',0,3,''],['Serravalle Designer Outlet',0,'shopping',0,4,''],['ทะเลสาบโคโม + ล่องเรือ',0,'nature',2200,8,'เต็มวัน'],['ทัวร์สนาม San Siro',0,'football',1200,1.5,''],['ชมเกม Serie A (Inter/AC Milan)',0,'football',4500,3,'ตรวจตาราง'],['Fondazione Prada ศิลปะร่วมสมัย',0,'newera',600,2,''],['โคลอสเซียม + Roman Forum',1,'culture',1200,3,''],['วาติกัน + โบสถ์ซิสทีน',1,'culture',1500,3,''],['น้ำพุเทรวี่ & บันไดสเปน',1,'culture',0,2,''],['Castel Romano Outlet',1,'shopping',0,3,''],['ขี่ Vespa ทัวร์โรม',1,'adventure',3500,3,''],['สปาน้ำแร่ Terme di Saturnia',1,'wellness',4500,8,'เต็มวัน'],['คลาสทำพาสต้า + ชิมไวน์',1,'food',3300,3,'']]},

{id:'swiss',n:'สวิตเซอร์แลนด์ ลูเซิร์น–อินเทอร์ลาเคน',flag:'🇨🇭',iata:'ZRH',cities:['ลูเซิร์น','อินเทอร์ลาเคน'],cityIata:['ZRH','ZRH'],cur:'CHF',fx:41,tz:-6,fh:11.5,out:true,back:true,eco:36000,coach:38000,guide:10000,visa:{p:3300,t:'วีซ่าเชงเก้น (ยื่นล่วงหน้า 15–30 วัน)'},ins:1200,inter:{p:0,t:'รถโค้ชผ่านช่องเขา Brünig ~2 ชม.'},peak:[6,7,8,12,1,2],season:'ฤดูร้อน มิ.ย.–ส.ค. วิวเขียว / ฤดูหนาว ธ.ค.–ก.พ. หิมะ',
 airlines:[['TG','D'],['LX','D'],['EK','DXB'],['QR','DOH'],['TK','IST'],['LH','FRA'],['EY','AUH']],
 hotels:[['Ibis Styles Luzern',0,3,'ใจกลางเมือง',6000,8.0],['Radisson Blu Lucerne',0,4,'ใกล้สถานี',9500,8.5],['Hotel Schweizerhof Luzern',0,5,'ริมทะเลสาบ',18000,9.2],['Bürgenstock Hotel & Alpine Spa',0,6,'บนหน้าผาเหนือทะเลสาบ',52000,9.6],['Hotel Carlton-Europe',1,3,'ใจกลางเมือง',5500,8.0],['Hotel Interlaken',1,4,'ใจกลางเมือง',8000,8.6],['Victoria-Jungfrau Grand Hotel & Spa',1,6,'วิวยอดจุงเฟรา',38000,9.3]],
 rest:[['Wirtshaus Galliker',0,'L','สวิสดั้งเดิม',1800,'food',2],['Swiss Chuchi (ฟองดู)',0,'D','ฟองดู/ราเคลตต์',2500,'food,culture',3],['Spices Kitchen (Bürgenstock)',0,'D','Fine dining วิวทะเลสาบ',5000,'luxury,wellness',4],['ร้านอาหารบนยอดเขา',-1,'L','อาหารสวิส',2000,'nature',2],['Schuh Interlaken',1,'LD','สวิส/ยุโรป',1900,'food',2],['Taj Mahal Interlaken',1,'D','อินเดีย',1300,'',1],['La Terrasse (Victoria-Jungfrau)',1,'D','Fine dining',6500,'luxury',4],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',1300,'',1]],
 act:[['ยอดเขาจุงเฟรา (Top of Europe)',1,'nature',8000,8,'เต็มวัน รถไฟขึ้นเขา'],['ยอดเขาทิตลิส + กระเช้าหมุน',0,'nature',4600,5,''],['เมืองเก่าลูเซิร์น + สะพาน Kapellbrücke',0,'culture',0,2,''],['ล่องเรือทะเลสาบลูเซิร์น',0,'nature',1800,1.5,''],['Bürgenstock Alpine Spa day pass',0,'wellness',6500,4,''],['ช้อปนาฬิกา Bucherer',0,'luxury',0,2,''],['FoxTown Factory Stores',0,'shopping',0,3,''],['Lindt Home of Chocolate',0,'food',600,2,''],['FIFA Museum ซูริค',0,'football',1000,2,''],['Grindelwald First Cliff Walk + Flyer',1,'adventure',3800,5,''],['พาราไกลดิ้งอินเทอร์ลาเคน',1,'adventure',7000,2,''],['หมู่บ้าน Lauterbrunnen + น้ำตก',1,'nature',0,2,''],['รถไฟพาโนรามา GoldenPass Express',-1,'luxury',6500,5,'']]},

{id:'paris',n:'ฝรั่งเศส ปารีส',flag:'🇫🇷',iata:'CDG',cities:['ปารีส'],cityIata:['PAR'],cur:'EUR',fx:38,tz:-6,fh:12.5,out:true,back:true,eco:35000,coach:33000,guide:9500,visa:{p:3300,t:'วีซ่าเชงเก้น (ยื่นล่วงหน้า 15–30 วัน)'},ins:1200,inter:{p:0,t:''},peak:[4,5,6,7,8,9,12],season:'เม.ย.–มิ.ย. และ ก.ย. อากาศดี / ธ.ค. ไฟคริสต์มาส',
 airlines:[['TG','D'],['AF','D'],['EK','DXB'],['QR','DOH'],['TK','IST'],['EY','AUH'],['LH','FRA'],['SQ','SIN'],['LX','ZRH']],
 hotels:[['Ibis Paris Tour Eiffel',0,3,'ใกล้หอไอเฟล',5500,7.8],['Novotel Paris Centre Gare Montparnasse',0,4,'Montparnasse',8000,8.2],['Pullman Paris Tour Eiffel',0,4,'ใกล้หอไอเฟล',11000,8.6],["Hôtel Barrière Le Fouquet's",0,5,'Champs-Élysées',35000,9.2],['Shangri-La Paris',0,6,'วิวหอไอเฟล',55000,9.5],['Le Meurice',0,6,'Rue de Rivoli',58000,9.5]],
 rest:[['Bouillon Chartier',0,'L','ฝรั่งเศสดั้งเดิม',800,'food,culture',1],['Angelina / Pierre Hermé',0,'L','คาเฟ่ขนมหวาน',900,'newera',1],['Ladurée Champs-Élysées',0,'L','ขนม/ชา',1300,'newera',2],["Le Relais de l'Entrecôte",0,'LD','สเต๊กฟริต',1400,'food',2],['Le Train Bleu',0,'D','ฝรั่งเศสคลาสสิก',3500,'culture',3],['Bateaux Mouches dinner cruise',0,'D','ดินเนอร์ล่องเรือ',4200,'culture,luxury',3],['Le Jules Verne (บนหอไอเฟล)',0,'D','Fine dining',11000,'luxury',4],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',1000,'',1]],
 act:[['หอไอเฟล ชั้น 2',0,'culture',1200,2,''],['พิพิธภัณฑ์ลูฟวร์',0,'culture',900,3,''],['พระราชวังแวร์ซายส์',0,'culture',1300,4,''],['La Vallée Village Outlet',0,'shopping',0,4,''],['Galeries Lafayette + Champs-Élysées',0,'shopping',0,3,''],['ย่าน Le Marais & คาเฟ่ฮอปปิ้ง',0,'newera',0,2,''],['Atelier des Lumières ศิลปะดิจิทัล',0,'newera',700,1.5,''],['ชมเกม Ligue 1 (PSG ที่ Parc des Princes)',0,'football',6500,3,'ตรวจตาราง'],['ทัวร์สนาม Parc des Princes',0,'football',1000,1.5,''],['Disneyland Paris',0,'adventure',3200,8,'เต็มวัน'],['ชิมแชมเปญเมือง Reims',0,'food',4500,9,'เต็มวัน'],['สปาหรู Guerlain',0,'wellness',8000,2,''],['Personal shopper Avenue Montaigne',0,'luxury',3000,3,''],['บ้านโมเนต์ เมือง Giverny',0,'nature',1800,5,'']]},

{id:'dubai',n:'ดูไบ–อาบูดาบี',flag:'🇦🇪',iata:'DXB',cities:['ดูไบ','อาบูดาบี'],cityIata:['DXB','AUH'],cur:'AED',fx:9.6,tz:-3,fh:6.5,out:false,back:false,eco:20000,coach:12000,guide:5000,visa:{p:3500,t:'ตรวจสอบเงื่อนไขวีซ่า UAE ล่าสุดก่อนขาย'},ins:700,inter:{p:0,t:'รถโค้ช ดูไบ → อาบูดาบี ~1.5 ชม.'},peak:[11,12,1,2,3],season:'พ.ย.–มี.ค. อากาศสบาย 20–30°C / มิ.ย.–ส.ค. ร้อนจัด 40°C+',
 airlines:[['EK','D'],['TG','D'],['FZ','D'],['EY','AUH'],['QR','DOH']],
 hotels:[['Rove Downtown',0,3,'Downtown',4500,8.5],['JW Marriott Marquis',0,5,'Business Bay',9500,8.9],['Address Sky View',0,5,'Downtown',18000,9.2],['Jumeirah Beach Hotel',0,5,'ริมหาด',22000,9.0],['Atlantis The Palm',0,6,'Palm Jumeirah',35000,9.1],['Burj Al Arab Jumeirah',0,6,'เกาะส่วนตัว',85000,9.6],['Emirates Palace Mandarin Oriental',1,6,'อาบูดาบี',30000,9.4]],
 rest:[['Ravi Restaurant',0,'L','ปากีสถาน',400,'food',1],['Arabian Tea House',0,'L','อาหรับ',900,'culture',1],['Time Out Market Dubai',0,'L','ฟู้ดฮอลล์',1000,'newera',1],['Al Fanar',0,'LD','เอมิเรตส์ดั้งเดิม',1200,'culture,food',2],['Nobu Atlantis',0,'D','ญี่ปุ่นฟิวชัน',6500,'luxury',4],['At.mosphere (Burj Khalifa ชั้น 122)',0,'D','Fine dining',9500,'luxury,newera',4],['ร้านอาหารไทย/จีน สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',800,'',1]],
 act:[['Burj Khalifa At The Top ชั้น 124–125',0,'newera',1600,1.5,''],['Desert Safari + BBQ dinner',0,'adventure',2500,6,'รวมอาหารค่ำ'],['Museum of the Future',0,'newera',1400,2,''],['Dubai Mall + น้ำพุดูไบ',0,'shopping',0,3,''],['Gold & Spice Souk + เรือ Abra',0,'culture',50,2,''],['Mall of the Emirates + Ski Dubai',0,'shopping',2000,3,''],['Talise Spa (Burj Al Arab)',0,'wellness',9000,2,''],['Skydive Dubai',0,'adventure',22000,3,''],['ล่องยอชต์ Dubai Marina',0,'luxury',3500,2,''],['ทัวร์สนามฟุตบอล / ชมเกม UAE Pro League',0,'football',900,3,''],['มัสยิด Sheikh Zayed',1,'culture',0,2,''],['Louvre Abu Dhabi',1,'culture',1700,2,''],['Ferrari World Yas Island',1,'adventure',3000,5,'']]},

{id:'taipei',n:'ไต้หวัน ไทเป',flag:'🇹🇼',iata:'TPE',cities:['ไทเป'],cityIata:['TPE'],cur:'TWD',fx:1.1,tz:1,fh:3.5,out:false,back:false,eco:11000,coach:12000,guide:4000,visa:{p:0,t:'ยกเว้นวีซ่า (ตรวจสอบระยะเวลาโครงการล่าสุด)'},ins:500,inter:{p:0,t:''},peak:[1,2,4,10,11,12],season:'ต.ค.–เม.ย. อากาศเย็นสบาย / ซากุระ ก.พ.–มี.ค.',
 airlines:[['BR','D'],['CI','D'],['TG','D'],['JX','D'],['FD','D']],
 hotels:[['Hotel Resonance Taipei',0,3,'ใจกลางเมือง',3800,8.7],['Caesar Park Taipei',0,4,'สถานีหลัก',5000,8.4],['The Grand Hotel',0,5,'Yuanshan',7000,8.5],['Grand Hyatt Taipei',0,5,'Xinyi',10500,9.0],['Hotel Royal Beitou (ออนเซ็น)',0,5,'Beitou',12000,9.1],['Mandarin Oriental Taipei',0,6,'Songshan',17000,9.4]],
 rest:[['Din Tai Fung (สาขาไทเป 101)',0,'L','เสี่ยวหลงเปา',700,'food',1],['Yong Kang Beef Noodle',0,'L','ก๋วยเตี๋ยวเนื้อ',350,'food',1],['Chun Shui Tang (ชานมไข่มุกต้นตำรับ)',0,'L','คาเฟ่',350,'newera',1],['ตลาดกลางคืน Raohe / Shilin',0,'D','สตรีทฟู้ด',400,'food,culture',1],['Shin Yeh Taiwanese',0,'D','ไต้หวันดั้งเดิม',1300,'food',2],['Le Palais (มิชลิน)',0,'D','กวางตุ้ง',4500,'luxury',4],['RAW (มิชลิน)',0,'D','Fine dining',6500,'luxury',4],['ร้านอาหารจีน สำหรับกรุ๊ป',-1,'LD','จีน',700,'',1]],
 act:[['ตึกไทเป 101 Observatory',0,'newera',900,1.5,''],['จิ่วเฟิ่น + สือเฟิ่น ปล่อยโคม',0,'culture',500,6,''],['อุทยานเย่หลิ่ว',0,'nature',200,1.5,''],['ออนเซ็นเป่ยโถว',0,'wellness',1500,3,''],['ซีเหมินติง & Huashan 1914',0,'newera',0,2,''],['พิพิธภัณฑ์พระราชวังแห่งชาติ',0,'culture',400,2,''],['ทะเลสาบสุริยันจันทรา',0,'nature',1800,10,'เต็มวัน'],['ปั่นจักรยานริมแม่น้ำ',0,'adventure',300,2,''],['Mitsui Outlet Park Linkou',0,'shopping',0,3,''],['ช้อปปิ้งย่านซินอี้',0,'shopping',0,2,''],['คลาสทำเสี่ยวหลงเปา',0,'food',2200,2,''],['ชมเบสบอล CPBL',0,'football',600,3,'กีฬา – ตรวจตาราง']]},

{id:'bali',n:'อินโดนีเซีย บาหลี',flag:'🇮🇩',iata:'DPS',cities:['บาหลี'],cityIata:['DPS'],cur:'IDR',fx:0.0021,tz:1,fh:4.5,out:false,back:false,eco:9000,coach:5000,guide:2500,visa:{p:350,t:'ยกเว้นวีซ่า (อาเซียน) + ภาษีนักท่องเที่ยวบาหลี'},ins:500,inter:{p:0,t:''},peak:[6,7,8,12],season:'ฤดูแล้ง เม.ย.–ต.ค. / ฤดูฝน พ.ย.–มี.ค.',
 airlines:[['TG','D'],['FD','D'],['SQ','SIN'],['MH','KUL']],
 hotels:[['Ibis Styles Bali Legian',0,3,'Legian',2200,8.0],['Alaya Resort Ubud',0,4,'อูบุด',5200,9.0],['Padma Resort Ubud',0,5,'อูบุด',9000,9.3],['W Bali Seminyak',0,5,'สมิเนียค',14000,9.0],['Mulia Resort Nusa Dua',0,6,'นูซาดัว',18000,9.4],['Four Seasons Sayan',0,6,'อูบุด',30000,9.6],['COMO Shambhala Estate (Wellness retreat)',0,6,'อูบุด',35000,9.6]],
 rest:[['Bebek Bengil (เป็ดกรอบ)',0,'L','บาหลี',700,'food',1],['Ibu Oka (หมูหัน)',0,'L','บาหลี',400,'food,culture',1],['Clear Café Ubud (Healthy)',0,'L','อาหารสุขภาพ',600,'wellness',1],['Potato Head Beach Club',0,'L','ฟิวชัน',1500,'newera',2],['Jimbaran Seafood ริมหาด',0,'D','ซีฟู้ด',1300,'food',2],['Sardine',0,'D','ฟิวชันกลางนาข้าว',2000,'food',2],['Mozaic',0,'D','Fine dining',5000,'luxury',4],['Locavore NXT',0,'D','Fine dining',5500,'luxury,newera',4],['ร้านอาหารไทย/จีน สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',500,'',1]],
 act:[['นาขั้นบันได Tegallalang',0,'nature',200,2,''],['วัดตานะห์ล็อต ชมพระอาทิตย์ตก',0,'culture',300,2,''],['วัดอูลูวาตู + ระบำเกจัก',0,'culture',600,3,''],['พิธีชำระล้าง Tirta Empul',0,'wellness',200,2,''],['ปีนภูเขาไฟบาตูร์ชมพระอาทิตย์ขึ้น',0,'adventure',2000,7,''],['ล่องแก่ง Ayung River',0,'adventure',1500,3,''],['Bali Swing',0,'adventure',1500,2,''],['Balinese Spa & Massage',0,'wellness',1500,2,''],['โยคะที่ The Yoga Barn',0,'wellness',600,1.5,''],['ช้อปบูติกสมิเนียค',0,'shopping',0,2,''],['ตลาดศิลปะอูบุด',0,'shopping',0,1.5,''],['Finns Beach Club',0,'newera',1000,3,''],['ยอชต์ส่วนตัวไปนูซาเปอนีดา',0,'luxury',9000,8,'เต็มวัน'],['คลาสทำอาหารบาหลี',0,'food',1600,4,'']]}
];

/* ปลายทางที่กำหนดเอง: ใช้ค่ากลางตามภูมิภาค */
const REGIONS = {
  asia:{n:'เอเชียใกล้ (บิน 2–6 ชม.)',fh:4.5,tz:1,out:false,back:false,eco:15000,coach:15000,guide:4500,visa:0,ins:600,hp:[3500,6500,12000,25000],food:900,air:[['TG','D'],['CX','HKG'],['SQ','SIN'],['FD','D']]},
  asia2:{n:'เอเชียตะวันออก/ใต้ไกล (บิน 6–9 ชม.)',fh:7,tz:2,out:true,back:false,eco:22000,coach:25000,guide:6000,visa:1500,ins:700,hp:[4500,8000,15000,35000],food:1200,air:[['TG','D'],['CX','HKG'],['SQ','SIN'],['KE','ICN']]},
  europe:{n:'ยุโรป',fh:12.5,tz:-6,out:true,back:true,eco:36000,coach:32000,guide:9000,visa:3300,ins:1200,hp:[5000,8500,18000,40000],food:1800,air:[['TG','D'],['EK','DXB'],['QR','DOH'],['TK','IST'],['LH','FRA'],['EY','AUH']]},
  mideast:{n:'ตะวันออกกลาง/แอฟริกาเหนือ',fh:8,tz:-4,out:false,back:true,eco:24000,coach:15000,guide:5000,visa:3000,ins:900,hp:[4000,8000,15000,35000],food:1100,air:[['EK','DXB'],['QR','DOH'],['EY','AUH'],['TK','IST']]},
  oceania:{n:'ออสเตรเลีย/นิวซีแลนด์',fh:9.5,tz:4,out:true,back:false,eco:32000,coach:30000,guide:9000,visa:5500,ins:1000,hp:[5000,8500,16000,35000],food:1600,air:[['TG','D'],['QF','D'],['SQ','SIN'],['CX','HKG']]},
  americas:{n:'อเมริกา/แคนาดา',fh:18,tz:-12,out:false,back:true,eco:48000,coach:40000,guide:10000,visa:6500,ins:1500,hp:[5500,9500,20000,45000],food:2000,air:[['BR','TPE'],['JL','NRT'],['CX','HKG'],['KE','ICN'],['NH','HND']]}
};

const STYLES = [
  {k:'wellness',n:'Wellness สุขภาพ/สปา',c:'#2a9d8f'},
  {k:'adventure',n:'Adventure ผจญภัย',c:'#e76f51'},
  {k:'shopping',n:'Shopping ช้อปปิ้ง',c:'#d6336c'},
  {k:'football',n:'Football / กีฬา',c:'#1d7a3a'},
  {k:'newera',n:'New Era ไลฟ์สไตล์ใหม่',c:'#7048e8'},
  {k:'culture',n:'Culture ประวัติศาสตร์',c:'#b5651d'},
  {k:'food',n:'Food & Gourmet',c:'#f08c00'},
  {k:'nature',n:'Nature วิวธรรมชาติ',c:'#2f9e44'},
  {k:'luxury',n:'Luxury หรูหรา Exclusive',c:'#9c7a2b'}
];

const ALLOCS = [
  {k:'hotel',n:'โรงแรม / ห้องพัก',c:'#0a5c8f'},
  {k:'transport',n:'การเดินทาง (เครื่องบิน + รถ)',c:'#4dabf7'},
  {k:'food',n:'ร้านอาหาร',c:'#f08c00'},
  {k:'activity',n:'กิจกรรม / ค่าเข้าชม',c:'#7048e8'},
  {k:'other',n:'อื่นๆ (ไกด์ วีซ่า ประกัน ทิป)',c:'#868e96'}
];

const PRESETS_STYLE = {
  'สมดุล ครบทุกอย่าง':{wellness:3,adventure:3,shopping:4,football:0,newera:4,culture:6,food:5,nature:5,luxury:2},
  'ผู้ใหญ่ พักผ่อน หรูหรา':{wellness:8,adventure:0,shopping:4,football:0,newera:2,culture:5,food:7,nature:6,luxury:9},
  'แฟนบอล':{wellness:0,adventure:2,shopping:4,football:10,newera:3,culture:3,food:4,nature:1,luxury:2},
  'สายช้อป':{wellness:2,adventure:0,shopping:10,football:0,newera:6,culture:2,food:5,nature:1,luxury:5},
  'ครอบครัว ผจญภัย':{wellness:1,adventure:9,shopping:3,football:2,newera:5,culture:4,food:4,nature:6,luxury:0}
};
const PRESETS_ALLOC = {
  'มาตรฐาน':{hotel:30,transport:35,food:15,activity:10,other:10},
  'เน้นโรงแรมหรู':{hotel:45,transport:28,food:12,activity:7,other:8},
  'เน้นตั๋วเครื่องบิน':{hotel:25,transport:45,food:13,activity:9,other:8},
  'เน้นกิน':{hotel:28,transport:30,food:25,activity:9,other:8},
  'ประหยัด':{hotel:25,transport:40,food:15,activity:10,other:10}
};
