// Claude's image brief: builds img/gen/prompts.json from the trip data.
// Claude decides WHAT each picture must show; Gemini only draws it (tools/gemini_images.py).
// Usage: node tools/claude_prompts.js   (re-run after adding destinations or trips)
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
global.window = {};
const src = ['data.js', 'geo.js', 'templates.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join(';\n');
const X = new Function(src + ';return {DESTS, PHOTOS: typeof PHOTOS !== "undefined" ? PHOTOS : {}}')();
const TRIPS = fs.existsSync(path.join(ROOT, 'trips.js')) ? new Function(fs.readFileSync(path.join(ROOT, 'trips.js'), 'utf8') + ';return CLAUDE_TRIPS')() : [];

// Cover scenes written by Claude: the single image that sells each destination.
const COVER = {
  spain: 'Golden-hour panorama over Barcelona with the spires of the Sagrada Familia rising above terracotta rooftops, the Mediterranean glowing in the distance',
  'south-india': 'The illuminated Mysore Palace at dusk with thousands of warm lights reflected in the forecourt, deep blue sky, South India',
  tokyo: 'Tokyo skyline at blue hour with Tokyo Tower lit in orange and Mount Fuji silhouetted on the horizon, city lights below',
  osaka: 'Kyoto in spring: a quiet stone lane in Higashiyama leading to the Yasaka Pagoda, cherry blossoms framing the view, soft morning light',
  seoul: 'Gyeongbokgung Palace in autumn with red and gold maple trees, the Bugaksan mountain behind and modern Seoul beyond',
  uk: 'London at golden hour seen from the South Bank: Big Ben and the Houses of Parliament with the River Thames and Westminster Bridge',
  italy: 'Rome at sunset from a high terrace: St Peter\'s Basilica dome over warm ochre rooftops, umbrella pines in the foreground',
  swiss: 'Lake Lucerne on a clear summer morning, the wooden Chapel Bridge with flower boxes, snow-capped Alps rising behind the old town',
  paris: 'Paris at golden hour: the Eiffel Tower over the Seine with a bridge and classic Haussmann buildings, elegant and romantic',
  dubai: 'Dubai skyline at twilight with the Burj Khalifa glowing above Downtown, the fountain lake reflecting the lights',
  taipei: 'Taipei 101 at blue hour seen from Elephant Mountain, the city lights spreading below, light mist on the hills',
  bali: 'Tegallalang rice terraces in Bali at sunrise, layered green steps with palm trees and soft mist, peaceful and lush'
};
const DEST_EN = {spain:'Spain', 'south-india':'South India (Karnataka)', tokyo:'Tokyo, Japan', osaka:'Osaka and Kyoto, Japan', seoul:'Seoul, South Korea', uk:'England, United Kingdom', italy:'Italy', swiss:'Switzerland', paris:'Paris, France', dubai:'Dubai and Abu Dhabi, UAE', taipei:'Taipei, Taiwan', bali:'Bali, Indonesia', finland:'Finnish Lapland', normandy:'Normandy, France', 'swiss-italy':'Switzerland and Northern Italy', stmoritz:'Engadin, Switzerland', puglia:'Puglia, Italy', tasmania:'Tasmania, Australia'};
// How each travel style should look, so pictures match the mood of the program.
const LOOK = {
  wellness: 'a calm, luxurious spa or onsen atmosphere, steam, soft light, serene and inviting, no people in focus',
  adventure: 'an exciting outdoor scene showing the activity in its landscape, sense of scale and motion',
  shopping: 'an elegant shopping street or mall interior with stylish shop fronts, lively but uncrowded',
  football: 'the stadium exterior and pitch atmosphere on a match day, team colors, grand architecture',
  newera: 'a modern, trendy, photogenic spot with contemporary design, cool lighting',
  culture: 'the landmark shown in full with its architecture and setting, classic postcard angle',
  food: 'a beautifully plated local specialty on a restaurant table, appetizing close-up with the venue softly behind',
  nature: 'a sweeping natural landscape, clear air, strong sense of place',
  luxury: 'an exclusive, refined experience with premium details, elegant and understated'
};
const EN = {"คลาสทำซูชิ": "sushi-making class with a master chef", "คลาสทำพาสต้า + ชิมไวน์": "fresh pasta-making class with Italian wine tasting", "คลาสทำอาหารบาหลี": "Balinese cooking class in an open-air kitchen", "คลาสทำเสี่ยวหลงเปา": "xiaolongbao soup dumpling making class", "คลาสโยคะ + สมาธิ": "yoga and meditation session in a garden pavilion", "จิ่วเฟิ่น + สือเฟิ่น ปล่อยโคม": "Jiufen old street with red lanterns and Shifen sky lanterns", "ชิมไซเดอร์และกาลวาดอส นอร์มังดี": "Normandy cider and Calvados tasting in an apple orchard farm", "ช้อปบูติกสมิเนียค": "Seminyak boutique shopping street", "ช้อปปิ้งกินซ่า": "Ginza luxury shopping district", "ช้อปปิ้งย่านซินอี้": "Xinyi shopping district with department stores", "ซาวน่าฟินแลนด์ + ลงน้ำแข็ง": "Finnish lakeside sauna and ice-hole swimming in snow", "ตลาดศิลปะอูบุด": "Ubud art market", "ทะเลสาบสุริยันจันทรา": "Sun Moon Lake", "ทะเลสาบโคโม + ล่องเรือ": "Lake Como boat cruise past lakeside villas", "น้ำพุเทรวี่ & บันไดสเปน": "Trevi Fountain", "ปราสาทโอซาก้า": "Osaka Castle", "ปั่นจักรยานริมแม่น้ำ": "riverside cycling path in Taipei", "ปีนภูเขาไฟบาตูร์ชมพระอาทิตย์ขึ้น": "sunrise from the summit of Mount Batur volcano", "พระราชวังหลวงมาดริด": "Royal Palace of Madrid", "พระราชวังเคียงบก + ใส่ฮันบก": "Gyeongbokgung Palace with visitors in hanbok", "พระราชวังเบงกาลูรู": "Bangalore Palace", "พระราชวังแวร์ซายส์": "Palace of Versailles and its gardens", "พระราชวังไมซอร์ (ชมไฟยามค่ำ)": "Mysore Palace illuminated at night", "พาราไกลดิ้งอินเทอร์ลาเคน": "tandem paragliding over Interlaken", "พิธีชงชา + ใส่กิโมโน": "Japanese tea ceremony in a tatami room", "พิธีชงชาเกียวโต": "Kyoto tea ceremony in a traditional tea house", "พิพิธภัณฑ์ปราโด": "Prado Museum", "พิพิธภัณฑ์พระราชวังแห่งชาติ": "National Palace Museum Taipei", "พิพิธภัณฑ์ลูฟวร์": "Louvre Museum and glass pyramid", "ภูเขาไฟฟูจิ + ทะเลสาบคาวากูจิโกะ": "Mount Fuji over Lake Kawaguchiko", "มหาวิหารดูโอโม่ + ดาดฟ้า": "Milan Cathedral rooftop terraces", "ยอชต์ส่วนตัวไปนูซาเปอนีดา": "private yacht at Nusa Penida", "ยอดเขาทิตลิส + กระเช้าหมุน": "Mount Titlis rotating cable car above glaciers", "ย่านซองซู คาเฟ่ดีไซน์": "Seongsu-dong design cafes", "ล่องเรือชมถ้ำทะเลโปลินญาโน": "boat tour of the sea caves of Polignano a Mare", "ล่องเรือทะเลสาบลูเซิร์น": "Lake Lucerne paddle steamer cruise", "ล่องเรือแม่น้ำเทมส์": "River Thames cruise past Tower Bridge", "ล่องเรือใบชายฝั่งบาร์เซโลนา": "sailing boat off the Barcelona coast", "ล่องแก่งโฮซุกาวะ": "Hozugawa river boat ride", "วัดคิโยมิสึ + นิเนนซากะ": "Kiyomizu-dera temple and Ninenzaka slope", "วัดตานะห์ล็อต ชมพระอาทิตย์ตก": "Tanah Lot temple at sunset", "วัดอาซากุสะ เซ็นโซจิ": "Senso-ji temple in Asakusa", "วัดอูลูวาตู + ระบำเกจัก": "Uluwatu temple cliffs with Kecak dance", "วาติกัน + โบสถ์ซิสทีน": "St Peter's Square at the Vatican", "ศาลเจ้าฟูชิมิ อินาริ": "Fushimi Inari shrine torii gate tunnel", "สกีรีสอร์ท (ฤดูหนาว)": "Korean ski resort slopes in winter", "สวนกวางนารา": "deer in Nara Park", "หมู่บ้านบุกชอนฮันอก": "Bukchon Hanok Village", "หอไอเฟล ชั้น 2": "view from the Eiffel Tower second floor", "ออนเซ็นอาริมะ": "Arima Onsen hot spring town", "ออนเซ็นฮาโกเนะ + ล่องเรือ": "Hakone onsen and pirate ship on Lake Ashi", "ออนเซ็นเป่ยโถว": "Beitou hot springs", "อากิฮาบาระ & ฮาราจูกุ": "Harajuku Takeshita Street and Akihabara", "อุทยานเย่หลิ่ว": "Yehliu Geopark rock formations", "เมียงดง & ฮงแด": "Myeongdong shopping street", "เมืองเก่าโตเลโด (มรดกโลก)": "Toledo old town skyline", "โดทงโบริ & ชินไซบาชิ": "Dotonbori canal with neon signs"};
const CITY = {spain:['Madrid','Barcelona'], 'south-india':['Bengaluru','Mysuru'], tokyo:['Tokyo'], osaka:['Osaka','Kyoto'], seoul:['Seoul'], uk:['London','Manchester'], italy:['Milan','Rome'], swiss:['Lucerne','Interlaken'], paris:['Paris'], dubai:['Dubai','Abu Dhabi'], taipei:['Taipei'], bali:['Bali']};
const enName = n => {if (EN[n]) return EN[n]; const m = n.match(/\(([^)]*[A-Za-z][^)]*)\)/); return m ? m[1].trim() : n};
const slug = s => s.normalize('NFKD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_]+/g, '-').slice(0, 48) || 'x';
const hash = s => {let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) | 0; return (h >>> 0).toString(36)};
const out = [], seen = new Set();
const add = (slot, folder, name, prompt, priority) => {if (seen.has(slot)) return; seen.add(slot); out.push({slot, file:`img/gen/${folder}/${slug(name)}-${hash(slot)}.jpg`, priority, prompt})};

function brief(destId, D, cityEn, coverScene){
  const ph = X.PHOTOS[destId] || {}, where = DEST_EN[destId] || D.destEn || D.n;
  if (!(ph.cover || []).length && coverScene) add(`${destId}|cover|0`, destId, 'cover', `Magazine cover photograph for a premium group tour to ${where}. ${coverScene}.`, 1);
  D.act.forEach(a => {
    if (((ph.act || {})[a[0]] || []).length) return;
    const city = cityEn[a[1]] ? cityEn[a[1]] + ', ' : '', look = LOOK[a[2]] || LOOK.culture, desc = a[6] ? ` Context: ${a[6]}` : '';
    add(`${destId}|act|${a[0]}|0`, destId, enName(a[0]), `Photograph of "${enName(a[0])}" in ${city}${where}. Show ${look}.${desc}`, a[7] ? 2 : 3);
  });
}
X.DESTS.forEach(D => brief(D.id, D, (D.citiesEn || CITY[D.id] || []).map(c => c[0] + c.slice(1).toLowerCase()), COVER[D.id]));
// Trips Claude designed (trips.js): every trip carries its own cover scene.
TRIPS.forEach(t => {const j = t.json; const D = {n:j.title, destEn:j.country, act:[...(j.attractions || []), ...(j.shopping || []).map(x => ({...x, style:'shopping'}))].map(x => [x.name, x.city, x.style, 0, 0, '', x.imageBrief || x.desc || '', x.highlight ? 1 : 0])};
  brief(j.id, D, (j.cities || []).map(c => `${c.nameEn || c.name}`), j.coverBrief || `${j.destEn} at its most beautiful`)});
out.sort((a, b) => a.priority - b.priority);
fs.writeFileSync(path.join(ROOT, 'img/gen/prompts.json'), JSON.stringify(out, null, 1));
console.log(out.length + ' prompts', out.filter(x => x.priority === 1).length + ' covers');
