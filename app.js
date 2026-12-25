/* Tour Program Studio – app.js  (Version 1.0) */
{
const APP_VER = '2.2';
const LS = {progs:'tps.programs.v1', draft:'tps.draft.v1', set:'tps.settings.v1', font:'tps.font'};
const store = {
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => Math.round(n || 0).toLocaleString('th-TH');
const pc = (a,b) => b ? (a / b * 100) : 0;
const pf = n => (Math.round(n * 10) / 10).toLocaleString('th-TH', {minimumFractionDigits:1, maximumFractionDigits:1}) + '%';
const r100 = n => Math.round(n / 100) * 100;
const num = v => (v === '' || v === null || v === undefined || isNaN(+v)) ? null : +v;
const hash = s => {let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h)};
const pad = n => String(n).padStart(2, '0');
const iso = dt => dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
const today = () => iso(new Date());
const parse = s => {const [y,m,d] = String(s).split('-').map(Number); return new Date(y, (m||1) - 1, d||1)};
const addDays = (s,n) => {const d = parse(s); d.setDate(d.getDate() + n); return iso(d)};
const diffDays = (a,b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
function ymd(s){const [y,m,d] = String(s).split('-').map(Number); return [y, m - 1, d]}
const TH_M = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const TH_D = ['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];
const thDate = s => {const d = parse(s); return `${TH_D[d.getDay()]} ${d.getDate()} ${TH_M[d.getMonth()]} ${d.getFullYear() + 543}`};
const thShort = s => {const d = parse(s); return `${d.getDate()} ${TH_M[d.getMonth()]} ${String(d.getFullYear() + 543).slice(2)}`};
const yymmdd = s => {const [y,m,d] = s.split('-'); return y.slice(2) + m + d};
const stars = t => t === 6 ? 'ลักชัวรี 5★+' : t + '★';
const STYLE_C = Object.fromEntries(STYLES.map(s => [s.k, s]));

/* บริการพิเศษ (ออปชั่นเสริม) · ราคาต่อท่านโดยประมาณ (บาท) ควรเช็กราคาจริงกับผู้ให้บริการ · u:'g' = ราคาต่อกรุ๊ป */
const EXTRAS = [
 {g:'สนามบินสุวรรณภูมิ · ขาออก', items:[
  {id:'ft_out', n:'Fast Track ขาออก (ช่องทางพิเศษตรวจคนเข้าเมือง)', p:1200, sp:'FAST TRACK'},
  {id:'meet_bkk', n:'Meet & Assist เคาน์เตอร์เช็กอินกรุ๊ปส่วนตัว + เจ้าหน้าที่ดูแล', p:900},
  {id:'porter_bkk', n:'บริการยกกระเป๋า (Porter) ที่สนามบิน', p:250},
  {id:'lounge_coral', n:'ห้องรับรอง The Coral Executive Lounge', p:1600, sp:'THE CORAL EXECUTIVE LOUNGE'},
  {id:'lounge_miracle', n:'ห้องรับรอง Miracle Lounge', p:1400, sp:'MIRACLE LOUNGE'},
  {id:'lounge_spa', n:'แพ็กเกจ Lounge + สปา/นวดก่อนขึ้นเครื่อง', p:2900, sp:'LOUNGE & SPA'},
  {id:'limo_out', n:'รถลีมูซีนรับจากบ้านไปสนามบิน', p:1800}]},
 {g:'สนามบินปลายทาง', items:[
  {id:'ft_dest', n:'Fast Track ขาเข้าที่สนามบินปลายทาง', p:2500},
  {id:'vip_dest', n:'VIP Meet & Greet ที่ประตูเครื่องบิน + ช่วยผ่านพิธีการ', p:4500},
  {id:'lounge_back', n:'ห้องรับรองสนามบินปลายทาง ก่อนบินกลับ', p:1900},
  {id:'taxrefund', n:'ผู้ช่วยทำ VAT Refund ที่สนามบิน', p:500}]},
 {g:'กลับถึงประเทศไทย', items:[
  {id:'ft_in', n:'Fast Track ขาเข้าสุวรรณภูมิ', p:1200},
  {id:'limo_in', n:'รถลีมูซีนส่งถึงบ้าน', p:1800}]},
 {g:'ระหว่างทริป', items:[
  {id:'esim', n:'eSIM / Pocket WiFi อินเทอร์เน็ตไม่จำกัด', p:700},
  {id:'whisper', n:'หูฟังไกด์ไร้สาย (Whisper) ทุกที่เที่ยว', p:350},
  {id:'porter_htl', n:'บริการยกกระเป๋าที่โรงแรมทุกแห่ง', p:450},
  {id:'welcome', n:'Welcome Kit ของขวัญต้อนรับ (กระเป๋า ผ้าพันคอ ยาสามัญ)', p:1500},
  {id:'ins_plus', n:'อัปเกรดประกันการเดินทางแบบพรีเมียม', p:1500},
  {id:'photo', n:'ช่างภาพ/วิดีโอประจำกรุ๊ป + อัลบั้มหลังทริป', p:90000, u:'g'},
  {id:'gala', n:'งานเลี้ยง Gala Dinner คืนพิเศษ', p:4500}]}
];
const EXTRA = Object.fromEntries(EXTRAS.flatMap(g => g.items.map(x => [x.id, {...x, g:g.g}])));
const DEFAULT_FIN = {targetMargin:15, tax:7, commission:0, cardFee:0, contingency:5, fxBuffer:3, tlRatio:25, tlAllowance:1500, tlFoc:false, tipsInclude:true, tipPerDay:400, otherPerPax:1500, ssMarkup:10, upMarkup:5, meetHours:3, depositPct:30, balanceDays:30};
const FIN_FIELDS = [
  ['targetMargin','กำไรเป้าหมาย (% ของราคาขาย)'],['tax','ภาษี VAT (% ของราคาขาย)'],['commission','ค่าคอมมิชชันเอเจนต์/เซลส์ (%)'],['cardFee','ค่าธรรมเนียมบัตรเครดิต (%)'],
  ['contingency','สำรองฉุกเฉิน (% ของต้นทุน)'],['fxBuffer','เผื่อค่าเงินผันผวน (% ของค่าใช้จ่ายต่างประเทศ)'],['tlRatio','ลูกค้ากี่คนต่อหัวหน้าทัวร์ 1 คน'],['tlAllowance','เบี้ยเลี้ยงหัวหน้าทัวร์ (บาท/วัน)'],
  ['tipPerDay','ทิปไกด์/คนขับ (บาท/คน/วัน)'],['otherPerPax','ของที่ระลึก ซิมการ์ด น้ำดื่ม ฯลฯ (บาท/คน)'],['ssMarkup','บวกกำไรค่านอนเดี่ยว (%)'],['upMarkup','บวกกำไรค่าอัปเกรดตั๋ว (%)'],
  ['meetHours','นัดพบก่อนเครื่องออก (ชั่วโมง)'],['depositPct','มัดจำตอนจอง (%)'],['balanceDays','ชำระส่วนที่เหลือก่อนเดินทาง (วัน)']
];
const SLOTS = {departN:[], departD:['dinner'], arrive:['am','lunch','pm','dinner'], full:['am','lunch','pm','ev','dinner'], flyback:['am','lunch'], flyhome:['am','lunch'], home:[]};
const SLOT_N = {am:'ช่วงเช้า', pm:'ช่วงบ่าย', ev:'ช่วงค่ำ (เสริม)', lunch:'อาหารกลางวัน', dinner:'อาหารค่ำ'};
const STEPS = ['ข้อมูลทริป','สไตล์ & งบ','เที่ยวบิน','โรงแรม','กำหนดการ & ร้านอาหาร','ต้นทุน & กำไร','ใบนำเสนอลูกค้า'];
const CAT_C = {extra:'#e8590c', air:'#4dabf7', hotel:'#0a5c8f', food:'#f08c00', ground:'#74c0fc', act:'#7048e8', staff:'#15aabf', visa:'#868e96', other:'#adb5bd', tax:'#495057', profit:'#2f9e44', loss:'#e03131'};

let settings = Object.assign({company:'', phone:'', line:'', email:'', fin:{...DEFAULT_FIN}}, store.get(LS.set, {}));
settings.fin = Object.assign({...DEFAULT_FIN}, settings.fin);

function newState(){
  const s = addDays(today(), 60);
  return {id:null, ver:0, name:'', origin:'BKK', destId:'spain', custom:{name:'', city2:'', region:'europe'},
    price:260000, pax:30, start:s, end:addDays(s, 7), styles:{...PRESETS_STYLE['สมดุล ครบทุกอย่าง']}, styleNote:'',
    extras:{ft_out:'inc', lounge_coral:'inc'}, alloc:{...PRESETS_ALLOC['มาตรฐาน']}, flight:null, ov:{eco:'', biz:'', first:'', dom:'', hotel:['','','']}, hotelSel:[null,null], tier:'auto', split:null,
    days:[], dayKey:'', nightHotel:[], nameAuto:true, nameSeed:0, fin:{...settings.fin}, notes:'', step:1, savedAt:null};
}
function regAIEarly(x){if (!x || !x.dest) return; const i = DESTS.findIndex(d => d.id === x.dest.id); if (i >= 0) DESTS[i] = x.dest; else DESTS.push(x.dest); GEO[x.dest.id] = x.geo; x.dest.airlines.forEach(([c]) => {if (!AIRLINES[c]) AIRLINES[c] = {n:c, q:7.5, pf:1, biz:3.5, first:0, web:'https://www.google.com/search?q=' + encodeURIComponent(c + ' airline')}})}
function fix(st){
  if (st && st.aiDest) regAIEarly(st.aiDest);
  const d = newState();
  for (const k in d) if (st[k] === undefined) st[k] = d[k];
  st.fin = Object.assign({...DEFAULT_FIN}, st.fin);
  st.ov = Object.assign({eco:'', biz:'', first:'', dom:'', hotel:['','','']}, st.ov); delete st.client;
  st.custom = Object.assign({name:'', city2:'', region:'europe', country:'', cities:[0,1]}, st.custom);
  return st;
}
Object.values(store.get('tps.aidests.v1', {})).forEach(x => {try{regAIEarly(x)}catch(e){}});
let S = fix(store.get(LS.draft, null) || newState());

/* ---------- ปลายทาง ---------- */
if (typeof MORE_AIR !== 'undefined') Object.entries(MORE_AIR).forEach(([c, n]) => {if (!AIRLINES[c]) AIRLINES[c] = {n, q:7.5, pf:1, biz:3.5, first:0, web:'https://www.google.com/search?q=' + encodeURIComponent(n)}});
const hav2 = (a, b) => {const r = Math.PI / 180, d1 = (b[0] - a[0]) * r, d2 = (b[1] - a[1]) * r, x = Math.sin(d1 / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(d2 / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x))};
function countryDest(st, K){
  const R = REGIONS[WREGIONS[K.reg].pr] || REGIONS.europe;
  const res = v => {if (typeof v === 'string' && v.includes(':')){const [k, n] = v.split(':'), Q = COUNTRY[k]; return Q && Q.cities[+n] ? {...Q.cities[+n], k} : null} const c = K.cities[+v]; return c ? {...c, k:K.k} : null};
  let CS = (st.custom.cities || []).map(res).filter(Boolean); if (!CS.length) CS = [{...K.cities[0], k:K.k}];
  const cities = CS.map(c => c.th), f = R.food, ks = [...new Set(CS.map(c => c.k))], KK = ks.map(k => COUNTRY[k]);
  const hotels = []; cities.forEach((c,i) => [3,4,5,6].forEach((t,j) => hotels.push([`โรงแรม ${stars(t)} ย่านใจกลาง${c}`, i, t, 'ใส่ชื่อจริงหลังเช็กราคา', R.hp[j], 7.6 + j * .5])));
  const rest = [['ร้านอาหารท้องถิ่นยอดนิยม',-1,'L','อาหารท้องถิ่น',r100(f*.6),'food',1],['ร้านอาหารในตลาดท้องถิ่น',-1,'L','สตรีทฟู้ด',r100(f*.4),'food,culture',1],['คาเฟ่/บรันช์ร้านดัง',-1,'L','คาเฟ่',r100(f*.7),'newera',1],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',r100(f*.8),'',1],['ร้านอาหารพื้นเมืองระดับกลาง',-1,'D','อาหารพื้นเมือง',f,'food,culture',2],['ร้านอาหารวิวสวย',-1,'D','อินเตอร์',r100(f*1.8),'nature',3],['Fine dining / มิชลิน',-1,'D','Fine dining',r100(f*6),'luxury,food',4]];
  const act = cities.flatMap((c,i) => [[`ชมเมือง${c} แลนด์มาร์กสำคัญ`, i, 'culture', 0, 3, ''], ...STYLES.map(s => [`${s.n} ที่${c}`, i, s.k, r100(f * 1.2), 2, 'ระบุรายละเอียดจริง'])]);
  const interBy = {}, geo = {c:CS.map(c => c.ll), ap:CS[0].ll, ap2:CS[CS.length - 1].ll, inter:'coach', theme:'culture', act:{}, h:{}, r:{}, interAt:{}};
  for (let i = 0; i + 1 < CS.length; i++){const km = hav2(CS[i].ll, CS[i + 1].ll), fly = km > 450 && CS[i].iata !== CS[i + 1].iata;
    interBy[i + '>' + (i + 1)] = fly ? {p:r100(Math.min(9000, 1500 + km * 2.2)), t:`บินภายในประเทศ ${CS[i].en} – ${CS[i + 1].en}`, mode:'flight', min:Math.round(km / 700 * 60) + 180} : {p:0, t:`เดินทางโดยรถโค้ชสู่${cities[i + 1]}`, mode:'coach', min:Math.round(km * 1.25 / 70 * 60) + 30};
    if (fly) geo.interAt[i + '>' + (i + 1)] = {from:CS[i].ll, at:CS[i + 1].ll}}
  const off = (ll, key, r) => {const h = hash(key); return [ll[0] + ((h % 1000) / 1000 - .5) * r, ll[1] + ((Math.floor(h / 1000) % 1000) / 1000 - .5) * r]};
  geo.ap = [CS[0].ll[0] + .08, CS[0].ll[1] + .1]; geo.ap2 = [CS[CS.length - 1].ll[0] - .08, CS[CS.length - 1].ll[1] + .1];
  act.forEach(a => {geo.act[a[0]] = off(CS[a[1]].ll, a[0], .06)}); hotels.forEach(h => {geo.h[h[0]] = off(CS[h[1]].ll, h[0], .02)});
  GEO.custom = geo;
  const sch = KK.filter(Q => SCHENGEN.has(Q.k)), other = KK.filter(Q => !SCHENGEN.has(Q.k));
  const visa = ks.length === 1 ? {p:K.visa.p, t:K.visa.t + ' (ตรวจสอบเงื่อนไขล่าสุด)'} : {p:(sch.length ? Math.max(...sch.map(Q => Q.visa.p)) : 0) + other.reduce((a, Q) => a + Q.visa.p, 0), t:[sch.length ? 'วีซ่าเชงเก้น 1 ใบ ครอบคลุม ' + sch.map(Q => Q.th).join(', ') : '', ...other.map(Q => Q.th + ': ' + Q.visa.t)].filter(Boolean).join(' · ') + ' (ตรวจสอบเงื่อนไขล่าสุด)'};
  return {id:'custom', n:ks.length > 1 ? `${KK.map(Q => Q.th).join(' + ')} · ${cities.join('–')}` : `${K.th} ${cities.join('–')}`, destEn:KK.map(Q => Q.en).join(' & '), destTh:KK.map(Q => Q.th).join('–'), flag:KK.map(Q => Q.flag).join(''), countries:ks, iata:CS[0].iata, cities, citiesEn:CS.map(c => c.en), cityIata:CS.map(c => c.iata), cur:K.cur, fx:K.fx, fx0:(typeof FX0 !== 'undefined' && FX0[K.k]) || K.fx, tz:K.tz, fh:K.fh, out:K.out, back:K.back, eco:K.eco, coach:R.coach, guide:R.guide,
    visa, ins:R.ins, inter:{p:0, t:''}, interBy, peak:[], season:K.season, airlines:K.air, hotels, rest, act, country:K.k};
}
function getDest(st){
  if (st.destId !== 'custom') return DESTS.find(d => d.id === st.destId) || DESTS[0];
  const K = typeof COUNTRY !== 'undefined' && COUNTRY[st.custom.country]; if (K) return countryDest(st, K);
  if (typeof GEO !== 'undefined') delete GEO.custom;
  const R = REGIONS[st.custom.region] || REGIONS.europe;
  const nm = st.custom.name.trim() || 'ปลายทางที่กำหนดเอง';
  const c2 = st.custom.city2.trim();
  const cities = c2 ? [nm, c2] : [nm];
  const hotels = [];
  cities.forEach((c,i) => [3,4,5,6].forEach((t,j) => hotels.push([`โรงแรม ${stars(t)} ย่านใจกลาง${c}`, i, t, 'ใส่ชื่อจริงหลังเช็กราคา', R.hp[j], 7.6 + j * .5])));
  const f = R.food;
  const rest = [['ร้านอาหารท้องถิ่นยอดนิยม',-1,'L','อาหารท้องถิ่น',r100(f*.6),'food',1],['ร้านอาหารในตลาดท้องถิ่น',-1,'L','สตรีทฟู้ด',r100(f*.4),'food,culture',1],['คาเฟ่/บรันช์ร้านดัง',-1,'L','คาเฟ่',r100(f*.7),'newera',1],['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป',-1,'LD','จีน/ไทย',r100(f*.8),'',1],['ร้านอาหารพื้นเมืองระดับกลาง',-1,'D','อาหารพื้นเมือง',f,'food,culture',2],['ร้านอาหารวิวสวย',-1,'D','อินเตอร์',r100(f*1.8),'nature',3],['Fine dining / มิชลิน',-1,'D','Fine dining',r100(f*6),'luxury,food',4]];
  const act = STYLES.flatMap(s => [[`${s.n} – ไฮไลต์ที่ 1`,-1,s.k,r100(f*1.5),2,'ระบุรายละเอียดจริง'],[`${s.n} – ไฮไลต์ที่ 2`,-1,s.k,r100(f),2,'ระบุรายละเอียดจริง']]);
  act.push(['ชมเมือง/แลนด์มาร์กสำคัญ',-1,'culture',0,3,'']);
  return {id:'custom', n:nm + (c2 ? '–' + c2 : ''), flag:'•', iata:'', cities, cityIata:['',''], cur:'', fx:0, tz:R.tz, fh:R.fh, out:R.out, back:R.back, eco:R.eco, coach:R.coach, guide:R.guide,
    visa:{p:R.visa, t:'ตรวจสอบเงื่อนไขวีซ่าของประเทศปลายทาง'}, ins:R.ins, inter:{p:c2 ? 1500 : 0, t:c2 ? `เดินทางสู่${c2}` : ''}, peak:[], season:'ข้อมูลประมาณการตามภูมิภาค – กรุณาใส่ราคาจริงในช่อง "ราคาจริงที่เช็กได้"', airlines:R.air, hotels, rest, act};
}
const origin = st => ORIGINS.find(o => o.id === st.origin) || ORIGINS[0];

/* ---------- วันเดินทาง ---------- */
function dayInfo(st, D){
  const minN = (D.out ? 2 : 1) + (D.back ? 2 : 1);
  let N = diffDays(st.start, st.end) + 1, warn = '';
  if (!(N > 0)) N = minN;
  if (N < minN){ warn = `ปลายทางนี้ต้องใช้อย่างน้อย ${minN} วัน (รวมวันบิน) ระบบคำนวณเป็น ${minN} วันให้ก่อน`; N = minN; }
  if (N > 30){ warn = 'จำกัดสูงสุด 30 วัน'; N = 30; }
  const types = Array(N).fill('full');
  if (D.out){ types[0] = 'departN'; types[1] = 'arrive'; } else types[0] = 'departD';
  if (D.back){ types[N-1] = 'home'; types[N-2] = 'flyback'; } else types[N-1] = 'flyhome';
  const nights = types.filter(t => t === 'departD' || t === 'arrive' || t === 'full').length;
  const seq = D.seq || D.cities.map((c,i) => i), S2 = seq.length;
  let split = st.split && st.split.length === S2 && st.split.reduce((a,b) => a + b, 0) === nights && st.split.every(x => x >= (nights >= S2 ? 1 : 0)) ? st.split : null;
  if (!split){
    const w = D.splitW || seq.map(() => 1), tw = w.reduce((a,b) => a + b, 0);
    if (nights >= S2){ const base = seq.map(() => 1), rem = nights - S2, raw = w.map(x => x / tw * rem);
      split = base.map((b,k) => b + Math.floor(raw[k])); let left = nights - split.reduce((a,b) => a + b, 0);
      raw.map((r,k) => [r - Math.floor(r), k]).sort((a,b) => b[0] - a[0]).forEach(([,k]) => {if (left > 0){split[k]++; left--}}); }
    else split = seq.map((c,k) => k < nights ? 1 : 0);
  }
  const nightCity = []; split.forEach((n,k) => {for (let j = 0; j < n; j++) nightCity.push(seq[k])});
  const cityNights = D.cities.map((c,i) => nightCity.filter(x => x === i).length);
  const dayCity = [], change = [], prevCity = []; let ni = 0, last = seq[0];
  types.forEach((t,i) => {
    prevCity[i] = last;
    if (t === 'departD' || t === 'arrive' || t === 'full'){ const c = nightCity[ni++] ?? last; change[i] = (t === 'full' && c !== last); dayCity[i] = c; last = c; }
    else { dayCity[i] = (t === 'departN' || t === 'home') ? null : last; change[i] = false; }
  });
  return {N, nights, types, minN, warn, split, seq, nightCity, cityNights, dayCity, change, prevCity, flightNights:(D.out ? 1 : 0) + (D.back ? 1 : 0)};
}

/* ---------- งบประมาณ & สไตล์ ---------- */
function budgets(st){
  const f = st.fin;
  const avail = st.price * (1 - (f.targetMargin + f.tax + f.commission + f.cardFee) / 100);
  const tot = ALLOCS.reduce((a,x) => a + (+st.alloc[x.k] || 0), 0) || 1;
  const b = {avail}; ALLOCS.forEach(x => b[x.k] = avail * (+st.alloc[x.k] || 0) / tot);
  return b;
}
function shares(obj, list){const t = list.reduce((a,s) => a + (+obj[s.k] || 0), 0) || 1; const o = {}; list.forEach(s => o[s.k] = (+obj[s.k] || 0) / t); return o}

/* ---------- เที่ยวบิน ---------- */
function addTime(hm, hours){
  const [h,m] = hm.split(':').map(Number); let t = h * 60 + m + Math.round(hours * 60), d = 0;
  while (t >= 1440){t -= 1440; d++} while (t < 0){t += 1440; d--}
  return {t: pad(Math.floor(t / 60)) + ':' + pad(t % 60), d};
}
function seasonF(st, D){const m = +st.start.split('-')[1]; let f = 1; if (D.peak.includes(m)) f += .18; if ([4,10,12].includes(m)) f += .07; return f}
function flightOpts(st, D){
  const sf = seasonF(st, D);
  return D.airlines.map(([code, via, fo, fb, ao, ab, no, nb]) => {
    const A = AIRLINES[code], direct = via === 'D', h = hash(code + D.id);
    const eco = r100(D.eco * A.pf * sf * (direct ? 1.04 : .97));
    const dur = D.fh + (direct ? 0 : 3 + (h % 30) / 10);
    let depOut = D.out ? ['23:45','00:30','01:15','23:20','00:50'][h % 5] : ['07:30','09:15','10:40','08:20','11:55'][h % 5];
    let depBack = D.back ? ['13:30','21:15','22:30','11:40','19:50'][h % 5] : ['10:30','14:20','16:45','12:15','18:00'][h % 5];
    if (fo) depOut = fo; if (fb) depBack = fb;
    const arrOut = ao ? {t:ao, d:ao < depOut ? 1 : 0} : addTime(depOut, dur + D.tz), arrBack = ab ? {t:ab, d:ab < depBack ? 1 : 0} : addTime(depBack, dur - D.tz);
    return {code, via, direct, A, eco, biz:A.biz ? r100(eco * A.biz) : 0, first:A.first ? r100(eco * A.first) : 0, dur, depOut, depBack, arrOut, arrBack, noOut:no || '', noBack:nb || ''};
  });
}
function rankFlights(st, D, B){
  const all = flightOpts(st, D), target = B.transport * .85, lux = shares(st.styles, STYLES).luxury;
  all.forEach(o => o.score = -Math.abs(Math.log(o.eco / Math.max(target, 1000))) * 2 + o.A.q / 10 * (2 + lux * 6) + (o.direct ? .8 : 0) - o.dur / 20);
  const s = [...all].sort((a,b) => b.score - a.score);
  return {all, rec:s.slice(0,3), rest:s.slice(3).sort((a,b) => a.eco - b.eco)};
}
function rankHotels(st, D, B, di, c){
  const nights = di.cityNights[c] || 0;
  const target = nights ? B.hotel * 2 / Math.max(di.nights, 1) : 1;
  const lux = shares(st.styles, STYLES).luxury, well = shares(st.styles, STYLES).wellness;
  let all = D.hotels.filter(h => h[1] === c);
  let pool = st.tier === 'auto' ? all : all.filter(h => h[2] === +st.tier);
  if (!pool.length) pool = all;
  pool = pool.map(h => ({h, s:-Math.abs(Math.log(h[4] / Math.max(target, 500))) * 3 + h[5] / 10 * 2 + (h[2] >= 5 ? lux * 1.5 + well : 0)})).sort((a,b) => b.s - a.s).map(x => x.h);
  return {all, rec:pool.slice(0,3), rest:all.filter(h => !pool.slice(0,3).includes(h)).sort((a,b) => a[4] - b[4]), nights, target};
}

/* ---------- กิจกรรม & ร้านอาหาร ---------- */
function slotsFor(type, fl){
  const s = SLOTS[type];
  if (type === 'flyhome' || type === 'flyback'){
    const h = +fl.depBack.split(':')[0];
    if (h < 5) return ['am','lunch','pm','dinner'];
    return s.filter(x => (x === 'am' && h >= 15) || (x === 'lunch' && h >= 17));
  }
  if (type === 'arrive'){
    const h = +fl.arrOut.t.split(':')[0] + +fl.arrOut.t.split(':')[1] / 60;
    return s.filter(x => !((x === 'am' && h > 8.5) || (x === 'lunch' && h > 11.5) || (x === 'pm' && h > 15.5)));
  }
  return s;
}
/* ---------- พิกัด ระยะทาง เวลาเดินทาง ---------- */
const G = id => (typeof GEO !== 'undefined' && GEO[id]) || null;
function hav(a, b){const t = x => x * Math.PI / 180, dl = t(b[0] - a[0]), dn = t(b[1] - a[1]); const h = Math.sin(dl / 2) ** 2 + Math.cos(t(a[0])) * Math.cos(t(b[0])) * Math.sin(dn / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h))}
function where(D, kind, item, city){const g = G(D.id); if (!g || !item) return null; return (g[kind] && g[kind][item[0]]) || g.c[city ?? 0] || g.c[0]}
function road(a, b){
  if (!a || !b) return {km:8, min:25, est:true};
  const d = hav(a, b), km = d * (d > 50 ? 1.2 : 1.3);
  const min = km < .4 ? 0 : km <= 5 ? km / 18 * 60 + 4 : km <= 30 ? km / 38 * 60 + 6 : km <= 80 ? km / 55 * 60 + 8 : km / 75 * 60 + 12;
  return {km, min:Math.max(km < .4 ? 0 : 5, Math.round(min / 5) * 5)};
}
const dur = m => {m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} ชม.${r ? ' ' + r + ' นาที' : ''}` : `${r} นาที`};
const toMin = hm => {const [h,m] = String(hm).split(':').map(Number); return h * 60 + (m || 0)};
const HM = m => {m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60)};
function nightPos(C, k){return k == null ? null : where(C.D, 'h', C.nightHotels[k], C.di.nightCity[k])}
function dayBase(C, i){const n = C.nightOf[i] ?? C.prevNight[i]; return nightPos(C, n) || (G(C.D.id) ? G(C.D.id).c[C.di.dayCity[i] ?? 0] : null)}

const cityOk = (x, C, i) => x === -1 || x === (C.di.dayCity[i] ?? 0) || (C.di.change[i] && x === C.di.prevCity[i]);
function interFor(D, a, b){const g = G(D.id) || {}, k = a + '>' + b; return legOverride(D, a, b, Object.assign({p:D.inter.p, t:D.inter.t, mode:g.inter || 'coach', min:g.interMin || 180}, (D.interBy || {})[k] || {}, (g.interAt || {})[k] || {}))}
/* เลือกการเดินทางระหว่างเมืองเอง (ต่อวันย้ายเมือง) */
const LEG_MODES = [['auto','อัตโนมัติ (แนะนำ)'],['coach','รถโค้ช / รถบัส'],['van','รถตู้'],['train','รถไฟ'],['flight','เครื่องบินภายในประเทศ'],['boat','เรือ / เฟอร์รี่']];
const legKey = (D, a, b) => D.id + '|' + a + '>' + b;
function legOverride(D, a, b, base){
  const m = ((typeof S !== 'undefined' && S.legMode) || {})[legKey(D, a, b)]; if (!m || m === 'auto') return base;
  const g = G(D.id) || {}, A = (g.c || [])[a], B = (g.c || [])[b], km = A && B ? hav2(A, B) : 300, ce = n => (D.citiesEn || [])[n] || D.cities[n];
  if (m === 'coach' || m === 'van') return {p:0, t:`เดินทางโดย${m === 'van' ? 'รถตู้' : 'รถโค้ช'}สู่${D.cities[b]} (~${Math.round(km * 1.25)} กม.)`, mode:'coach', min:Math.round(km * 1.25 / 70 * 60) + 30};
  if (m === 'flight') return {p:r100(Math.min(9000, 1500 + km * 2.2)), t:`บินภายในประเทศ ${ce(a)} – ${ce(b)}`, mode:'flight', min:Math.round(km / 700 * 60) + 180, from:A ? [A[0] + .08, A[1] + .1] : undefined, at:B ? [B[0] - .08, B[1] + .1] : undefined};
  if (m === 'train') return {p:r100(Math.max(800, km * 4)), t:`นั่งรถไฟ ${ce(a)} – ${ce(b)}`, mode:'train', min:Math.round(km / 110 * 60) + 60, from:A, at:B};
  return {p:r100(Math.max(600, km * 6)), t:`ล่องเรือ/เฟอร์รี่สู่${D.cities[b]}`, mode:'boat', min:Math.round(km / 30 * 60) + 60, from:A, at:B};
}
/* รถประจำวัน */
const DAY_VEH = [['auto','อัตโนมัติ (ตามจำนวนคน)'],['van','รถตู้ VIP (9 ที่นั่ง/คัน)'],['minibus','รถมินิบัส (20 ที่นั่ง/คัน)'],['bus','รถโค้ช/รถบัส (45 ที่นั่ง/คัน)']];
const VEH_CAP = {van:9, minibus:20, bus:45}, VEH_RATE = {van:.45, minibus:.65, bus:1}, VEH_N = {van:'รถตู้', minibus:'รถมินิบัส', bus:'รถโค้ช'};
const autoVeh = heads => heads <= 10 ? 'van' : heads <= 20 ? 'minibus' : 'bus';
const dayVeh = (st, i, heads) => {const v = (st.dayVeh || {})[i]; return v && v !== 'auto' ? v : autoVeh(heads)};
function rankActs(C, i, slot){
  const {st, D, di} = C, sh = shares(st.styles, STYLES), city = di.dayCity[i] ?? 0, base = dayBase(C, i);
  const used = new Set(); C.plan.forEach((d,j) => ['am','pm','ev'].forEach(k => {if (!(j === i && k === slot) && d[k] >= 0) used.add(d[k])}));
  const t = C.B.activity / Math.max(C.actSlots, 1);
  const list = D.act.map((a, idx) => ({a, idx})).filter(x => cityOk(x.a[1], C, i)).map(x => {
    const km = base ? road(base, where(D, 'act', x.a, city)).km : 0;
    return {...x, km, s:(sh[x.a[2]] || 0) * 6 + (used.has(x.idx) ? -4 : 0) - Math.abs(Math.log((x.a[3] + 300) / (t + 300))) * .6 - (slot !== 'am' && x.a[4] >= 6 ? 3 : 0)
      - Math.min(km / (x.a[4] >= 6 ? 90 : 15), 4) + (slot === 'ev' && /ชมเกม|ช้อป|Mall|Market|ตลาด|คาเฟ่|Club|ดินเนอร์|cruise|แสงเหนือ/i.test(x.a[0]) ? 1 : 0)}})
    .sort((a,b) => b.s - a.s);
  return {rec:list.slice(0,3), rest:list.slice(3), used};
}
function mealRef(C, i, meal){
  const p = C.plan[i] || {}, city = C.di.dayCity[i] ?? 0, ks = meal === 'lunch' ? ['am'] : ['ev','pm','am'];
  for (const k of ks){const a = C.D.act[p[k]]; if (a) return where(C.D, 'act', a, city)}
  return dayBase(C, i);
}
function rankRest(C, i, meal){
  const {st, D, di} = C, sh = shares(st.styles, STYLES), city = di.dayCity[i] ?? 0, L = meal === 'lunch' ? 'L' : 'D', ref = mealRef(C, i, meal);
  const used = new Set(); C.plan.forEach((d,j) => ['lunch','dinner'].forEach(k => {if (!(j === i && k === meal) && d[k] >= 0) used.add(d[k])}));
  const t = C.mealB[meal];
  let okCity = x => cityOk(x, C, i);
  if (di.change[i]){ const X = interFor(D, di.prevCity[i], city), pv = di.prevCity[i];
    if (meal === 'dinner') okCity = x => x === -1 || x === city;
    else if (X.mode !== 'coach') okCity = x => x === -1 || x === (X.when === 'pm' ? pv : city); }
  const list = D.rest.map((r, idx) => ({r, idx})).filter(x => okCity(x.r[1]) && x.r[2].includes(L)).map(x => {
    const km = ref && x.r[1] !== -1 ? road(ref, where(D, 'r', x.r, city)).km : 0;
    return {...x, km, s:-Math.abs(Math.log(x.r[4] / Math.max(t, 150))) * 2.2 + x.r[5].split(',').reduce((a,k) => a + (sh[k] || 0), 0) * 3 - Math.min(km / 12, 15)
      + (used.has(x.idx) ? (x.r[1] === -1 ? -1.5 : -7) : 0) + (C.plan[i] && C.plan[i][meal === 'lunch' ? 'dinner' : 'lunch'] === x.idx ? -8 : 0)}})
    .sort((a,b) => b.s - a.s);
  return {rec:list.slice(0,3), rest:list.slice(3)};
}
function autoPlan(C){
  const {st, D, di} = C, sh = shares(st.styles, STYLES);
  C.plan = di.types.map(() => ({am:-1, pm:-1, ev:-1, lunch:-1, dinner:-1}));
  const slots = []; di.types.forEach((t,i) => slotsFor(t, C.flight).forEach(s => {if (s === 'am' || s === 'pm') slots.push([i, s])}));
  const n = slots.length, raw = STYLES.map(s => ({k:s.k, v:sh[s.k] * n}));
  raw.forEach(r => r.f = Math.floor(r.v)); let left = n - raw.reduce((a,r) => a + r.f, 0);
  [...raw].sort((a,b) => (b.v - b.f) - (a.v - a.f)).forEach(r => {if (left > 0 && r.v > 0){r.f++; left--}});
  const quota = Object.fromEntries(raw.map(r => [r.k, r.f])), used = new Set();
  for (const [i, s] of slots){
    const p = C.plan[i]; if (s === 'pm' && p.pm === -2) continue;
    const city = di.dayCity[i] ?? 0, canLong = s === 'am' && di.types[i] === 'full' && !di.change[i], base = dayBase(C, i);
    const cand = D.act.map((a, idx) => ({a, idx, km:base ? road(base, where(D, 'act', a, city)).km : 0})).filter(x => cityOk(x.a[1], C, i) && !used.has(x.idx) && (canLong || x.a[4] < 6) && (x.a[4] >= 6 || x.km < 90));
    if (!cand.length) continue;
    const order = Object.keys(quota).filter(k => quota[k] > 0).sort((a,b) => quota[b] - quota[a]);
    let pick = null;
    for (const k of order){ const c = cand.filter(x => x.a[2] === k).sort((a,b) => (a.km + a.a[3] / 400) - (b.km + b.a[3] / 400)); if (c.length){ pick = c[0]; quota[k]--; break; } }
    if (!pick) pick = cand.sort((a,b) => ((sh[b.a[2]] || 0) - b.km / 50) - ((sh[a.a[2]] || 0) - a.km / 50))[0];
    p[s] = pick.idx; used.add(pick.idx);
    if (pick.a[4] >= 6 && s === 'am') p.pm = -2;
  }
  /* เรียงลำดับเช้า/บ่าย ให้เส้นทางสั้นที่สุด */
  C.plan.forEach((p,i) => {
    const A = D.act[p.am], P = D.act[p.pm], base = dayBase(C, i), city = di.dayCity[i] ?? 0;
    if (!A || !P || A[4] >= 6 || P[4] >= 6 || !base) return;
    const a = where(D, 'act', A, city), b = where(D, 'act', P, city);
    if (road(base, b).km + road(b, a).km + road(a, base).km + 0.5 < road(base, a).km + road(a, b).km + road(b, base).km){ const x = p.am; p.am = p.pm; p.pm = x; }
  });
  di.types.forEach((t,i) => {
    if (!slotsFor(t, C.flight).includes('ev')) return;
    const r = rankActs(C, i, 'ev').rec.find(x => !used.has(x.idx) && x.a[4] <= 4 && x.km < 40 && (x.a[2] === 'football' && /ชมเกม/.test(x.a[0]) ? sh.football > .12 : /แสงเหนือ/.test(x.a[0]) ? true : (sh.shopping + sh.newera + sh.food) > .45 && i % 2 === 0));
    if (r){ C.plan[i].ev = r.idx; used.add(r.idx); }
  });
  di.types.forEach((t,i) => slotsFor(t, C.flight).forEach(s => {if (s === 'lunch' || s === 'dinner'){ const r = rankRest(C, i, s).rec[0]; if (r) C.plan[i][s] = r.idx; }}));
  st.days = C.plan; st.dayKey = C.key;
}

/* ---------- ประกอบข้อมูลทั้งหมด ---------- */
function build(st){
  const D = getDest(st), di = dayInfo(st, D), B = budgets(st);
  const FR = rankFlights(st, D, B);
  const flight = FR.all.find(o => o.code === st.flight) || FR.rec[0];
  const HR = D.cities.map((c,i) => rankHotels(st, D, B, di, i));
  const hotels = HR.map((h,i) => D.hotels.find(x => x[0] === st.hotelSel[i] && x[1] === i) || h.rec[0]);
  const hotelPrice = hotels.map((h,i) => h ? (num(st.ov.hotel[i]) ?? h[4]) : 0);
  const C = {st, D, di, B, FR, flight, HR, hotels, hotelPrice};
  C.key = [D.id, D.n, di.N, di.types.join(), di.dayCity.join()].join('|');
  if (st.dayKey !== C.key) st.nightHotel = [];
  if (!Array.isArray(st.nightHotel)) st.nightHotel = [];
  C.nightHotels = di.nightCity.map((c,k) => D.hotels.find(x => x[0] === st.nightHotel[k] && x[1] === c) || hotels[c]);
  C.nightPrice = C.nightHotels.map((h,k) => !h ? 0 : h === hotels[di.nightCity[k]] ? hotelPrice[di.nightCity[k]] : h[4]);
  C.nightOf = []; C.prevNight = []; let nn = -1;
  di.types.forEach((t,i) => {C.prevNight[i] = nn >= 0 ? nn : null; if (t === 'departD' || t === 'arrive' || t === 'full'){nn++; C.nightOf[i] = nn} else C.nightOf[i] = null});
  let nLu = 0, nDi = 0; C.actSlots = 0;
  di.types.forEach(t => slotsFor(t, flight).forEach(s => {if (s === 'lunch') nLu++; else if (s === 'dinner') nDi++; else if (s !== 'ev') C.actSlots++}));
  C.mealCount = nLu + nDi;
  const unit = B.food / Math.max(nLu + nDi * 1.5, 1);
  C.mealB = {lunch:unit, dinner:unit * 1.5};
  C.plan = st.days;
  if (st.dayKey !== C.key || !Array.isArray(st.days) || st.days.length !== di.N) autoPlan(C);
  C.plan = st.days;
  C.cost = calc(st, C);
  return C;
}

/* ---------- คำนวณต้นทุน ---------- */
function calc(st, C, o = {}){
  const f = st.fin, {D, di, flight:fl} = C, pax = Math.max(1, o.pax ?? (+st.pax || 1));
  const fxr = D.fx0 && D.fx ? D.fx / D.fx0 : 1, fx = (o.fx || 1) * fxr, airM = o.air || 1, org = origin(st);
  const eco = (num(st.ov.eco) ?? fl.eco) * airM;
  const biz = (num(st.ov.biz) ?? fl.biz) * airM, first = (num(st.ov.first) ?? fl.first) * airM;
  const dom = num(st.ov.dom) ?? org.add;
  const lines = [];
  const L = (cat, n, d, v) => {lines.push({cat, n, d, v}); return v};
  L('air', `ตั๋วเครื่องบินไป–กลับ ชั้นประหยัด (${fl.A.n})`, fl.direct ? 'บินตรง' : `ต่อเครื่องที่ ${fl.via}`, eco);
  if (dom) L('air', 'เที่ยวบินในประเทศเชื่อมต่อ', org.n, dom);
  const air = eco + dom;
  let roomSum = 0; const hg = {};
  C.nightHotels.forEach((h,k) => {if (!h) return; const rp = C.nightPrice[k] * fx; roomSum += rp; const g = hg[h[0]] || (hg[h[0]] = {n:0, rp:0}); g.n++; g.rp += rp});
  Object.entries(hg).forEach(([n,g]) => L('hotel', `ห้องพัก ${n}`, `${g.n} คืน × ${fmt(g.rp / g.n)} ÷ 2 คน (พักคู่)`, g.rp / 2));
  const hotel = roomSum / 2;
  let food = 0, nL = 0, nD = 0, act = 0;
  const actList = [];
  di.types.forEach((t,i) => {
    const p = C.plan[i] || {};
    slotsFor(t, fl).forEach(s => {
      if (s === 'lunch' || s === 'dinner'){ const r = D.rest[p[s]]; if (r){ food += r[4] * fx; s === 'lunch' ? nL++ : nD++; } }
      else { const a = D.act[p[s]]; if (a && a[3]){ act += a[3] * fx; actList.push(a); } }
    });
  });
  L('food', `อาหารกลางวัน ${nL} มื้อ + อาหารค่ำ ${nD} มื้อ`, 'อาหารเช้ารวมในค่าห้องพัก', food);
  actList.forEach(a => L('act', a[0], a[5] || STYLE_C[a[2]].n, a[3] * fx));
  const tl = Math.max(1, Math.ceil(pax / Math.max(f.tlRatio, 1)));
  const heads = pax + tl, buses = Math.ceil(heads / 45);
  const sizeF = heads <= 10 ? .45 : heads <= 20 ? .65 : heads <= 35 ? .85 : 1;
  const landIdx = di.types.map((t, i) => ['departN','home'].includes(t) ? -1 : i).filter(i => i >= 0), landDays = landIdx.length;
  const vcount = {}; let vehTot = 0;
  landIdx.forEach(i => {const v = dayVeh(st, i, heads), n = Math.ceil(heads / VEH_CAP[v]), auto = !((st.dayVeh || {})[i] && st.dayVeh[i] !== 'auto');
    vehTot += (auto && v !== 'van' && heads <= 45 ? D.coach * sizeF : D.coach * VEH_RATE[v] * n) * fx; vcount[v] = (vcount[v] || 0) + 1});
  const vehDay = vehTot / Math.max(landDays, 1);
  const vmain = Object.keys(vcount).sort((a, b) => vcount[b] - vcount[a])[0] || 'bus', vn = Math.ceil(heads / VEH_CAP[vmain]);
  const veh = VEH_N[vmain] + (vn > 1 ? ` ${vn} คัน` : '') + (Object.keys(vcount).length > 1 ? ' (บางวันใช้' + Object.keys(vcount).filter(k => k !== vmain).map(k => VEH_N[k]).join('/') + ')' : '');
  const ground = L('ground', `${veh}พร้อมคนขับ ${landDays} วัน`, `เฉลี่ย ${fmt(vehDay)} บาท/วัน ÷ ${pax} คน`, vehTot / pax);
  let inter = 0; di.change.forEach((ch,i) => {if (!ch) return; const X = interFor(D, di.prevCity[i], di.dayCity[i]); if (X.p){inter += X.p * fx; L('ground', X.t, 'ต่อคน', X.p * fx)}});
  const guideTot = D.guide * landDays * fx;
  L('staff', `ไกด์ท้องถิ่น ${landDays} วัน`, `${fmt(D.guide * fx)} บาท/วัน ÷ ${pax} คน`, guideTot / pax);
  const tlEach = (f.tlFoc ? 0 : air) + roomSum + food + act + D.visa.p + D.ins + f.tlAllowance * di.N + inter;
  L('staff', `หัวหน้าทัวร์จากไทย ${tl} คน (ตั๋ว ห้องเดี่ยว อาหาร เบี้ยเลี้ยง)`, `${fmt(tlEach)} บาท/คน × ${tl} ÷ ${pax}`, tlEach * tl / pax);
  const staff = guideTot / pax + tlEach * tl / pax;
  L('visa', 'ค่าวีซ่า/ค่าธรรมเนียมเข้าประเทศ', D.visa.t, D.visa.p);
  L('visa', 'ประกันการเดินทาง', 'คุ้มครองตลอดทริป', D.ins);
  const visa = D.visa.p + D.ins;
  const tips = f.tipsInclude ? L('other', 'ทิปไกด์และคนขับ', `${fmt(f.tipPerDay)} บาท × ${landDays} วัน`, f.tipPerDay * landDays) : 0;
  L('other', 'ของที่ระลึก ซิมการ์ด น้ำดื่ม ป้ายกระเป๋า', 'ต่อคน', f.otherPerPax);
  let extra = 0; Object.entries(st.extras || {}).forEach(([id, m]) => {const x = EXTRA[id]; if (!x || m !== 'inc') return; extra += L('extra', x.n, x.u === 'g' ? `${fmt(x.p)} บาท/กรุ๊ป ÷ ${pax}` : 'บริการพิเศษ ต่อคน', x.u === 'g' ? x.p / pax : x.p)});
  const foreign = hotel + food + act + ground + inter + guideTot / pax;
  const fxb = L('other', 'เผื่อค่าเงินผันผวน', `${f.fxBuffer}% ของค่าใช้จ่ายต่างประเทศ`, foreign * f.fxBuffer / 100);
  const sub = air + hotel + food + act + ground + inter + staff + visa + tips + f.otherPerPax + extra + fxb;
  const cont = L('other', 'สำรองฉุกเฉิน', `${f.contingency}% ของต้นทุน`, sub * f.contingency / 100);
  const cost = sub + cont, price = +st.price || 0;
  const tax = L('tax', 'ภาษี VAT', `${f.tax}% ของราคาขาย`, price * f.tax / 100);
  const comm = (f.commission || f.cardFee) ? L('tax', 'ค่าคอมมิชชัน/ค่าธรรมเนียมบัตร', `${f.commission + f.cardFee}% ของราคาขาย`, price * (f.commission + f.cardFee) / 100) : 0;
  const profit = price - cost - tax - comm;
  const cats = [
    {k:'hotel', n:'ห้องพัก / โรงแรม', v:hotel}, {k:'food', n:'อาหาร', v:food}, {k:'air', n:'ตั๋วเครื่องบิน', v:air},
    {k:'ground', n:'รถ / เดินทางภาคพื้น', v:ground + inter}, {k:'act', n:'กิจกรรม / ค่าเข้าชม', v:act}, {k:'extra', n:'บริการพิเศษ', v:extra}, {k:'staff', n:'ไกด์ + หัวหน้าทัวร์', v:staff},
    {k:'visa', n:'วีซ่า + ประกัน', v:visa}, {k:'other', n:'อื่นๆ (ทิป ของที่ระลึก เผื่อค่าเงิน สำรอง)', v:tips + f.otherPerPax + fxb + cont},
    {k:'tax', n:'ภาษี + ค่าคอมฯ', v:tax + comm}, {k:profit >= 0 ? 'profit' : 'loss', n:profit >= 0 ? 'กำไร' : 'ขาดทุน', v:profit}
  ];
  const rate = (f.tax + f.commission + f.cardFee) / 100;
  const ssCost = roomSum / 2, ss = ssCost * (1 + f.ssMarkup / 100);
  const bizUp = biz ? (biz - eco) * (1 + f.upMarkup / 100) : null, firstUp = first ? (first - eco) * (1 + f.upMarkup / 100) : null;
  return {pax, tl, eco, biz, first, dom, air, hotel, food, act, ground:ground + inter, staff, visa, tips, fxb, cont, cost, price, tax, comm, profit, cats, lines,
    roomSum, ss, ssCost, bizUp, firstUp, landDays, veh, nL, nD,
    be:cost / (1 - rate), tgt:cost / (1 - rate - f.targetMargin / 100), margin:pc(profit, price)};
}
function minPax(st, C){for (let n = 1; n <= 200; n++) if (calc(st, C, {pax:n}).profit >= 0) return n; return null}
function status(c, f){return c.profit < 0 ? ['bad','ขาดทุน! ต้องปรับราคา'] : c.margin < f.targetMargin ? ['warn','กำไรต่ำกว่าเป้า'] : ['ok','กำไรตามเป้า']}

/* ---------- ลิงก์ตรวจราคาจริง ---------- */
function flightLinks(st, C, o){
  const org = origin(st).id, to = C.D.iata || C.D.cities[0], code = (C.D.cityIata[0] || C.D.iata || '').toLowerCase();
  const q = encodeURIComponent(`Flights from ${org} to ${to} on ${st.start} through ${st.end} ${o.A.n}`);
  const L = [[`https://www.google.com/travel/flights?q=${q}`, 'Google Flights']];
  if (code) L.push([`https://www.skyscanner.co.th/transport/flights/${org.toLowerCase()}/${code}/${yymmdd(st.start)}/${yymmdd(st.end)}/?adultsv2=1&cabinclass=economy`, 'Skyscanner']);
  L.push([o.A.web, 'เว็บสายการบิน']);
  return L.map(([u,n]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n} ↗</a>`).join('');
}
function hotelLinks(st, C, h, ci, n){
  const city = C.D.cities[h[1]], co = addDays(ci, n || 1), q = encodeURIComponent(h[0] + ' ' + (C.D.id === 'custom' ? city : ''));
  return [[`https://www.booking.com/searchresults.html?ss=${q}&checkin=${ci}&checkout=${co}&group_adults=2&no_rooms=1`, 'Booking.com'],
    [`https://www.agoda.com/search?textToSearch=${q}&checkIn=${ci}&los=${n || 1}&rooms=1&adults=2`, 'Agoda'],
    [`https://www.google.com/travel/search?q=${q}`, 'Google Hotels']].map(([u,t]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`).join('');
}
function checkIn(C, c){
  const {di, st} = C; let ni = 0;
  for (let i = 0; i < di.N; i++){ const t = di.types[i]; if (t === 'departD' || t === 'arrive' || t === 'full'){ if (di.nightCity[ni] === c) return addDays(st.start, i); ni++; } }
  return st.start;
}

/* ---------- UI พื้นฐาน ---------- */
function toast(m){const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 2600)}
function modal(html){$('#mbox').innerHTML = html; $('#modal').classList.add('on'); $('#mbox').querySelector('button,input')?.focus()}
function closeModal(){$('#modal').classList.remove('on')}
function ask(msg, yes, label = 'ยืนยัน'){
  modal(`<h2>${esc(msg)}</h2><div class="row" style="margin-top:16px"><button class="btn c" id="askY">${label}</button><button class="btn" data-a="close">ยกเลิก</button></div>`);
  $('#askY').onclick = () => {closeModal(); yes()};
}
let C;
function saveDraft(){store.set(LS.draft, S)}
function render(keepScroll){
  C = build(S);
  const an = autoName(S, C); C.tag = an.tag; if (S.nameAuto !== false){S.name = an.name; S.nameTh = an.nameTh}
  saveDraft();
  $('#progLabel').textContent = ([S.nameTh, S.name].filter(Boolean).join(' · ') || 'โปรแกรมยังไม่ได้ตั้งชื่อ') + (S.id ? ` · V${S.ver}` : ' · ยังไม่บันทึก');
  $('#steps').innerHTML = STEPS.map((n,i) => `<button data-step="${i+1}" class="${S.step === i+1 ? 'on' : S.step > i+1 ? 'done' : ''}" title="ขั้นที่ ${i+1}: ${n}"><i>${STEP_I[i]}</i><span><small>ขั้นที่ ${i+1}</small>${n}</span></button>`).join('');
  const y = scrollY;
  $('#view').innerHTML = VIEWS[S.step - 1]() + navBtns();
  renderSide();
  if (keepScroll) scrollTo(0, y); else scrollTo({top:0});
  decorate();
  setTimeout(initMaps, 30);
  setTimeout(loadRefs, 60);
  $('#steps .on')?.scrollIntoView({block:'nearest', inline:'center'});
}
/* ปุ่มย่อ/ขยาย ทุกกล่อง ทุกแผ่น */
const COL_KEY = 'tps.collapse.v1'; let COL = store.get(COL_KEY, {});
function boxTitle(el){const h = el.querySelector(':scope>.head h2, :scope>h2, :scope>h3, :scope h1, :scope h2, :scope h3'); return ((h && h.textContent) || el.dataset.title || 'กล่อง').trim().replace(/\s+/g, ' ').slice(0, 60)}
function decorate(){
  const boxes = [...document.querySelectorAll('#view .card, #side .card, #view .pg')];
  boxes.forEach((el, i) => {
    if (el.querySelector(':scope>.tg')) return;
    const pg = el.classList.contains('pg'), t = boxTitle(el), key = (pg ? 'pg:' : 's' + S.step + ':') + t;
    el.dataset.ck = key;
    const ttl = document.createElement('div'); ttl.className = 'ctitle'; ttl.textContent = (pg ? 'หน้า ' + (boxes.filter(b => b.classList.contains('pg')).indexOf(el) + 1) + ' · ' : '') + t; el.prepend(ttl);
    const b = document.createElement('button'); b.className = 'tg noprint'; b.type = 'button'; b.dataset.tg = key; el.prepend(b);
    setCol(el, !!COL[key]);
  });
  if (!$('#colbar')) {const bar = document.createElement('div'); bar.id = 'colbar'; bar.className = 'colbar noprint'; bar.innerHTML = '<button class="btn s" data-colall="1">ย่อทั้งหมด</button><button class="btn s" data-colall="0">ขยายทั้งหมด</button>'; $('#view').prepend(bar)}
}
function setCol(el, on){el.classList.toggle('col', on); const b = el.querySelector(':scope>.tg'); if (b){b.textContent = on ? '+' : '−'; b.title = on ? 'ขยาย' : 'ย่อ'; b.setAttribute('aria-label', (on ? 'ขยาย ' : 'ย่อ ') + boxTitle(el)); b.setAttribute('aria-expanded', String(!on))}
  if (!on && el.querySelector('.lmap')) setTimeout(() => el.querySelectorAll('.lmap').forEach(m => m._map && m._map.invalidateSize()), 50)}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-tg]'), a = e.target.closest('[data-colall]');
  if (t){const el = t.parentNode, on = !el.classList.contains('col'); setCol(el, on); if (on) COL[t.dataset.tg] = 1; else delete COL[t.dataset.tg]; store.set(COL_KEY, COL); e.stopPropagation()}
  else if (a){const on = a.dataset.colall === '1'; document.querySelectorAll('#view .card, #side .card, #view .pg').forEach(el => {if (!el.dataset.ck) return; setCol(el, on); if (on) COL[el.dataset.ck] = 1; else delete COL[el.dataset.ck]}); store.set(COL_KEY, COL)}
}, true);
function navBtns(){
  return `<div class="nav noprint">${S.step > 1 ? `<button class="btn" data-step="${S.step-1}">‹ ย้อนกลับ</button>` : '<span></span>'}${S.step < 7 ? `<button class="btn p" data-step="${S.step+1}">ถัดไป: ${STEPS[S.step]} ›</button>` : `<button class="btn c" data-a="save">บันทึกโปรแกรมนี้</button>`}</div>`;
}
function renderSide(){
  const c = C.cost, [cls, txt] = status(c, S.fin), tot = c.cats.reduce((a,x) => a + Math.max(0, x.v), 0) || 1;
  $('#side').innerHTML = `<div class="card sum"><h3>สรุปต่อ 1 ท่าน (พักคู่)</h3>
    <div class="kv big2"><span>ราคาขาย</span><b>${fmt(c.price)}</b></div>
    <div class="kv"><span>ต้นทุนรวม</span><b>${fmt(c.cost)}</b></div>
    <div class="kv"><span>ภาษี + คอมฯ</span><b>${fmt(c.tax + c.comm)}</b></div>
    <div class="kv big2"><span>${c.profit >= 0 ? 'กำไร' : 'ขาดทุน'}</span><b style="color:var(--${c.profit >= 0 ? 'ok' : 'bad'})">${fmt(c.profit)}</b></div>
    <p style="margin:8px 0"><span class="pill ${cls}">${txt} · ${pf(c.margin)}</span></p>
    <div class="stack">${c.cats.filter(x => x.v > 0).map(x => `<span style="width:${x.v / tot * 100}%;background:${CAT_C[x.k]}" title="${esc(x.n)}"></span>`).join('')}</div>
    <div class="legend">${c.cats.filter(x => x.v > 0).map(x => `<span><i style="background:${CAT_C[x.k]}"></i>${esc(x.n.split(' (')[0])} ${pf(pc(x.v, c.price))}</span>`).join('')}</div>
    <div class="kv" style="margin-top:10px"><span>กำไรทั้งกรุ๊ป (${S.pax} ท่าน)</span><b>${fmt(c.profit * S.pax)}</b></div>
    <div class="kv"><span>ราคาคุ้มทุน/ท่าน</span><b>${fmt(c.be)}</b></div>
    <div class="kv"><span>ราคาแนะนำ (กำไร ${S.fin.targetMargin}%)</span><b>${fmt(r100(c.tgt))}</b></div>
    <p class="hint">${esc(C.D.flag)} ${esc(C.D.n)} · ${C.di.N} วัน ${C.di.nights} คืน</p></div>`;
  $('#mbar').innerHTML = `<div><small class="hint">กำไร/ท่าน</small><br><b style="color:var(--${c.profit >= 0 ? 'ok' : 'bad'})">${fmt(c.profit)} (${pf(c.margin)})</b></div><span class="pill ${cls}">${txt}</span>`;
}
const ICO = (n, c = '') => `<img class="ico ${c}" src="img/icons/${n}.png" alt="" aria-hidden="true">`;
const STYLE_ICO = {wellness:'pool', adventure:'backpack', shopping:'shopping', football:'tickets', newera:'camera', culture:'museum', food:'seafood', nature:'mountain', luxury:'bell'};
const ALLOC_ICO = {hotel:'hotel', transport:'plane', food:'plate', activity:'tickets', other:'passport'};
const SV = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const STEP_I = ['globe','compass','plane','hotel','map','chest','passport'].map(n => ICO(n));
const ICON = {tpl:ICO('suitcase'), own:ICO('map'), claude:ICO('telescope')};
const head = (n, t, p) => `<div class="head"><div class="n">${typeof n === 'number' && STEP_I[n - 1] ? STEP_I[n - 1] : n}</div><div><h2>${t}</h2><p>${p}</p></div></div>`;
const optList = (rec, rest, cur, label, none) => `${none ? `<option value="-1" ${cur === -1 ? 'selected' : ''}>${none}</option>` : ''}<optgroup label="★ แนะนำ 3 อันดับ">${rec.map(label).join('')}</optgroup>${rest.length ? `<optgroup label="ตัวเลือกอื่นทั้งหมด">${rest.map(label).join('')}</optgroup>` : ''}`;

/* ---------- ตั้งชื่อโปรแกรมอัตโนมัติ ---------- */
const DEST_EN = {spain:'Spain', 'south-india':'South India', tokyo:'Tokyo', osaka:'Kansai', seoul:'Seoul', uk:'England', italy:'Italia', swiss:'Swiss Alps', paris:'Paris', dubai:'Dubai', taipei:'Taipei', bali:'Bali', finland:'Lapland'};
const NAME_W = {wellness:['Serene','Soulful','Zen'], adventure:['Epic','Thrill of','Wild'], shopping:['Chic','Style','Luxe'], football:['Matchday','Golden Goal','Kick-Off'], newera:['Neo','Urban Pulse','Next'], culture:['Heritage','Timeless','Legend of'], food:['Taste of','Gourmet','Feast in'], nature:['Scenic','Wonder','Majestic'], luxury:['Elegant','Royal','Prestige']};
const DEST_TH = {spain:'สเปน', 'south-india':'อินเดียใต้', tokyo:'โตเกียว', osaka:'คันไซ', seoul:'โซล', uk:'อังกฤษ', italy:'อิตาลี', swiss:'สวิสแอลป์', paris:'ปารีส', dubai:'ดูไบ', taipei:'ไทเป', bali:'บาหลี', finland:'แลปแลนด์', normandy:'นอร์มังดี', 'swiss-italy':'สวิส–อิตาลี', stmoritz:'เซนต์มอริตซ์', puglia:'ปูเลีย', tasmania:'แทสเมเนีย'};
const NAME_WTH = {wellness:['พักใจ','ฟื้นพลัง','สงบงาม'], adventure:['ผจญภัย','ท้าทาย','สุดขอบฟ้า'], shopping:['ช้อปชิค','สไตล์','ช้อปหรู'], football:['แฟนบอลตัวจริง','ประตูทอง','คิกออฟ'], newera:['ไลฟ์สไตล์ใหม่','ชีพจรเมือง','เทรนด์ใหม่'], culture:['มนต์เสน่ห์','ตำนาน','มรดกล้ำค่า'], food:['รสชาติ','ตะลุยกิน','อิ่มอร่อย'], nature:['ธรรมชาติงาม','มหัศจรรย์','อลังการ'], luxury:['หรูหรา','รอยัล','เหนือระดับ']};
const STYLE_TH = {wellness:'สุขภาพ & สปา', adventure:'ผจญภัย', shopping:'ช้อปปิ้ง', football:'ฟุตบอล', newera:'ไลฟ์สไตล์ใหม่', culture:'วัฒนธรรม', food:'ตะลุยกิน', nature:'ธรรมชาติ', luxury:'ลักชัวรี'};
function autoName(st, X){
  const sh = shares(st.styles, STYLES), top = Object.keys(sh).sort((a,b) => sh[b] - sh[a]);
  const lux = X.hotels.some(h => h && h[2] >= 6) && sh.luxury >= .1;
  const k = lux ? 'luxury' : top[0], w = NAME_W[k][(st.nameSeed || 0) % 3], wt = NAME_WTH[k][(st.nameSeed || 0) % 3];
  const th = DEST_TH[X.D.id] || X.D.destTh || (X.D.ai ? X.D.cities[0] : '') || (st.custom.name.trim() || 'รอบโลก');
  const en = DEST_EN[X.D.id] || X.D.destEn || (st.custom.name.trim() || 'World');
  const maxS = Math.max(...X.hotels.filter(Boolean).map(h => h[2]));
  return {name:`${w} ${en} ${X.di.N}D${X.di.nights}N`, nameTh:`${wt}${th} ${X.di.N} วัน ${X.di.nights} คืน`, tag:`${X.D.n} · ${STYLE_TH[top[0]]} + ${STYLE_TH[top[1]]} · ${X.di.N} วัน ${X.di.nights} คืน · โรงแรม ${stars(maxS)}`};
}
function recPrograms(){
  const D = C.D, th = (G(D.id) || {}).theme || 'culture';
  const TH = {football:['แฟนบอลตัวจริง',PRESETS_STYLE['แฟนบอล'],'มาตรฐาน'], wellness:['พักผ่อนเติมพลัง',{wellness:10,nature:7,food:5,culture:4,luxury:4,shopping:2,adventure:1,newera:2,football:0},'มาตรฐาน'], shopping:['ช้อป & ไลฟ์สไตล์',PRESETS_STYLE['สายช้อป'],'มาตรฐาน'], newera:['New Era ไลฟ์สไตล์ใหม่',{newera:10,shopping:7,food:6,culture:3,wellness:3,adventure:3,nature:2,luxury:2,football:0},'มาตรฐาน'], culture:['วัฒนธรรม & ประวัติศาสตร์',{culture:10,food:6,nature:5,shopping:3,wellness:3,newera:2,adventure:1,luxury:2,football:0},'มาตรฐาน'], nature:['ธรรมชาติ & ผจญภัย',{nature:10,adventure:7,wellness:4,culture:3,food:4,shopping:2,newera:1,luxury:2,football:0},'มาตรฐาน'], luxury:['Luxury Shopping & Dining',{luxury:10,shopping:8,food:7,culture:4,wellness:4,newera:3,nature:2,adventure:1,football:0},'เน้นโรงแรมหรู'], food:['ตะลุยกิน Food Trip',{food:10,culture:5,shopping:4,newera:4,nature:3,wellness:2,adventure:1,luxury:1,football:0},'เน้นกิน']}[th];
  return [
    {k:'sig', t:'Signature คุ้มค่า ครบทุกไฮไลต์', d:'เหมาะกับกรุ๊ปทั่วไป เที่ยวครบทุกจุดเด่น โรงแรม 4★ ทำเลดี', styles:PRESETS_STYLE['สมดุล ครบทุกอย่าง'], alloc:PRESETS_ALLOC['มาตรฐาน'], tier:'4'},
    {k:'prem', t:'Premium Luxury', d:'ลูกค้าระดับสูง โรงแรมลักชัวรี ร้านอาหารชื่อดัง จังหวะเที่ยวสบาย', styles:PRESETS_STYLE['ผู้ใหญ่ พักผ่อน หรูหรา'], alloc:PRESETS_ALLOC['เน้นโรงแรมหรู'], tier:'6'},
    {k:'theme', t:TH[0], d:`จุดเด่นที่สุดของ${D.n}`, styles:TH[1], alloc:PRESETS_ALLOC[TH[2]], tier:'auto'}
  ].map(r => {const st = JSON.parse(JSON.stringify(S)); Object.assign(st, {styles:{...r.styles}, alloc:{...r.alloc}, tier:r.tier, hotelSel:[null,null], nightHotel:[], dayKey:'', flight:null, ov:{eco:'', biz:'', first:'', dom:st.ov.dom, hotel:['','','']}}); const X = build(st); return {...r, X, nm:autoName(st, X)}});
}
function recCards(){
  return `<div class="card">${head('★', `โปรแกรมแนะนำ: ${esc(C.D.n)}`, 'ระบบจัดให้ 3 แบบจากราคาและวันเดินทางที่ใส่ไว้ กด "ใช้โปรแกรมนี้" แล้วปรับต่อได้ทุกจุด')}
  <div class="g3">${recPrograms().map(r => {const c = r.X.cost, [cls, txt] = status(c, S.fin), hl = [];
    r.X.plan.forEach((p,i) => ['am','pm','ev'].forEach(k => {const a = r.X.D.act[p[k]]; if (a && !hl.includes(a) && slotsFor(r.X.di.types[i], r.X.flight).includes(k)) hl.push(a)}));
    const hs = [...new Set(r.X.nightHotels.filter(Boolean))];
    return `<div class="opt"><span class="rank">${esc(r.t)}</span><h3>${esc(r.nm.name)}</h3><div class="meta">${esc(r.d)}</div>
    <ul class="hlist">${hl.slice(0,5).map(a => `<li>${esc(a[0])}</li>`).join('')}</ul>
    <div class="meta">บิน ${esc(r.X.flight.A.n)} · พัก ${hs.map(h => esc(h[0]) + ' (' + stars(h[2]) + ')').join(', ')}</div>
    <div class="meta">ต้นทุน ${fmt(c.cost)} บ./ท่าน · ราคาแนะนำ <b>${fmt(r100(c.tgt))}</b></div>
    <p><span class="pill ${cls}">ที่ราคา ${fmt(c.price)}: ${c.profit >= 0 ? 'กำไร' : 'ขาดทุน'} ${pf(c.margin)}</span></p>
    <button class="btn p" data-rec="${r.k}">ใช้โปรแกรมนี้</button></div>`}).join('')}</div></div>`;
}

/* ---------- Claude คิดโปรแกรม · Gemini ทำรูปเท่านั้น ---------- */
let MODELS = null, AI_BUSY = false;
const AI_STORE = 'tps.aidests.v1';
function regAI(x){
  if (!x || !x.dest) return;
  const i = DESTS.findIndex(d => d.id === x.dest.id); if (i >= 0) DESTS[i] = x.dest; else DESTS.push(x.dest);
  GEO[x.dest.id] = x.geo; if (x.destEn) DEST_EN[x.dest.id] = x.destEn;
  x.dest.airlines.forEach(([c]) => {if (!AIRLINES[c]) AIRLINES[c] = {n:c, q:7.5, pf:1, biz:3.5, first:0, web:'https://www.google.com/search?q=' + encodeURIComponent(c + ' airline')}});
}
async function pickModel(kind){
  const pref = kind === 'image' ? settings.geminiImageModel : settings.geminiModel; if (pref) return pref;
  if (!MODELS){try{const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=300', {headers:{'x-goog-api-key':settings.geminiKey}}); const j = await r.json(); MODELS = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', ''))}catch(e){MODELS = []}}
  const ver = n => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || 0);
  if (kind === 'image'){const c = MODELS.filter(n => /flash.*image/.test(n) && !/lite/.test(n)).sort((a,b) => ver(b) - ver(a) || a.length - b.length); return c[0] || 'gemini-2.5-flash-image'}
  const c = MODELS.filter(n => /^gemini-[\d.]+-flash$/.test(n)).sort((a,b) => ver(b) - ver(a));
  return c[0] || MODELS.find(n => /^gemini-[\d.]+-flash/.test(n) && !/image|audio|tts|live|lite|preview/.test(n)) || 'gemini-2.5-flash';
}
async function gemini(prompt, image){
  if (!settings.geminiKey) throw new Error('ยังไม่ได้ใส่ Gemini API Key (กดปุ่ม "ตั้งค่า" ด้านบน)');
  const model = await pickModel(image ? 'image' : 'text');
  const call = async cfg => {const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {method:'POST', headers:{'Content-Type':'application/json', 'x-goog-api-key':settings.geminiKey}, body:JSON.stringify({contents:[{parts:[{text:prompt}]}], generationConfig:cfg})}); const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status)); return j};
  let j;
  if (image){try{j = await call({responseModalities:['TEXT','IMAGE'], imageConfig:{aspectRatio:'16:9'}})}catch(e){j = await call({responseModalities:['TEXT','IMAGE']})}
    const p = ((j.candidates || [])[0]?.content?.parts || []).find(x => x.inlineData || x.inline_data); if (!p) throw new Error('Gemini ไม่ได้ส่งรูปกลับมา'); const d = p.inlineData || p.inline_data; return `data:${d.mimeType || d.mime_type || 'image/png'};base64,${d.data}`}
  j = await call({responseMimeType:'application/json', temperature:.7});
  return ((j.candidates || [])[0]?.content?.parts || []).map(x => x.text || '').join('');
}
const CTRIPS = () => typeof CLAUDE_TRIPS !== 'undefined' ? CLAUDE_TRIPS : [];
function claudeTrips(){
  const T = CTRIPS(); if (!T.length) return '';
  return `<div class="card"><div class="head"><div class="n">★</div><div><h2>โปรแกรมที่ Claude คิดให้</h2><p>Claude วิเคราะห์และออกแบบไว้แล้ว กดเพื่อเลือกช่วงเวลา เมือง สถานที่ และสร้างโปรแกรม</p></div></div>
  <div class="tpl">${T.map((t,i) => {const j = t.json, cov = GEN[j.id + '|cover|0']; return `<button data-ctrip="${i}">${cov ? `<img src="${esc(cov)}" alt="">` : `<div class="ctph">${esc(j.destEn || '')}</div>`}<b>${esc(j.title || '')}</b><small>${esc(j.titleEn || '')}${t.note ? ' · ' + esc(t.note) : ''}</small></button>`}).join('')}</div></div>`;
}
function aiPrompt(){
  const a = S.ai || {}, org = origin(S);
  return `ในฐานะ Claude ผู้คิดโปรแกรมของทีม (Gemini ใช้ทำรูปเท่านั้น) คุณคือผู้เชี่ยวชาญจัดทัวร์กรุ๊ปพรีเมียมสำหรับลูกค้าคนไทย ออกเดินทางจาก${org.n}
คำขอของลูกค้า: """${a.prompt || ''}"""
ข้อมูลประกอบ: กรุ๊ป ${S.pax} ท่าน ราคาขายประมาณ ${fmt(S.price)} บาทต่อท่าน
ตอบกลับเป็น JSON อย่างเดียว ห้ามมีข้อความอื่น ตามโครงสร้างนี้:
{"title":"ชื่อโปรแกรมภาษาไทยสั้นเท่","titleEn":"ชื่อภาษาอังกฤษสั้นเท่ 2-3 คำ","coverBrief":"คำบรรยายภาพปกภาษาอังกฤษสำหรับให้ Gemini วาด","destEn":"ชื่อปลายทางภาษาอังกฤษตัวพิมพ์ใหญ่ เช่น HOKKAIDO","country":"ประเทศ",
"currency":"JPY","thbPerUnit":0.23,"tzDiffFromThailand":2,"flightHours":6.5,"overnightOutbound":false,"overnightReturn":false,
"ecoFareTHB":25000,"coachPerDayTHB":30000,"guidePerDayTHB":8000,"visa":{"thb":0,"note":"เงื่อนไขวีซ่าคนไทย"},"insuranceTHB":700,"season":"สรุปสภาพอากาศตามฤดู",
"periods":[{"label":"ช่วงเวลา เช่น ปลาย ม.ค.–ก.พ.","months":[1,2],"why":"เหตุผลสั้นๆ"}],
"airlines":[{"code":"TG","via":"D"}],
"cities":[{"name":"ชื่อเมืองภาษาไทย","nameEn":"CITY","lat":0,"lng":0,"nights":2,"airport":{"iata":"XXX","lat":0,"lng":0}}],
"transfers":[{"from":0,"to":1,"mode":"coach","note":"วิธีเดินทางและเวลา","thb":0,"minutes":120}],
"attractions":[{"name":"ชื่อไทย (English Name)","city":0,"style":"culture","priceTHB":0,"hours":2,"lat":0,"lng":0,"desc":"คำบรรยายชวนเที่ยว 1-2 ประโยค","highlight":true}],
"shopping":[{"name":"ชื่อไทย (English Name)","city":0,"style":"shopping","priceTHB":0,"hours":2.5,"lat":0,"lng":0,"desc":"","highlight":false}],
"hotels":[{"name":"ชื่อโรงแรมจริง","city":0,"stars":4,"area":"ย่าน","priceTHBPerRoomNight":8000,"rating":8.5,"lat":0,"lng":0}],
"restaurants":[{"name":"ชื่อร้านจริง","city":0,"meal":"LD","cuisine":"ประเภทอาหาร","priceTHB":1500,"lat":0,"lng":0,"tags":"food"}]}
กติกา: ถ้าเวลาและงบเพียงพอ เสนอเมืองในประเทศข้างเคียงร่วมได้ (เช่น สเปน + โปรตุเกส/ฝรั่งเศส/โมร็อกโก) โดยระบุชื่อประเทศในชื่อเมือง · ใช้สถานที่ โรงแรม ร้านอาหาร ที่มีอยู่จริงและพิกัดจริง (ทศนิยม 4 ตำแหน่ง) · city คือลำดับในรายการ cities (เริ่ม 0) · style เลือกจาก wellness, adventure, shopping, football, newera, culture, food, nature, luxury · stars 3-6 (6 = ลักชัวรี 5 ดาวขึ้นไป) · meal เป็น L, D หรือ LD · ราคาเป็นบาทต่อคน (ประมาณการ) · periods 3 ช่วง · cities เรียงตามเส้นทาง · attractions 12-20 แห่ง · shopping 4-8 แห่ง · hotels 2-4 แห่งต่อเมือง หลายระดับราคา · restaurants 3-5 ร้านต่อเมือง · airlines 3-6 สายการบินที่บินจากกรุงเทพฯ จริง (via = "D" ถ้าบินตรง หรือรหัส IATA ของเมืองที่ต่อเครื่อง) · transfers ระหว่างเมืองที่ติดกัน mode เป็น coach, train หรือ flight · overnightOutbound = true ถ้าเที่ยวบินขาไปปกติออกช่วงกลางคืน`;
}
function aiParse(t){const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('ไม่พบ JSON ในคำตอบ'); return JSON.parse(t.slice(a, b + 1))}
function aiSet(j){
  j.cities = (j.cities || []).filter(c => isFinite(c.lat) && isFinite(c.lng)); if (!j.cities.length) throw new Error('คำตอบไม่มีรายชื่อเมือง');
  const items = [...(j.attractions || []), ...(j.shopping || []).map(x => ({...x, style:'shopping'}))].filter(x => x && x.name);
  S.ai = Object.assign(S.ai || {}, {json:j, at:new Date().toISOString(), sel:{period:0, cities:j.cities.map(() => true), nights:j.cities.map(c => Math.max(1, Math.round(+c.nights || 1))), items:Object.fromEntries(items.map(x => [x.name, x.highlight !== false]))}});
}
async function aiRun(){
  if (AI_BUSY) return; const ta = $('#ai_prompt'); S.ai = S.ai || {}; if (ta) S.ai.prompt = ta.value;
  if (!(S.ai.prompt || '').trim()){toast('กรุณาพิมพ์ความต้องการของทริปก่อน'); return}
  AI_BUSY = true; render(true);
  try{aiSet(aiParse(await gemini(aiPrompt()))); toast('Gemini แนะนำโปรแกรมแล้ว เลือกเมืองและสถานที่ด้านล่างได้เลย')}
  catch(e){toast('ทำไม่สำเร็จ: ' + e.message)}
  AI_BUSY = false; render(true);
}
const VSTYLE = new Set(STYLES.map(x => x.k));
function aiBuild(){
  const j = S.ai.json, sl = S.ai.sel, keep = j.cities.map((c,i) => sl.cities[i] ? i : -1).filter(i => i >= 0);
  if (!keep.length){toast('เลือกอย่างน้อย 1 เมือง'); return}
  const map = {}; keep.forEach((o,n) => map[o] = n);
  const id = j.id || 'ai-' + hash(JSON.stringify(keep.map(i => j.cities[i].nameEn || j.cities[i].name)) + j.title).toString(36);
  const items = [...(j.attractions || []), ...(j.shopping || []).map(x => ({...x, style:'shopping'}))].filter(x => x && x.name && sl.items[x.name] && map[x.city] != null);
  const geo = {c:keep.map(i => [+j.cities[i].lat, +j.cities[i].lng]), inter:'coach', theme:'culture', act:{}, h:{}, r:{}, interAt:{}};
  const ap = c => c && c.airport && isFinite(c.airport.lat) ? [+c.airport.lat, +c.airport.lng] : [+c.lat, +c.lng];
  geo.ap = ap(j.cities[keep[0]]); geo.ap2 = ap(j.cities[keep[keep.length - 1]]);
  const act = items.map(x => {const st = VSTYLE.has(x.style) ? x.style : 'culture'; if (isFinite(x.lat)) geo.act[x.name] = [+x.lat, +x.lng]; return [x.name, map[x.city], st, Math.max(0, +x.priceTHB || 0), Math.min(10, Math.max(.5, +x.hours || 2)), '', x.desc || '', x.highlight ? 1 : 0]});
  const hotels = (j.hotels || []).filter(h => map[h.city] != null).map(h => {if (isFinite(h.lat)) geo.h[h.name] = [+h.lat, +h.lng]; return [h.name, map[h.city], Math.min(6, Math.max(3, Math.round(+h.stars || 4))), h.area || '', Math.max(1500, +h.priceTHBPerRoomNight || 6000), +h.rating || 8]});
  keep.forEach((o,n) => {if (!hotels.some(h => h[1] === n)) hotels.push([`โรงแรม 4★ ใจกลาง${j.cities[o].name}`, n, 4, 'ใส่ชื่อจริงหลังเช็กราคา', 7000, 8])});
  const rest = (j.restaurants || []).filter(r => map[r.city] != null).map(r => {if (isFinite(r.lat)) geo.r[r.name] = [+r.lat, +r.lng]; const pr = Math.max(150, +r.priceTHB || 1000); return [r.name, map[r.city], /^(L|D|LD)$/.test(r.meal) ? r.meal : 'LD', r.cuisine || '', pr, String(r.tags || 'food'), pr > 5000 ? 4 : pr > 2500 ? 3 : pr > 1200 ? 2 : 1]});
  rest.push(['ร้านอาหารจีน/ไทย สำหรับกรุ๊ป', -1, 'LD', 'จีน/ไทย', 900, '', 1]);
  const interBy = {}; (j.transfers || []).forEach(t => {const a = map[t.from], b = map[t.to]; if (a == null || b == null) return; const mode = /flight|train/.test(t.mode) ? t.mode : 'coach'; interBy[a + '>' + b] = {p:+t.thb || 0, t:t.note || 'เดินทางสู่' + j.cities[t.to].name, mode, min:Math.max(60, +t.minutes || 180) + (mode === 'flight' ? 120 : 30)}; if (mode === 'flight') geo.interAt[a + '>' + b] = {from:ap(j.cities[t.from]), at:ap(j.cities[t.to])}});
  const cnt = {}; act.forEach(a => cnt[a[2]] = (cnt[a[2]] || 0) + 1); geo.theme = Object.keys(cnt).sort((a,b) => cnt[b] - cnt[a])[0] || 'culture';
  const dest = {id, n:j.title || 'โปรแกรมจาก AI', flag:'✦', iata:(j.cities[keep[0]].airport || {}).iata || '', cities:keep.map(i => j.cities[i].name), citiesEn:keep.map(i => (j.cities[i].nameEn || j.cities[i].name).toUpperCase()), cityIata:keep.map(i => (j.cities[i].airport || {}).iata || ''),
    cur:j.currency || '', fx:+j.thbPerUnit || 0, tz:+j.tzDiffFromThailand || 0, fh:+j.flightHours || 8, out:!!j.overnightOutbound, back:!!j.overnightReturn, eco:+j.ecoFareTHB || 25000, coach:+j.coachPerDayTHB || 25000, guide:+j.guidePerDayTHB || 7000,
    visa:{p:+(j.visa || {}).thb || 0, t:(j.visa || {}).note || 'ตรวจสอบเงื่อนไขวีซ่า'}, ins:+j.insuranceTHB || 800, inter:{p:0, t:'นั่งรถ'}, interBy, peak:[], season:j.season || '', ai:true,
    airlines:((j.airlines || []).filter(a => a && a.code).map(a => [String(a.code).toUpperCase(), a.via || 'D'])).concat([['TG','D']]).filter((a,i,arr) => arr.findIndex(b => b[0] === a[0]) === i).slice(0, 6), hotels, rest, act};
  const x = {dest, geo, destEn:j.destEn || dest.citiesEn[0]};
  regAI(x); const lib = store.get(AI_STORE, {}); lib[id] = x; store.set(AI_STORE, lib);
  const per = (j.periods || [])[sl.period] || {}, mo = +((per.months || [])[0]) || 0;
  let st = addDays(today(), 45); if (mo){const t = parse(st); let y = t.getFullYear(); if (mo < t.getMonth() + 1 || (mo === t.getMonth() + 1 && t.getDate() > 10)) y++; st = `${y}-${pad(mo)}-10`}
  const nights = keep.map(i => sl.nights[i]), N = nights.reduce((a,b) => a + b, 0) + 1 + (dest.out ? 1 : 0) + (dest.back ? 1 : 0);
  const sty = Object.fromEntries(STYLES.map(x => [x.k, Math.min(10, Math.round((cnt[x.k] || 0) / Math.max(...Object.values(cnt), 1) * 10))]));
  Object.assign(S, {destId:id, aiDest:x, flight:null, hotelSel:[], nightHotel:[], split:nights, start:st, end:addDays(st, N - 1), styles:sty, dayKey:'', nameAuto:false, name:j.titleEn || j.title, nameTh:j.title || '', script:(j.titleEn || '').split(' ')[0] || '', coverTitle:x.destEn, tagline:j.title, tpl:null, ov:{eco:'', biz:'', first:'', dom:'', hotel:[]}});
  render(); toast('สร้างโปรแกรมแล้ว ไปดูกำหนดการขั้นที่ 5 หรือใบนำเสนอขั้นที่ 7 ได้เลย');
}
function aiCard(){
  const a = S.ai || {}, j = a.json, sl = a.sel || {};
  const items = j ? [...(j.attractions || []).map(x => ({...x, k:'a'})), ...(j.shopping || []).map(x => ({...x, k:'s'}))] : [];
  const itemRow = x => `<label class="aii ${sl.items && sl.items[x.name] ? 'on' : ''}"><input type="checkbox" data-aiitem="${esc(x.name)}" ${sl.items && sl.items[x.name] ? 'checked' : ''}>${refBox('ai|' + x.name, x.name, ((x.name.match(/\(([^)]+)\)/) || [])[1] || x.name) + ' ' + ((j.cities[x.city] || {}).nameEn || ''), x.k === 's' ? 'shopping' : 'camera')}<span><b>${esc(x.name)}</b>${x.highlight ? ' <span class="pill ok">ไฮไลต์</span>' : ''}<br><small>${esc((j.cities[x.city] || {}).name || '')} · ${STYLE_C[x.style] ? STYLE_C[x.style].n : 'ช้อปปิ้ง'} · ${+x.priceTHB ? fmt(x.priceTHB) + ' บ.' : 'ฟรี'} · ~${x.hours || 2} ชม.</small>${x.desc ? `<br><small>${esc(x.desc)}</small>` : ''}</span></label>`;
  return `${claudeTrips()}<div class="card aic"><div class="head"><div class="n">C</div><div><h2>ให้ Claude คิดโปรแกรม</h2><p>Claude เป็นผู้คิดและวิเคราะห์โปรแกรม: ช่วงเวลา เมือง สถานที่ท่องเที่ยว แหล่งช้อปปิ้ง โรงแรม ร้านอาหาร · Gemini ทำหน้าที่สร้างและหารูปเท่านั้น</p></div></div>
  ${aiBuilder()}<label class="hint" for="ai_prompt" style="display:block;margin-top:8px">คำขอที่จะส่งให้ Claude (ระบบเขียนให้จากดรอปดาวน์ เพิ่มเติมเองได้)</label>
  <textarea class="inp" id="ai_prompt" rows="3" placeholder="เช่น ทริปญี่ปุ่นฮอกไกโด 7 วัน ช่วงหิมะ เน้นออนเซ็น ช้อปปิ้ง และอาหารทะเล สำหรับผู้บริหาร 30 ท่าน">${esc(a.prompt || '')}</textarea>
  <div class="row" style="margin-top:10px"><button class="btn p" data-a="aicopy">ส่งคำขอให้ Claude คิด</button><button class="btn" data-a="aipaste">วางคำตอบจาก Claude</button></div>
  <p class="hint">กด "ส่งคำขอให้ Claude คิด" ระบบจะคัดลอกคำขอและเปิด Claude ให้ หรือพิมพ์ความต้องการในแชทกับ Claude โดยตรง โปรแกรมที่ Claude คิดจะขึ้นในกล่อง "โปรแกรมที่ Claude คิดให้" ด้านบน</p>
  ${j ? `<div class="aires"><h3>${esc(j.title || '')} <small class="hint">${esc(j.titleEn || '')}</small></h3>${j.season ? `<p class="hint">${esc(j.season)}</p>` : ''}
   <h4>1) ช่วงเวลาเดินทางที่แนะนำ</h4><div class="row">${(j.periods || []).map((p,i) => `<button class="chip ${sl.period === i ? 'on' : ''}" data-aiper="${i}" title="${esc(p.why || '')}">${esc(p.label)}</button>`).join('')}</div>${(j.periods || [])[sl.period] ? `<p class="hint">${esc(j.periods[sl.period].why || '')}</p>` : ''}
   <h4>2) เมืองในโปรแกรม (ติ๊กเลือก + จำนวนคืน)</h4><div class="aicity">${j.cities.map((c,i) => `<div class="${sl.cities[i] ? 'on' : ''}"><label><input type="checkbox" data-aicity="${i}" ${sl.cities[i] ? 'checked' : ''}> <b>${esc(c.name)}</b> <small>${esc(c.nameEn || '')}</small></label><div class="stepper"><button data-ainight="${i}" data-v="-1" aria-label="ลดคืน">−</button><input class="inp" readonly value="${sl.nights[i]}" aria-label="จำนวนคืน"><button data-ainight="${i}" data-v="1" aria-label="เพิ่มคืน">+</button></div></div>`).join('')}</div>
   <h4>3) สถานที่ท่องเที่ยว</h4><div class="aiis">${items.filter(x => x.k === 'a').map(itemRow).join('')}</div>
   <h4>4) แหล่งช้อปปิ้ง</h4><div class="aiis">${items.filter(x => x.k === 's').map(itemRow).join('')}</div>
   <details class="more"><summary>โรงแรม (${(j.hotels || []).length}) และร้านอาหาร (${(j.restaurants || []).length}) ที่ระบบจะใช้เป็นตัวเลือก</summary><ul>${(j.hotels || []).map(h => `<li>${esc(h.name)} · ${stars(Math.min(6, Math.max(3, +h.stars || 4)))} · ${esc((j.cities[h.city] || {}).name || '')} · ~${fmt(h.priceTHBPerRoomNight)} บ./คืน</li>`).join('')}${(j.restaurants || []).map(r => `<li>${esc(r.name)} · ${esc(r.cuisine || '')} · ~${fmt(r.priceTHB)} บ.</li>`).join('')}</ul></details>
   <div class="row" style="margin-top:12px"><button class="btn c" data-a="aibuild">สร้างโปรแกรมจากที่เลือก</button><span class="hint">ราคาเป็นประมาณการ ควรตรวจสอบก่อนขาย · รูปทำโดย Gemini (ขั้นที่ 7)</span></div></div>` : ''}</div>`;
}
/* คำบรรยายภาพที่ Claude เขียนให้ Gemini แบบเจาะจง (สถานที่จริง เมือง ประเทศ ช่วงเวลา) */
function slotBrief(slot, label){
  const D = C.D, di = C.di, cn = (DEST_EN[D.id] || D.destEn || '').replace(/^Kansai$/, 'Kansai, Japan'), season = (() => {const m = parse(S.start).getMonth(); return m <= 1 || m === 11 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'autumn'})();
  const look = {wellness:'calm luxury spa atmosphere', adventure:'dramatic outdoor landscape with sense of scale', shopping:'elegant shopping street with stylish storefronts', football:'stadium exterior on match day atmosphere', newera:'modern trendy photogenic spot', culture:'the landmark shown in full with its architecture', food:'beautifully plated local specialty on a restaurant table', nature:'sweeping natural landscape, clear air', luxury:'exclusive refined premium setting'};
  let m;
  if (slot === 'lounge') return 'Premium airport lounge inside Suvarnabhumi International Airport (BKK), Bangkok, Thailand: elegant seating, warm lighting, light buffet counter, large windows with aircraft at the gates outside, evening ambience.';
  if ((m = slot.match(/\|cover\|/))) return `Magazine cover travel photograph for a premium group tour to ${cn}: an iconic panoramic view of ${(D.citiesEn || D.cities).slice(0, 2).join(' and ')}, ${season}, golden hour light, wide composition with open sky at the top for a title.`;
  if ((m = slot.match(/\|day\|(\d+)$/))){const i = +m[1], t = di.types[i], c = di.dayCity[i];
    if (t === 'departN' || t === 'departD') return `${apOut()} in Bangkok, Thailand: the modern departure hall with its curved steel roof at ${C.flight.depOut < '12:00' ? 'early morning' : 'night'}, travellers with luggage at the check-in counters, ${C.flight.A.n} aircraft visible through the glass.`;
    if (t === 'home') return `${apOut()} in Bangkok, Thailand: arrival hall in the morning, warm welcome atmosphere, Thai decorations, luggage carousels.`;
    if (t === 'arrive') return `Arrival at ${apDest(D, c)} airport in ${cityEn(D, c)}, ${cn}, then the first view of ${cityEn(D, c)} city skyline, ${season}.`;
    if (t === 'flyback' || t === 'flyhome') return `Last morning in ${cityEn(D, c)}, ${cn}: a beautiful farewell view of the city, then ${apDest(D, c)} international airport terminal, ${season}.`;
    const p = C.plan[i] || {}, a = D.act[p.am] || D.act[p.pm];
    if (a) return `${actEn(a) || a[0]} in ${cityEn(D, a[1] >= 0 ? a[1] : c)}, ${cn}, ${season}: ${look[a[2]] || look.culture}.${a[6] ? ' Context: ' + a[6] : ''}`;
    return `${cityEn(D, c)}, ${cn} in ${season}: the most famous landmark and old town streets, wide travel photograph.`}
  if ((m = slot.match(/\|act\|(.+)\|\d+$/))){const a = D.act.find(x => x[0] === m[1]); if (a) return `${actEn(a) || a[0]} in ${a[1] >= 0 ? cityEn(D, a[1]) + ', ' : ''}${cn}, ${season}: ${look[a[2]] || look.culture}.${a[6] ? ' Context: ' + a[6] : ''}`}
  if ((m = slot.match(/\|(rest|food)\|(.+)$/))){const r = D.rest.find(x => x[0] === m[2]); return `Signature dish ${r ? 'of ' + r[3] + ' cuisine at ' + r[0] : 'of local ' + cn + ' cuisine'}, beautifully plated, restaurant table setting, food photography.`}
  return `${label}, ${cn}, ${season}, professional travel photograph.`;
}
function needKey(){
  modal(`<h2>ยังไม่ได้ใส่ Gemini API Key ในเครื่องนี้</h2>
  <p>คีย์ถูกเก็บแยกในแต่ละเครื่องและแต่ละเบราว์เซอร์ เพื่อความปลอดภัย ถ้าเคยใส่ในคอมพิวเตอร์ ต้องใส่ใน iPad/มือถือนี้อีกครั้ง (และถ้าเปิดแอปจากไอคอนหน้าจอโฮม ต้องใส่ในแอปนั้นแยกจาก Safari)</p>
  <ol><li>เปิด <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noopener">aistudio.google.com/api-keys</a> แล้วกดคัดลอกคีย์</li><li>วางในช่องด้านล่าง แล้วกด "บันทึกคีย์"</li></ol>
  <input class="inp" type="password" autocomplete="off" id="nk_key" placeholder="วางคีย์ที่นี่">
  <div class="row" style="margin-top:12px"><button class="btn p" id="nk_ok">บันทึกคีย์</button><button class="btn" data-a="close">ยกเลิก</button></div>`);
  $('#nk_ok').onclick = () => {const v = $('#nk_key').value.trim(); if (!v){toast('ยังไม่ได้วางคีย์'); return} settings.geminiKey = v; MODELS = null; store.set(LS.set, settings); closeModal(); toast('บันทึกคีย์ในเครื่องนี้แล้ว กดสร้างรูปอีกครั้งได้เลย')};
}
function genError(e){
  const m = String(e && e.message || e), hint = /quota|exceed|billing|credit|429|RESOURCE_EXHAUSTED/i.test(m) ? 'เครดิตหรือโควตาไม่พอ: เติมเงินที่ AI Studio → Billing → Buy credits' : /API key|permission|403|401|invalid/i.test(m) ? 'คีย์ไม่ถูกต้องหรือยังไม่ได้เปิดการชำระเงิน: ตรวจคีย์ในปุ่ม "ตั้งค่า"' : /fetch|network|Failed/i.test(m) ? 'เชื่อมต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง' : 'ลองกดใหม่อีกครั้ง หรือเปลี่ยนรุ่นสร้างรูปในปุ่ม "ตั้งค่า"';
  modal(`<h2>Gemini สร้างรูปไม่สำเร็จ</h2><p class="note bad">${esc(m.slice(0, 300))}</p><p><b>วิธีแก้:</b> ${hint}</p><div class="row"><button class="btn p" data-a="close">ตกลง</button><button class="btn" id="ge_set">เปิดตั้งค่า</button></div>`);
  $('#ge_set').onclick = () => {closeModal(); settingsModal()};
}
async function genPhoto(slot, label){
  if (!settings.geminiKey){needKey(); return false}
  const D = C.D, place = `${label}${D.citiesEn ? '' : ''}, ${DEST_EN[D.id] || D.n}`;
  const kind = slot.includes('|hotel|') ? 'luxury hotel exterior and lobby' : slot.includes('|food|') || slot.includes('|rest|') ? 'gourmet restaurant dish, food photography' : slot.includes('|cover|') ? 'breathtaking wide panorama, travel magazine cover' : 'famous travel destination photograph';
  const brief = (BRIEFS[slot] || BRIEFS[slot.replace(/\|\d+$/, '|0')] || slotBrief(slot, label));
  const url = await gemini(brief ? brief + ' Photorealistic professional travel photography, bright natural light, vivid but natural colors, high detail, wide 16:9 composition. Absolutely no text, no letters, no signs, no club crests, no brand logos, no watermark, no recognizable faces in close-up.' : `Create a realistic professional ${kind} of ${place}. Bright natural light, vivid colors, wide 16:9 composition, high detail. Absolutely no text, no letters, no signs, no club crests, no brand logos, no watermark, no close-up faces.`, true);
  const im = new Image(); await new Promise((ok, no) => {im.onload = ok; im.onerror = no; im.src = url});
  const k = Math.min(1, 1400 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const out = cv.toDataURL('image/jpeg', .82);
  UP[slot] = out; await IDB.put(slot, out); return true;
}
function missingSlots(){
  const D = C.D, need = [], ph = PHO(D.id), add = (slot, list, label) => {if (!UP[slot] && !(list || []).length && !genSrc(slot) && !need.some(x => x[0] === slot)) need.push([slot, label])};
  add(D.id + '|cover|0', ph.cover, DEST_EN[D.id] || D.n);
  expList().forEach(a => add(D.id + '|act|' + a[0] + '|0', actPics(D, a), a[0]));
  C.plan.forEach((p,i) => ['am','pm','ev'].forEach(k => {const a = D.act[p[k]]; if (a) add(D.id + '|act|' + a[0] + '|0', actPics(D, a), a[0])}));
  return need;
}
async function genAll(){
  if (AI_BUSY) return; if (!settings.geminiKey){needKey(); return}
  const need = missingSlots();
  if (!need.length){toast('ทุกช่องมีรูปแล้ว'); return}
  AI_BUSY = true; let ok = 0;
  for (let n = 0; n < need.length; n++){toast(`Gemini กำลังสร้างรูป ${n + 1}/${need.length}: ${need[n][1]}`); try{if (await genPhoto(need[n][0], need[n][1])) ok++; else break}catch(e){genError(e); break}}
  AI_BUSY = false; render(true); toast(`สร้างรูปเสร็จ ${ok}/${need.length} รูป`);
}

/* ---------- โปรแกรมต้นแบบ ---------- */
function tplGallery(){
  if (typeof TEMPLATES === 'undefined') return '';
  return `<div class="card"><div class="head"><div class="n">★</div><div><h2>เริ่มจากโปรแกรมต้นแบบ (ปีที่ผ่านมา)</h2><p>โหลดโปรแกรมจริงที่เคยทำ แล้วปรับวันที่ ราคา โรงแรม กิจกรรมต่อได้ทันที</p></div></div>
  <div class="tpl">${TEMPLATES.map(T => {const D = DESTS.find(d => d.id === T.destId), n = diffDays(T.start, T.end) + 1; return `<button data-tpl="${T.id}" class="${S.tpl === T.id ? 'on' : ''}"><img src="${(PHO(T.destId).cover || [])[0] || ''}" alt="" loading="lazy"><span class="tt">${esc(T.tier)}</span><b>${esc(T.title)}</b><small>${esc(D ? D.n : '')} · ${n} วัน · ${rangeEN(T.start, T.end)}</small></button>`}).join('')}</div></div>`;
}
function applyTemplate(id){
  const T = TEMPLATES.find(x => x.id === id); if (!T) return;
  const D = DESTS.find(d => d.id === T.destId);
  const keepFin = S.fin;
  S = fix(newState());
  Object.assign(S, {destId:T.destId, start:T.start, end:T.end, flight:T.flight, split:[...T.split], price:T.price, pax:T.pax, styles:{...T.styles}, tier:'auto', tierLabel:T.tier, theme:T.theme, tpl:T.id, nameAuto:false, name:T.title, nameTh:T.titleTh || '', script:T.script, coverTitle:T.cover, tagline:T.tagline, fin:keepFin, step:1});
  S.hotelSel = D.cities.map((c,i) => T.hotels[i] || null); S.ov.hotel = D.cities.map(() => '');
  C = build(S);
  if (T.nightHotels) Object.entries(T.nightHotels).forEach(([k,n]) => S.nightHotel[+k] = n);
  const idx = n => n === 'cont' ? -2 : !n ? -1 : D.act.findIndex(a => a[0] === n);
  Object.entries(T.plan).forEach(([i, [am, pm, ev]]) => {const d = S.days[+i]; if (d){d.am = idx(am); d.pm = idx(pm); d.ev = idx(ev)}});
  C = build(S);
  S.days.forEach((d,i) => ['lunch','dinner'].forEach(k => {if (slotsFor(C.di.types[i], C.flight).includes(k)){d[k] = -1}}));
  S.days.forEach((d,i) => ['lunch','dinner'].forEach(k => {if (slotsFor(C.di.types[i], C.flight).includes(k)){const r = rankRest(C, i, k).rec[0]; if (r) d[k] = r.idx}}));
  render(); toast('โหลดโปรแกรมต้นแบบ: ' + T.title);
}

/* ---------- ขั้นที่ 1 ---------- */
function v1(){
  const D = C.D, di = C.di, durs = [4,5,6,7,8,9,10,12];
  const sm = S.startMode || 'own', tiles = [['own', 'สร้างเองจากปลายทาง', 'เลือกภูมิภาค ประเทศ เมือง ระบบจัดให้ทั้งหมด'], ['tpl', 'ใช้โปรแกรมต้นแบบ', 'เริ่มจากโปรแกรมจริงที่เคยขาย แล้วปรับต่อ'], ['claude', 'ให้ Claude คิดให้', 'บอกความต้องการ รับข้อเสนอเมืองและสถานที่']];
  return `<div class="card start"><div class="start-h"><h2>เริ่มสร้างโปรแกรมทัวร์</h2><p>เลือกวิธีเริ่ม แล้วทำตามขั้นที่ 1–7 ด้านบน ระบบคำนวณต้นทุน กำไร และทำใบเสนอราคาให้อัตโนมัติ</p></div>
  <div class="start-t">${tiles.map(([k, t, d]) => `<button class="${sm === k ? 'on' : ''}" data-smode="${k}"><i>${ICON[k]}</i><b>${t}</b><small>${d}</small></button>`).join('')}</div></div>
  ${sm === 'tpl' ? tplGallery() : sm === 'claude' ? aiCard() : ''}<div class="card">${head(1, 'ข้อมูลทริป', 'ตั้งชื่อ เลือกต้นทาง–ปลายทาง ราคาต่อท่าน จำนวนคน และวันเดินทาง')}
  <label class="lbl">ชื่อโปรแกรม <span class="hint">(ระบบตั้งให้อัตโนมัติทั้งไทยและอังกฤษ แก้เองได้)</span></label>
  <div class="g2"><div><label class="hint" for="f_nameth">ภาษาไทย</label>${dd('f_nameth', 'data-k="nameTh"', S.nameTh || '', nameOpts('th'), 'inp nm')}</div><div><label class="hint" for="f_name">English</label>${dd('f_name', 'data-k="name"', S.name, nameOpts('en'), 'inp nm')}</div></div>
  <div class="row" style="margin-top:8px"><button class="btn s" data-a="rename">คิดชื่อใหม่</button></div>
  <p class="hint" style="margin:6px 0 0">${esc(C.tag)}</p>
  <label class="lbl" for="f_origin">1. สถานที่ต้นทาง (นัดพบลูกค้า)</label>
  <select class="inp" id="f_origin" data-k="origin">${ORIGINS.map(o => `<option value="${o.id}" ${o.id === S.origin ? 'selected' : ''}>${o.n}${o.add ? ` (+ตั๋วในประเทศ ~${fmt(o.add)} บาท)` : ''}</option>`).join('')}</select>
  <label class="lbl">2. สถานที่ปลายทาง</label>
  ${destPicker()}
  ${S.destId === 'custom' && !S.custom.country ? `<div class="g3" style="margin-top:10px"><div><label class="lbl" for="c_name">เมือง/ประเทศหลัก</label><input class="inp" id="c_name" data-k="custom.name" value="${esc(S.custom.name)}" placeholder="เช่น อิสตันบูล ตุรกี"></div>
  <div><label class="lbl" for="c_city2">เมืองที่ 2 (ถ้ามี)</label><input class="inp" id="c_city2" data-k="custom.city2" value="${esc(S.custom.city2)}" placeholder="เช่น คัปปาโดเกีย"></div>
  <div><label class="lbl" for="c_reg">ภูมิภาค</label><select class="inp" id="c_reg" data-k="custom.region">${Object.entries(REGIONS).map(([k,r]) => `<option value="${k}" ${k === S.custom.region ? 'selected' : ''}>${r.n}</option>`).join('')}</select></div></div>` : ''}
  ${D.season ? `<div class="note"><b>ฤดูกาล:</b> ${esc(D.season)}</div>` : ''}
  <div class="g2"><div><label class="lbl" for="f_price">3. ราคาขายต่อท่าน (บาท)</label><div class="stepper"><button data-inc="price" data-v="-5000" aria-label="ลด 5,000">−</button>${dd('f_price', 'data-k="price"', S.price, PRICE_OPTS, 'inp big')}<button data-inc="price" data-v="5000" aria-label="เพิ่ม 5,000">+</button></div><p class="hint">เลือกจากรายการ หรือกด − / + ทีละ 5,000 บาท</p></div>
  <div><label class="lbl" for="f_pax">จำนวนลูกค้าในกรุ๊ป (ท่าน)</label><div class="stepper"><button data-inc="pax" data-v="-1" aria-label="ลด 1 ท่าน">−</button>${dd('f_pax', 'data-k="pax"', S.pax, PAX_OPTS)}<button data-inc="pax" data-v="1" aria-label="เพิ่ม 1 ท่าน">+</button></div><p class="hint">ไม่รวมหัวหน้าทัวร์ (ระบบคิดให้อัตโนมัติ ${C.cost.tl} คน)</p></div></div>
  <label class="lbl">4. ช่วงเวลาเดินทาง</label>
  <div class="g2"><div><label class="hint" for="f_start">วันออกเดินทาง</label><input type="date" class="inp" id="f_start" data-k="start" value="${S.start}"></div><div><label class="hint" for="f_end">วันเดินทางกลับถึงไทย</label><input type="date" class="inp" id="f_end" data-k="end" value="${S.end}"></div></div>
  <div class="g2" style="margin-top:10px"><div><label class="hint" for="f_dur">จำนวนวัน (เลือกเร็ว)</label><select class="inp" id="f_dur" data-dsel="dur">${[...new Set([...durs, di.N])].sort((a,b) => a - b).map(n => `<option value="${n}" ${di.N === n ? 'selected' : ''}>${n} วัน ${n - 1 - (D.out ? 1 : 0) - (D.back ? 1 : 0) > 0 ? '(' + (n - 1 - (D.out ? 1 : 0) - (D.back ? 1 : 0)) + ' คืนในโรงแรม)' : ''}</option>`).join('')}</select></div></div>
  <div class="note"><b>${di.N} วัน ${di.nights} คืน</b> · พักโรงแรม ${di.nights} คืน${di.flightNights ? ` · ค้างบนเครื่องบิน ${di.flightNights} คืน` : ''} · ${thDate(S.start)} – ${thDate(S.end)}</div>
  ${di.warn ? `<div class="note bad">${esc(di.warn)}</div>` : ''}</div>${recCards()}`;
}

/* ---------- ดรอปดาวน์ทุกช่อง (มีตัวเลือก "ระบุเอง" สำรอง) ---------- */
function dd(id, attr, cur, opts, cls = 'inp'){
  const has = opts.some(([v]) => String(v) === String(cur ?? ''));
  const all = has || cur === '' || cur == null ? opts : [...opts, [cur, String(cur) + ' (ที่ระบุไว้)']];
  return `<select class="${cls}" id="${id}" ${attr}>${all.map(([v, n]) => `<option value="${esc(v)}" ${String(v) === String(cur ?? '') ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="__c">✎ ระบุเอง…</option></select>`;
}
const rng = (a, b, st) => {const o = []; for (let x = a; x <= b + 1e-9; x += st) o.push(Math.round(x * 100) / 100); return o};
const FIN_OPTS = {targetMargin:rng(5, 40, 1), tax:[0, 7], commission:rng(0, 15, 1), cardFee:[0, 1, 1.5, 2, 2.5, 3, 3.5], contingency:rng(0, 10, 1), fxBuffer:rng(0, 10, 1), tlRatio:[10, 12, 15, 20, 25, 30, 35, 40],
  tlAllowance:rng(500, 3000, 250), tipPerDay:rng(0, 1000, 50), otherPerPax:rng(0, 5000, 250), ssMarkup:rng(0, 30, 5), upMarkup:rng(0, 20, 1), meetHours:[2, 2.5, 3, 3.5, 4], depositPct:rng(10, 50, 5), balanceDays:[14, 21, 30, 45, 60]};
const finOpts = k => (FIN_OPTS[k] || []).map(v => [v, fmt(v) + (/Pct|Markup|Margin|tax|commission|cardFee|contingency|fxBuffer/.test(k) ? ' %' : /Days/.test(k) ? ' วัน' : /Hours/.test(k) ? ' ชม.' : /tlRatio/.test(k) ? ' คน' : ' บาท')]);
const PRICE_OPTS = [...rng(39000, 150000, 5000), ...rng(160000, 600000, 10000), ...rng(650000, 1500000, 50000)].map(v => [v, fmt(v) + ' บาท']);
const PAX_OPTS = rng(2, 80, 1).map(v => [v, v + ' ท่าน']);
const ovOpts = base => base ? [['', 'ใช้ราคาประมาณการ (' + fmt(base) + ')'], ...[.7,.75,.8,.85,.9,.95,1.05,1.1,1.15,1.2,1.25,1.3,1.4,1.5,1.75,2].map(m => {const v = Math.round(base * m / 500) * 500; return [v, fmt(v) + ' บาท (' + (m < 1 ? '−' : '+') + Math.round(Math.abs(m - 1) * 100) + '%)']})] : [['', 'ใช้ราคาประมาณการ'], ...rng(1000, 20000, 1000).map(v => [v, fmt(v) + ' บาท'])];
function nameOpts(lang){
  const sh = shares(S.styles, STYLES), top = Object.keys(sh).sort((a,b) => sh[b] - sh[a]).slice(0, 4), X = C, out = [];
  const en = DEST_EN[X.D.id] || X.D.destEn || 'World', th = DEST_TH[X.D.id] || X.D.destTh || X.D.cities[0], N = X.di.N, n = X.di.nights;
  [...new Set([...top, 'luxury'])].forEach(k => [0,1,2].forEach(i => out.push(lang === 'th' ? `${NAME_WTH[k][i]}${th} ${N} วัน ${n} คืน` : `${NAME_W[k][i]} ${en} ${N}D${n}N`)));
  if (lang === 'th'){out.push(`${th} ${X.D.cities.join(' – ')} ${N} วัน ${n} คืน`, `เที่ยว${th}สุดพิเศษ ${N} วัน`, `${th} พรีเมียม ${N} วัน ${n} คืน`)}
  else {out.push(`${en} ${(X.D.citiesEn || []).map(c => c[0] + c.slice(1).toLowerCase()).join(' – ')}`, `Discover ${en}`, `${en} Signature Journey`, `Grand ${en} ${N}D${n}N`)}
  return [...new Set(out)].map(v => [v, v]);
}
const SNOTE_OPTS = ['ไหว้พระ / สายมู','ถ่ายรูปพรีเวดดิ้ง','ผู้สูงอายุ เดินน้อย','มีเด็กเล็กร่วมทริป','อาหารฮาลาล','มังสวิรัติ / เจ','ไม่ทานเนื้อวัว','ช้อปแบรนด์เนม Outlet','ชมกีฬา/ฟุตบอลนัดสำคัญ','ไวน์และไร่องุ่น','ดูงาน / สัมมนา','ฮันนีมูน / คู่รัก','ทริปรางวัลพนักงาน (Incentive)','ห้องพักวิวสวย','รถโค้ชพรีเมียม'];
const SCRIPT_OPTS = [...new Set([...Object.values(NAME_W).flat().map(w => w.split(' ')[0]), 'Discover', 'Journey', 'Grand', 'Signature', 'Wonderful', 'Magical', 'Iconic'])].map(v => [v, v]);
const coverOpts = () => {const D = C.D, en = (DEST_EN[D.id] || D.destEn || D.n).toUpperCase(), ce = D.citiesEn || CITY_EN[D.id] || []; return [...new Set([en, ...ce, ce.slice(0, 2).join(' – '), ce.join(' · ')].filter(Boolean))].map(v => [v, v])};
const tagOpts = () => {const D = C.D, N = C.di.N, n = C.di.nights, ce = (D.citiesEn || CITY_EN[D.id] || []).map(c => c[0] + c.slice(1).toLowerCase()); return [...new Set([D.n, ce.join(' · '), `${DEST_EN[D.id] || D.destEn || ''} · ${N} Days ${n} Nights`, S.nameTh || '', `${D.cities.join(' · ')} ${N} วัน ${n} คืน`, C.tag].filter(Boolean))].map(v => [v, v])};
const SPECIAL_OPTS = [['', 'อัตโนมัติ (ตามบริการพิเศษที่เลือก)'], ...['บริการ FAST TRACK และห้องรับรอง THE CORAL EXECUTIVE LOUNGE สนามบินสุวรรณภูมิ เพื่อพักผ่อนและทานอาหารเบาๆ ก่อนขึ้นเครื่อง','บริการ FAST TRACK และ MIRACLE LOUNGE สนามบินสุวรรณภูมิ','บริการเช็กอินเคาน์เตอร์ส่วนตัว พร้อมเจ้าหน้าที่ดูแลตลอดขั้นตอน','บริการรถลีมูซีนรับจากบ้าน และ FAST TRACK ขาออก','รับของที่ระลึก Welcome Kit ที่สนามบินก่อนออกเดินทาง'].map(v => [v, v])];
const IMG_MODELS = [['', 'อัตโนมัติ (เลือกรุ่นล่าสุดให้)'], ['gemini-3.1-flash-image', 'Gemini 3.1 Flash Image (Nano Banana 2)'], ['gemini-3-pro-image', 'Gemini 3 Pro Image (คุณภาพสูง)'], ['gemini-2.5-flash-image', 'Gemini 2.5 Flash Image']];
function aiBuilder(){
  const a = S.ai || {}, b = a.b || {};
  const sel = (k, lab, opts) => `<div><label class="hint" for="aib_${k}">${lab}</label><select class="inp" id="aib_${k}" data-aib="${k}"><option value="">— เลือก —</option>${opts.map(v => `<option ${b[k] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>`;
  return `<div class="g3">${sel('country', 'ประเทศ', COUNTRIES.map(c => c.th))}${sel('days', 'จำนวนวัน', rng(4, 16, 1).map(n => n + ' วัน'))}${sel('season', 'ช่วงเวลา', ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.','ช่วงซากุระ','ช่วงใบไม้เปลี่ยนสี','ช่วงหิมะ','ช่วงแสงเหนือ','ช่วงคริสต์มาส'])}
  ${sel('style', 'สไตล์หลัก', ['พักผ่อน หรูหรา','วัฒนธรรม ประวัติศาสตร์','ธรรมชาติ วิวสวย','ช้อปปิ้ง','ตะลุยกิน Gourmet','สุขภาพ สปา ออนเซ็น','ผจญภัย','ชมฟุตบอล','ไลฟ์สไตล์ใหม่ คาเฟ่ ศิลปะ'])}${sel('style2', 'สไตล์รอง', ['ช้อปปิ้ง','ตะลุยกิน Gourmet','ธรรมชาติ วิวสวย','วัฒนธรรม ประวัติศาสตร์','สุขภาพ สปา ออนเซ็น','ไวน์และไร่องุ่น','ไหว้พระ สายมู','ถ่ายรูปสวย'])}${sel('who', 'กลุ่มลูกค้า', ['ผู้บริหาร / VIP','ทริปรางวัลพนักงาน','ครอบครัว','ผู้สูงอายุ','คู่รัก / ฮันนีมูน','กลุ่มเพื่อน','ดูงาน / สัมมนา'])}</div>`;
}
function aiCompose(b){return [b.country && 'ทริป' + b.country, b.days, b.season && 'ช่วง' + b.season.replace(/^ช่วง/, ''), b.style && 'เน้น' + b.style, b.style2 && 'และ' + b.style2, b.who && 'สำหรับ' + b.who].filter(Boolean).join(' ')}

/* ---------- เลือกปลายทาง: ภูมิภาค → ประเทศ → เส้นทาง → เมือง ---------- */
function curCountry(){if (S.destId === 'custom') return S.custom.country || ''; const d = DESTS.find(x => x.id === S.destId); return DEST_COUNTRY[S.destId] || (d && d.country) || ''}
function curRegion(){const k = curCountry(); if (k && COUNTRY[k]) return COUNTRY[k].reg; if (S.destId !== 'custom' && (DESTS.find(x => x.id === S.destId) || {}).ai) return 'ai'; return S.dreg || 'other'}
function destPicker(){
  const reg = curRegion(), cty = curCountry(), K = COUNTRY[cty], ais = DESTS.filter(d => d.ai);
  const regs = Object.entries(WREGIONS).map(([k, r]) => [k, `${r.n} (${COUNTRIES.filter(c => c.reg === k).length} ประเทศ)`]);
  if (ais.length) regs.push(['ai', `โปรแกรมจาก Claude (${ais.length})`]);
  regs.push(['other', 'ปลายทางอื่น (พิมพ์เอง)']);
  const ctys = COUNTRIES.filter(c => c.reg === reg);
  const routes = reg === 'ai' ? ais.map(d => [d.id, d.n]) : K ? [...DESTS.filter(d => DEST_COUNTRY[d.id] === cty).map(d => [d.id, '★ โปรแกรมสำเร็จรูป: ' + d.n + ' (' + d.cities.join(' · ') + ')']), ['custom', 'สร้างเส้นทางเอง: เมืองใน' + K.th + ((NEIGHBORS[K.k] || []).length ? ' + ประเทศข้างเคียง' : '')]] : [];
  const sel = (id, lab, data, opts, cur) => `<div><label class="hint" for="${id}">${lab}</label><select class="inp" id="${id}" data-dsel="${data}">${opts.map(([v, n]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
  const D = C.D, cv = (PHO(D.id).cover || [])[0] || GEN[D.id + '|cover|0'];
  let html = `<div class="g3">${sel('d_reg', 'ภูมิภาค', 'reg', regs, reg)}${reg === 'ai' || reg === 'other' ? '<div></div>' : sel('d_cty', 'ประเทศ', 'cty', ctys.map(c => [c.k, c.flag + ' ' + c.th + ' · ' + c.en]), cty)}${routes.length ? sel('d_route', 'โปรแกรม / เส้นทาง', 'route', routes, S.destId) : '<div></div>'}</div>`;
  if (S.destId === 'custom' && K){
    const ci = S.custom.cities || [];
    const NB = (NEIGHBORS[K.k] || []).map(k => COUNTRY[k]).filter(Boolean), cur = v => String(v ?? '');
    const csel = n => `<div><label class="hint" for="d_city${n}">เมืองที่ ${n + 1}${n ? ' (ถ้ามี)' : ''}</label><select class="inp" id="d_city${n}" data-dsel="city${n}">${n ? `<option value="" ${cur(ci[n]) === '' ? 'selected' : ''}>— ไม่ใช้ —</option>` : ''}<optgroup label="${K.flag} ${K.th}">${K.cities.map((c, i) => `<option value="${i}" ${cur(ci[n]) === String(i) ? 'selected' : ''}>${esc(c.th)} · ${esc(c.en)}</option>`).join('')}</optgroup>${NB.map(Q => `<optgroup label="${Q.flag} ${Q.th} (ประเทศข้างเคียง)">${Q.cities.map((c, i) => `<option value="${Q.k}:${i}" ${cur(ci[n]) === Q.k + ':' + i ? 'selected' : ''}>${Q.flag} ${esc(c.th)} · ${esc(c.en)}</option>`).join('')}</optgroup>`).join('')}</select></div>`;
    const N = C.di.N, rec = N <= 7 ? '1 ประเทศ 1–2 เมือง' : N <= 10 ? '1–2 ประเทศ 2–3 เมือง' : '2–3 ประเทศ 3–4 เมือง';
    html += `<div class="g4" style="margin-top:10px">${[0,1,2,3].map(csel).join('')}</div>
    <p class="hint">เลือกเมืองในประเทศข้างเคียงได้ (${NB.map(Q => Q.flag + ' ' + Q.th).join(', ') || 'ไม่มี'}) · ทริป ${N} วัน แนะนำ ${rec} · ระบบจัดการเดินทางระหว่างเมืองให้ (ไกลเกิน ~450 กม. = บิน) ปรับเองได้ในขั้นที่ 5 · วีซ่ารวมให้อัตโนมัติ</p>`;
  }
  if (K || D.ai || S.destId !== 'custom') html += `<div class="dinfo">${cv ? `<img src="${esc(cv)}" alt="">` : ''}<div><b>${D.flag} ${esc(D.n)}</b><small>${D.cur ? `สกุลเงิน ${D.cur} 1 = ${D.fx < 1 ? D.fx.toFixed(4) : D.fx.toFixed(2)} บาท${typeof FX_DATE !== 'undefined' ? ' (อัตรากลาง ณ ' + FX_DATE + ')' : ''} · ` : ''}${K ? `เวลา${K.tz ? (K.tz > 0 ? 'เร็วกว่า' : 'ช้ากว่า') + 'ไทย ' + Math.abs(K.tz) + ' ชม.' : 'เท่ากับไทย'} · ` : ''}บิน ~${D.fh} ชม.${D.out ? ' · ขาไปบินกลางคืน' : ''}<br>วีซ่า: ${esc(D.visa.t)}${D.visa.p ? ' · ~' + fmt(D.visa.p) + ' บาท' : ''}</small></div></div>`;
  return html;
}
function setDest(id){if (S.destId !== id){S.destId = id; S.flight = null; S.hotelSel = [null,null]; S.split = null; S.nightHotel = []; S.ov = {eco:'', biz:'', first:'', dom:'', hotel:['','']}; S.dayKey = ''}}
function pickCountry(k){const ds = DESTS.filter(d => DEST_COUNTRY[d.id] === k); if (ds.length) setDest(ds[0].id); else {setDest('custom'); S.flight = null; S.split = null; S.custom.country = k; S.custom.cities = COUNTRY[k].cities.length > 1 ? [0, 1] : [0]} if (ds.length) S.custom.country = k}
function onDestSel(kind, v){
  if (kind === 'reg'){S.dreg = v; if (v === 'ai'){const a = DESTS.find(d => d.ai); if (a) setDest(a.id)} else if (v === 'other'){setDest('custom'); S.custom.country = ''} else {const c = COUNTRIES.find(x => x.reg === v); if (c) pickCountry(c.k)}}
  else if (kind === 'cty') pickCountry(v);
  else if (kind === 'route'){if (v === 'custom'){const k = curCountry(); setDest('custom'); S.custom.country = k; S.custom.cities = COUNTRY[k].cities.length > 1 ? [0, 1] : [0]} else setDest(v)}
  else if (kind.startsWith('city')){const n = +kind.slice(4), ci = [...(S.custom.cities || [])]; if (v === '') ci.splice(n); else ci[n] = v.includes(':') ? v : +v; S.custom.cities = ci.filter((x, i) => x != null && ci.indexOf(x) === i); S.split = null; S.hotelSel = []; S.nightHotel = []; S.dayKey = ''; S.flight = null}
  else if (kind === 'dur'){S.end = addDays(S.start, +v - 1)}
  render(true);
}

/* ---------- ขั้นที่ 2 ---------- */
function v2(){
  const sh = shares(S.styles, STYLES), ash = shares(S.alloc, ALLOCS), B = C.B;
  return `<div class="card">${head(2, 'สไตล์ทริป', 'เลื่อนแถบเพื่อบอกว่าทริปนี้เน้นอะไร ระบบจะจัดกิจกรรมตามสัดส่วนให้อัตโนมัติ')}
  <div class="row">${Object.keys(PRESETS_STYLE).map(k => `<button class="chip" data-ps="${esc(k)}">${esc(k)}</button>`).join('')}</div>
  ${STYLES.map(s => `<div class="sl"><label for="s_${s.k}">${ICO(STYLE_ICO[s.k] || 'compass', 'sm')}<i style="background:${s.c}"></i>${s.n}</label><input type="range" min="0" max="10" id="s_${s.k}" data-k="styles.${s.k}" value="${S.styles[s.k] || 0}"><output id="o_${s.k}">${Math.round(sh[s.k] * 100)}%</output></div>`).join('')}
  <label class="lbl" for="f_snote">สไตล์อื่นๆ ที่ลูกค้าต้องการ (ถ้ามี)</label><select class="inp" id="f_snsel" data-snote="1"><option value="">＋ เพิ่มจากรายการ…</option>${SNOTE_OPTS.map(v => `<option ${(S.styleNote || '').includes(v) ? 'disabled' : ''}>${esc(v)}</option>`).join('')}</select><textarea style="margin-top:8px" class="inp" id="f_snote" data-k="styleNote" rows="2" placeholder="เช่น ไหว้พระ 9 วัด, ถ่ายรูปพรีเวดดิ้ง, ทริปผู้สูงอายุเดินน้อย">${esc(S.styleNote)}</textarea></div>
  <div class="card">${head('฿', 'สัดส่วนงบประมาณ', 'บอกว่าจะใช้เงินกับอะไรมากน้อยแค่ไหน ระบบจะเลือกเที่ยวบิน โรงแรม ร้านอาหาร ให้พอดีงบ')}
  <div class="row">${Object.keys(PRESETS_ALLOC).map(k => `<button class="chip" data-pa="${esc(k)}">${esc(k)}</button>`).join('')}</div>
  ${ALLOCS.map(a => `<div class="sl"><label for="a_${a.k}">${ICO(ALLOC_ICO[a.k] || 'coins', 'sm')}<i style="background:${a.c}"></i>${a.n}</label><input type="range" min="0" max="60" id="a_${a.k}" data-k="alloc.${a.k}" value="${S.alloc[a.k] || 0}"><output id="oa_${a.k}">${Math.round(ash[a.k] * 100)}%</output></div>`).join('')}
  <div class="note">งบต้นทุนที่ใช้ได้ต่อท่าน <b>${fmt(B.avail)} บาท</b> (หลังหักกำไรเป้าหมาย ${S.fin.targetMargin}% ภาษีและค่าคอมฯ) → ${ALLOCS.map(a => `${a.n.split(' (')[0]} <b>${fmt(B[a.k])}</b>`).join(' · ')}</div></div>`;
}

/* ---------- ขั้นที่ 3 ---------- */
/* สายการบิน: ประเทศ + ฐานการบิน + โลโก้ (ดึงจากคลังโลโก้สายการบินตามรหัส IATA) */
const AIR_INFO = {TG:['🇹🇭','ไทย','สายการบินแห่งชาติไทย · ฐานสุวรรณภูมิ (BKK)'], FD:['🇹🇭','ไทย','โลว์คอสต์ของไทย (Thai AirAsia) · ฐานดอนเมือง (DMK)'], VZ:['🇹🇭','ไทย','โลว์คอสต์ของไทย (Thai Vietjet) · ฐานสุวรรณภูมิ'], XJ:['🇹🇭','ไทย','โลว์คอสต์บินไกลของไทย (Thai AirAsia X) · ฐานดอนเมือง'],
 EK:['🇦🇪','สหรัฐอาหรับเอมิเรตส์','สายการบินแห่งชาติ ต่อเครื่องที่ดูไบ (DXB)'], EY:['🇦🇪','สหรัฐอาหรับเอมิเรตส์','สายการบินแห่งชาติ ต่อเครื่องที่อาบูดาบี (AUH)'], FZ:['🇦🇪','สหรัฐอาหรับเอมิเรตส์','โลว์คอสต์ ฐานดูไบ (DXB)'], QR:['🇶🇦','กาตาร์','สายการบินแห่งชาติ ต่อเครื่องที่โดฮา (DOH)'], TK:['🇹🇷','ตุรกี','สายการบินแห่งชาติ ต่อเครื่องที่อิสตันบูล (IST)'],
 SQ:['🇸🇬','สิงคโปร์','สายการบินแห่งชาติ ต่อเครื่องที่ชางงี (SIN)'], CX:['🇭🇰','ฮ่องกง','สายการบินหลัก ต่อเครื่องที่ฮ่องกง (HKG)'], LH:['🇩🇪','เยอรมนี','สายการบินแห่งชาติ ฐานแฟรงก์เฟิร์ต/มิวนิก'], AF:['🇫🇷','ฝรั่งเศส','สายการบินแห่งชาติ ฐานปารีส (CDG)'], KL:['🇳🇱','เนเธอร์แลนด์','สายการบินแห่งชาติ ฐานอัมสเตอร์ดัม (AMS)'], LX:['🇨🇭','สวิตเซอร์แลนด์','สายการบินแห่งชาติ ฐานซูริค (ZRH)'], BA:['🇬🇧','สหราชอาณาจักร','สายการบินแห่งชาติ ฐานลอนดอน (LHR)'],
 JL:['🇯🇵','ญี่ปุ่น','สายการบินแห่งชาติ ฐานโตเกียว'], NH:['🇯🇵','ญี่ปุ่น','สายการบินหลักของญี่ปุ่น ฐานโตเกียว'], KE:['🇰🇷','เกาหลีใต้','สายการบินแห่งชาติ ฐานอินชอน (ICN)'], OZ:['🇰🇷','เกาหลีใต้','สายการบินหลักของเกาหลี ฐานอินชอน'], '7C':['🇰🇷','เกาหลีใต้','โลว์คอสต์ของเกาหลี'], BR:['🇹🇼','ไต้หวัน','สายการบินหลักของไต้หวัน ฐานเถาหยวน (TPE)'], CI:['🇹🇼','ไต้หวัน','สายการบินแห่งชาติ ฐานเถาหยวน (TPE)'], JX:['🇹🇼','ไต้หวัน','สายการบินพรีเมียม ฐานเถาหยวน (TPE)'],
 '6E':['🇮🇳','อินเดีย','โลว์คอสต์ที่ใหญ่ที่สุดของอินเดีย'], AI:['🇮🇳','อินเดีย','สายการบินแห่งชาติอินเดีย'], MH:['🇲🇾','มาเลเซีย','สายการบินแห่งชาติ ต่อเครื่องที่กัวลาลัมเปอร์'], QF:['🇦🇺','ออสเตรเลีย','สายการบินแห่งชาติออสเตรเลีย'], AY:['🇫🇮','ฟินแลนด์','สายการบินแห่งชาติ ต่อเครื่องที่เฮลซิงกิ (HEL)'], AZ:['🇮🇹','อิตาลี','สายการบินแห่งชาติ ฐานโรม (FCO)'],
 VN:['🇻🇳','เวียดนาม','สายการบินแห่งชาติเวียดนาม'], QV:['🇱🇦','ลาว','สายการบินแห่งชาติลาว'], K6:['🇰🇭','กัมพูชา','สายการบินแห่งชาติกัมพูชา'], '8M':['🇲🇲','เมียนมา','สายการบินระหว่างประเทศของเมียนมา'], PR:['🇵🇭','ฟิลิปปินส์','สายการบินแห่งชาติฟิลิปปินส์'], BI:['🇧🇳','บรูไน','สายการบินแห่งชาติบรูไน'], GA:['🇮🇩','อินโดนีเซีย','สายการบินแห่งชาติอินโดนีเซีย'],
 CA:['🇨🇳','จีน','สายการบินแห่งชาติจีน ฐานปักกิ่ง'], MU:['🇨🇳','จีน','สายการบินหลัก ฐานเซี่ยงไฮ้'], CZ:['🇨🇳','จีน','สายการบินหลัก ฐานกวางโจว'], OM:['🇲🇳','มองโกเลีย','สายการบินแห่งชาติมองโกเลีย'], UL:['🇱🇰','ศรีลังกา','สายการบินแห่งชาติศรีลังกา'], RA:['🇳🇵','เนปาล','สายการบินแห่งชาติเนปาล'], KB:['🇧🇹','ภูฏาน','สายการบินแห่งชาติภูฏาน'],
 HY:['🇺🇿','อุซเบกิสถาน','สายการบินแห่งชาติอุซเบกิสถาน'], KC:['🇰🇿','คาซัคสถาน','สายการบินแห่งชาติคาซัคสถาน'], SV:['🇸🇦','ซาอุดีอาระเบีย','สายการบินแห่งชาติซาอุฯ'], WY:['🇴🇲','โอมาน','สายการบินแห่งชาติโอมาน'], RJ:['🇯🇴','จอร์แดน','สายการบินแห่งชาติจอร์แดน'], MS:['🇪🇬','อียิปต์','สายการบินแห่งชาติอียิปต์'], KQ:['🇰🇪','เคนยา','สายการบินแห่งชาติเคนยา'], NZ:['🇳🇿','นิวซีแลนด์','สายการบินแห่งชาตินิวซีแลนด์']};
const airLogo = (code, h = 28) => `<span class="alogo" style="height:${h}px"><img src="https://images.kiwi.com/airlines/64/${esc(code)}.png" alt="${esc(code)}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc(code)}'}))"></span>`;
const airCountry = code => {const x = AIR_INFO[code]; return x ? `${x[0]} สายการบินของ${x[1]} · ${x[2]}` : 'ตรวจสอบข้อมูลสายการบิน'};
/* รูปตัวอย่างประกอบการเลือก (คลังรูปในระบบ → Wikipedia → Gemini/Google ตามสั่ง) */
const REF_KEY = 'tps.refimg.v2'; let REFC = store.get(REF_KEY, {});
const GENERIC_RX = /ย่านใจกลาง|ไฮไลต์ที่|ร้านอาหารท้องถิ่นยอดนิยม|ร้านอาหารในตลาด|คาเฟ่\/บรันช์|ร้านอาหารจีน\/ไทย|พื้นเมืองระดับกลาง|ร้านอาหารวิวสวย|Fine dining \/|แลนด์มาร์กสำคัญ|กำหนดเอง/;
function refBox(slot, name, q, icon, big){
  const generic = GENERIC_RX.test(name) || STYLES.some(x => name.startsWith(x.n));
  return `<button type="button" class="ref noprint ${big ? 'big' : ''}" data-rs="${esc(slot)}" data-rn="${esc(name)}" data-rq="${generic ? '' : esc(q)}" title="ดูรูปตัวอย่าง: ${esc(name)}"><img alt="" src="img/icons/${icon}.png" class="ph0"></button>`;
}
function localRef(slot, name){
  if (UP[slot]) return {src:UP[slot], t:'รูปที่คุณเลือกไว้'};
  const D = C.D, ph = PHO(D.id), m = slot.match(/\|(act|hotel|rest)\|/), k = m && m[1];
  const l = k === 'act' ? (ph.act || {})[name] : k === 'hotel' ? (ph.hotel || {})[name] : k === 'rest' ? (ph.rest || {})[name] : null;
  if (l && l.length) return {src:l[0], t:'คลังรูปในระบบ'};
  if (GEN[slot]) return {src:GEN[slot], t:'รูปจาก Gemini'};
  return null;
}
async function wikiRef(q){
  if (q in REFC) return REFC[q];
  const lang = /[A-Za-z]/.test(q) ? 'en' : 'th';
  let out = null;
  try{const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(q)}&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=640`); const j = await r.json(), pg = Object.values((j.query || {}).pages || {})[0];
    if (pg && pg.thumbnail) out = {src:pg.thumbnail.source, t:'Wikipedia: ' + pg.title, u:pg.fullurl}}catch(e){return null}
  REFC[q] = out; const ks = Object.keys(REFC); if (ks.length > 600) delete REFC[ks[0]]; store.set(REF_KEY, REFC); return out;
}
let REF_Q = [], REF_RUN = 0;
function loadRefs(){
  document.querySelectorAll('.ref:not(.ld)').forEach(el => {el.classList.add('ld'); const loc = localRef(el.dataset.rs, el.dataset.rn); if (loc){setRef(el, loc); return} if (el.dataset.rq) REF_Q.push(el)});
  const pump = () => {while (REF_RUN < 4 && REF_Q.length){const el = REF_Q.shift(); REF_RUN++; wikiRef(el.dataset.rq).then(x => {if (x) setRef(el, x)}).finally(() => {REF_RUN--; pump()})}};
  pump();
}
function setRef(el, x){const im = el.querySelector('img'); im.src = x.src; im.className = ''; el.dataset.src = x.src; el.dataset.rt = x.t || ''; el.dataset.ru = x.u || ''}
function refModal(el){
  const src = el.dataset.src, name = el.dataset.rn, slot = el.dataset.rs, q = el.dataset.rq || name, cn = C && C.D ? (DEST_EN[C.D.id] || C.D.destEn || '') : '';
  modal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(name)}</h2><button class="btn s" data-a="close">ปิด</button></div>
  ${src ? `<img class="refbig" src="${esc(src)}" alt=""><p class="hint">ที่มา: ${esc(el.dataset.rt || '')}${el.dataset.ru ? ` · <a href="${esc(el.dataset.ru)}" target="_blank" rel="noopener">เปิดหน้าต้นทาง</a>` : ''} · รูปตัวอย่างประกอบการตัดสินใจ สถานที่จริงอาจต่างจากภาพ</p>` : '<p class="note">ยังไม่มีรูปตัวอย่างของรายการนี้ ลองค้นหาจาก Google หรือให้ Gemini วาดตัวอย่าง</p>'}
  <div class="row" style="margin-top:10px"><a class="btn" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent((q + ' ' + cn).trim())}" target="_blank" rel="noopener">🔍 ดูรูปจาก Google</a>${slot.startsWith('air|') || slot.includes('|hotel|') ? '' : `<button class="btn p" id="rf_gen">✦ ให้ Gemini วาดตัวอย่าง</button>`}<button class="btn" id="rf_up">⬆ อัปโหลดรูปเอง</button></div>`);
  $('#rf_up').onclick = () => {closeModal(); pickPhoto(slot)};
  const g = $('#rf_gen'); if (g) g.onclick = async () => {g.disabled = true; g.textContent = 'Gemini กำลังวาด…'; try{if (await genPhoto(slot, name)){closeModal(); render(true); toast('ได้รูปตัวอย่างแล้ว')} else {g.disabled = false; g.textContent = '✦ ให้ Gemini วาดตัวอย่าง'}}catch(e){genError(e)}};
}
document.addEventListener('click', e => {const r = e.target.closest('.ref'); if (r){e.preventDefault(); e.stopPropagation(); refModal(r)}}, true);
function flightCard(o, i, sel){
  const c = C.cost, eco = o.eco;
  return `<div class="opt ${sel ? 'on' : ''}">${i != null ? `<span class="rank">แนะนำ ${i + 1}</span>` : ''}
  ${refBox('air|' + o.code, o.A.n, ((o.A.n.match(/\(([^)]+)\)/) || [])[1] || o.A.n) + ' aircraft', 'plane', 1)}<div class="ahead">${airLogo(o.code, 34)}<div><h3>${esc(o.A.n)} <small class="hint">${o.code}</small></h3><div class="acty">${airCountry(o.code)}</div></div></div>
  <div class="meta">${o.direct ? 'บินตรง' : 'ต่อเครื่องที่ ' + o.via} · ประมาณ ${Math.round(o.dur * 10) / 10} ชม.</div>
  <div class="meta">ขาไป ${o.depOut} → ถึง ${o.arrOut.t}${o.arrOut.d > 0 ? ' (+1)' : ''} · ขากลับ ${o.depBack} → ถึงไทย ${o.arrBack.t}${o.arrBack.d > 0 ? ' (+1)' : ''}</div>
  <div class="price">${fmt(eco)} <small class="hint">บาท/ท่าน ชั้นประหยัด</small></div>
  <div class="meta">Business ${o.biz ? fmt(o.biz) : 'ไม่มีให้บริการ'} · First ${o.first ? fmt(o.first) : 'ไม่มี'}</div>
  <div class="meta">คุณภาพบริการ</div><div class="q"><span style="width:${o.A.q * 10}%"></span></div>
  <div class="links">${flightLinks(S, C, o)}</div>
  <button class="btn ${sel ? 'c' : 'p'}" data-fl="${o.code}">${sel ? '✓ เลือกแล้ว' : 'เลือกสายการบินนี้'}</button></div>`;
}
function v3(){
  const FR = C.FR, fl = C.flight, org = origin(S);
  return `<div class="card">${head(3, 'เลือกสายการบิน', `${esc(org.n)} → ${esc(C.D.n)} · ${thShort(S.start)} – ${thShort(S.end)} · ราคาประมาณการตามฤดูกาล กดลิงก์เพื่อเช็กราคาจริง`)}
  <div class="g3">${FR.rec.map((o,i) => flightCard(o, i, o.code === fl.code)).join('')}</div>
  ${FR.rest.length ? `<details class="more"><summary>ดูสายการบินที่เหลือ (${FR.rest.length} รายการ)</summary><div class="scroll"><table><thead><tr><th>สายการบิน</th><th>เส้นทาง</th><th class="n">ชั้นประหยัด</th><th class="n">Business</th><th class="n">First</th><th></th></tr></thead><tbody>
  ${FR.rest.map(o => `<tr class="${o.code === fl.code ? 'sel' : ''}"><td><div class="ahead sm">${airLogo(o.code, 22)}<div>${esc(o.A.n)}<br><small class="hint">${(AIR_INFO[o.code] || ['', ''])[0]} ${(AIR_INFO[o.code] || ['', 'ไม่ระบุ'])[1]}</small></div></div><span class="hint">${flightLinks(S, C, o)}</span></td><td>${o.direct ? 'บินตรง' : 'ต่อ ' + o.via}<br><span class="hint">${Math.round(o.dur)} ชม.</span></td><td class="n">${fmt(o.eco)}</td><td class="n">${o.biz ? fmt(o.biz) : '–'}</td><td class="n">${o.first ? fmt(o.first) : '–'}</td><td><button class="btn s" data-fl="${o.code}">${o.code === fl.code ? '✓' : 'เลือก'}</button></td></tr>`).join('')}</tbody></table></div></details>` : ''}</div>
  <div class="card"><h3>ราคาจริงที่เช็กได้ — ${esc(fl.A.n)}</h3><p class="hint">ถ้าเช็กราคาจริงแล้ว ใส่ตัวเลขด้านล่าง ระบบจะใช้แทนราคาประมาณการทันที (เว้นว่าง = ใช้ราคาประมาณการ)</p>
  <div class="g2">${[['eco','ชั้นประหยัด ไป–กลับ',fl.eco],['biz','Business Class ไป–กลับ',fl.biz],['first','First Class ไป–กลับ',fl.first],['dom','ตั๋วในประเทศ (ถ้าออกจากต่างจังหวัด)',org.add]].map(([k,n,e]) => `<div><label class="lbl" for="ov_${k}">${n}</label>${dd('ov_' + k, `data-k="ov.${k}"`, S.ov[k], ovOpts(e))}</div>`).join('')}</div></div>${extrasCard()}`;
}
function extrasCard(){
  const ex = S.extras || {}, sum = Object.entries(ex).reduce((a,[id,m]) => {const x = EXTRA[id]; return x && m === 'inc' ? a + (x.u === 'g' ? x.p / Math.max(1, S.pax) : x.p) : a}, 0);
  return `<div class="card"><h3>บริการพิเศษ (ออปชั่นเสริม)</h3><p class="hint">ติ๊กเลือกบริการ แล้วเลือกว่า "รวมในราคาทัวร์" หรือ "เสนอเป็นออปชั่น" (ลูกค้าจ่ายเพิ่ม แสดงในหน้าราคา) · ราคาเป็นประมาณการ ควรเช็กกับผู้ให้บริการ</p>
  ${EXTRAS.map((g, gi) => `<h4 class="exg">${ICO(['plane','passport','suitcase','camera'][gi] || 'bell', 'sm')} ${esc(g.g)}</h4><div class="exl">${g.items.map(x => {const m = ex[x.id]; return `<div class="exi ${m ? 'on' : ''}"><label><input type="checkbox" data-ex="${x.id}" ${m ? 'checked' : ''}> <span>${esc(x.n)}</span></label><span class="exp">${fmt(x.p)} บ.${x.u === 'g' ? '/กรุ๊ป' : '/ท่าน'}</span>${m ? `<span class="seg"><button class="${m === 'inc' ? 'on' : ''}" data-exm="${x.id}" data-v="inc">รวมในราคา</button><button class="${m === 'opt' ? 'on' : ''}" data-exm="${x.id}" data-v="opt">ออปชั่นจ่ายเพิ่ม</button></span>` : ''}</div>`}).join('')}</div>`).join('')}
  <p class="kv"><span>รวมบริการพิเศษในราคาทัวร์</span><b>${fmt(sum)} บาท/ท่าน</b></p></div>`;
}

/* ---------- ขั้นที่ 4 ---------- */
function hotelCard(h, i, sel, c, nights){
  return `<div class="opt ${sel ? 'on' : ''}">${i != null ? `<span class="rank">แนะนำ ${i + 1}</span>` : ''}${refBox(C.D.id + '|hotel|' + h[0] + '|0', h[0], h[0] + ' hotel', 'hotel', 1)}<h3>${esc(h[0])}</h3>
  <div class="meta">${stars(h[2])} · ${esc(h[3])} · คะแนนรีวิว ~${h[5]}/10</div>
  <div class="price">${fmt(h[4])} <small class="hint">บาท/ห้อง/คืน</small></div>
  <div class="meta">${nights} คืน = ${fmt(h[4] * nights / 2)} บาท/ท่าน (พักคู่)</div>
  <div class="links">${hotelLinks(S, C, h, checkIn(C, c), nights)}</div>
  <button class="btn ${sel ? 'c' : 'p'}" data-ht="${c}" data-name="${esc(h[0])}">${sel ? '✓ เลือกแล้ว' : 'เลือกโรงแรมนี้'}</button></div>`;
}
function v4(){
  const D = C.D, di = C.di, tiers = [['auto','อัตโนมัติตามงบ'],['3','3★'],['4','4★'],['5','5★'],['6','ลักชัวรี 5★+']];
  return `<div class="card">${head(4, 'เลือกโรงแรม', `ราคาต่อห้องพักคู่ต่อคืน (ประมาณการ) · งบโรงแรมต่อท่าน ${fmt(C.B.hotel)} บาท`)}
  <div class="row"><span class="hint">ระดับโรงแรม:</span>${tiers.map(([k,n]) => `<button class="chip ${String(S.tier) === k ? 'on' : ''}" data-tier="${k}">${n}</button>`).join('')}</div>
  ${di.seq.length > 1 ? `<div class="note"><b>แบ่งจำนวนคืนตามเส้นทาง</b> (รวม ${di.nights} คืน)<div class="row" style="margin-top:8px">${di.seq.map((c,i) => `<span>${i + 1}. ${esc(D.cities[c])}</span><div class="stepper"><button data-split="${i}" data-v="-1" aria-label="ลดคืน">−</button><input class="inp" readonly value="${di.split[i]}" aria-label="จำนวนคืน ${esc(D.cities[c])}"><button data-split="${i}" data-v="1" aria-label="เพิ่มคืน">+</button></div>`).join('')}</div></div>` : ''}
  <p class="hint">เลือกโรงแรมหลักของแต่ละเมืองที่นี่ ถ้าต้องการเปลี่ยนโรงแรมเฉพาะบางคืน ไปที่ขั้นที่ 5 แล้วเลือกที่แถว "เข้าที่พัก" ของวันนั้น</p></div>
  ${D.cities.map((city,c) => {const H = C.HR[c], cur = C.hotels[c], n = di.cityNights[c]; return n ? `<div class="card"><h3>${esc(city)} · ${n} คืน · เช็กอิน ${thShort(checkIn(C, c))}</h3>
  <div class="g3">${H.rec.map((h,i) => hotelCard(h, i, cur && cur[0] === h[0], c, n)).join('')}</div>
  ${H.rest.length ? `<details class="more"><summary>ดูโรงแรมที่เหลือ (${H.rest.length} รายการ)</summary><div class="scroll"><table><thead><tr><th>โรงแรม</th><th>ระดับ</th><th class="n">บาท/ห้อง/คืน</th><th></th></tr></thead><tbody>${H.rest.map(h => `<tr class="${cur && cur[0] === h[0] ? 'sel' : ''}"><td>${esc(h[0])}<br><span class="hint">${esc(h[3])} · ${hotelLinks(S, C, h, checkIn(C, c), n)}</span></td><td>${stars(h[2])}</td><td class="n">${fmt(h[4])}</td><td><button class="btn s" data-ht="${c}" data-name="${esc(h[0])}">${cur && cur[0] === h[0] ? '✓' : 'เลือก'}</button></td></tr>`).join('')}</tbody></table></div></details>` : ''}
  <label class="lbl" for="ovh_${c}">ราคาจริงที่เช็กได้ ${esc(cur ? cur[0] : '')} (บาท/ห้อง/คืน)</label>${dd('ovh_' + c, `data-k="ov.hotel.${c}"`, S.ov.hotel[c], ovOpts(cur ? cur[4] : 0))}</div>` : ''}).join('')}`;
}

/* ---------- ขั้นที่ 5 ---------- */
function hotelGroups(){
  const out = []; C.nightHotels.forEach((h,k) => {if (!h) return; const l = out[out.length - 1]; if (l && l.h === h) l.n++; else out.push({h, n:1, city:C.di.nightCity[k], k})});
  return out;
}
function sched(i){
  const {D, di, flight:fl} = C, t = di.types[i], p = C.plan[i] || {}, org = origin(S), f = S.fin, g = G(D.id);
  const o = {rows:[], km:0, min:0, maxLeg:0, stops:0, warn:[], segs:[]};
  const R = (m, x, cls = '', it = {k:'text'}) => o.rows.push([typeof m === 'number' ? HM(m) : m, x, cls, it]);
  const city = di.dayCity[i] ?? 0, k = C.nightOf[i], kp = C.prevNight[i], hotel = k != null ? C.nightHotels[k] : null;
  const air = fl.A.n + (fl.direct ? ' (บินตรง)' : ` (ต่อเครื่องที่ ${fl.via})`);
  const apIn = g ? g.ap : null, apOut = g ? (g.ap2 || g.ap) : null;
  const sl = slotsFor(t, fl), has = x => sl.includes(x);
  let pos = null, now = 0;
  const go = (to, label) => {
    const r = road(pos, to); if (pos && to && r.min) o.segs.push({a:pos, b:to, m:'road', day:i, to:label || ''}); pos = to || pos; if (!r.min) return;
    o.km += r.km; o.min += r.min; o.maxLeg = Math.max(o.maxLeg, r.min);
    R(now, `<span class="leg">นั่งรถ${label ? 'สู่ ' + esc(label) : ''} (${dur(r.min)} / ${r.km < 10 ? r.km.toFixed(1) : Math.round(r.km)} กม.)${r.est ? ' · ประมาณการ' : ''}</span>`, 'lg', {k:'leg', km:r.km, min:r.min, est:r.est});
    if (r.min > 120){
      const n = Math.ceil(r.min / 110) - 1, seg = r.min / (n + 1);
      for (let j = 1; j <= n; j++){ R(now + seg * j + 25 * (j - 1), `<span class="stop">แวะจุดพักรถ 25 นาที · เข้าห้องน้ำ ยืดเส้นยืดสาย ซื้อของว่าง${D.stopName ? ' · ' + esc(D.stopName) : ''}</span>`, 'st', {k:'stop'}); o.stops++; }
      now += 25 * n;
    }
    now += r.min;
  };
  const actHtml = s => {const r = rankActs(C, i, s), v = p[s] ?? -1, a = D.act[v];
    return `${a ? refBox(D.id + '|act|' + a[0] + '|0', a[0], (actEn(a) || a[0]) + (a[1] >= 0 ? ' ' + cityEn(D, a[1]) : ''), STYLE_ICO[a[2]] || 'camera') : ''}<b>${SLOT_N[s]}:</b> ${a ? esc(a[0]) : v === -2 ? 'กิจกรรมต่อเนื่องจากช่วงเช้า' : 'อิสระ / พักผ่อนตามอัธยาศัย'}${a && a[3] ? `<span class="c">${fmt(a[3])} บ./ท่าน</span>` : ''}${a ? `<br><span class="hint">${a[5] ? esc(a[5]) + ' · ' : ''}ใช้เวลา ~${dur(a[4] * 60)}</span>` : ''}
    <select class="inp noprint" data-slot="${i}.${s}" aria-label="เลือก${SLOT_N[s]} วันที่ ${i+1}"><option value="-1" ${v === -1 ? 'selected' : ''}>อิสระ / พักผ่อน</option>${s === 'pm' ? `<option value="-2" ${v === -2 ? 'selected' : ''}>ต่อเนื่องจากช่วงเช้า (กิจกรรมเต็มวัน)</option>` : ''}${optList(r.rec, r.rest, v, x => `<option value="${x.idx}" ${x.idx === v ? 'selected' : ''}>${esc(x.a[0])} · ${STYLE_C[x.a[2]].n.split(' ')[0]} · ${x.a[3] ? fmt(x.a[3]) + ' บ.' : 'ฟรี'} · ห่างที่พัก ${Math.round(x.km)} กม.${r.used.has(x.idx) ? ' (ใช้แล้ว)' : ''}</option>`)}</select>`};
  const restHtml = s => {const r = rankRest(C, i, s), v = p[s] ?? -1, x0 = D.rest[v], bud = C.mealB[s];
    const diff = x0 ? x0[4] - bud : 0, tag = !x0 ? '' : Math.abs(diff) <= bud * .15 ? '<span class="pill ok">พอดีงบ</span>' : diff > 0 ? `<span class="pill warn">เกินงบ +${fmt(diff)}</span>` : `<span class="pill">ต่ำกว่างบ −${fmt(-diff)}</span>`;
    return `${x0 ? refBox(D.id + '|rest|' + x0[0], x0[0], x0[0] + ' restaurant ' + (x0[1] >= 0 ? cityEn(D, x0[1]) : ''), 'plate') : ''}<b>${SLOT_N[s]}:</b> ${x0 ? esc(x0[0]) + ` <span class="hint">(${esc(x0[3])})</span>` : 'ไม่ระบุ'}${x0 ? `<span class="c">${fmt(x0[4])} บ./ท่าน</span>` : ''}<br><span class="hint noprint">งบมื้อนี้ ~${fmt(bud)} บ./ท่าน</span> ${tag}
    <select class="inp noprint" data-slot="${i}.${s}" aria-label="เลือกร้าน${SLOT_N[s]} วันที่ ${i+1}">${optList(r.rec, r.rest, v, x => `<option value="${x.idx}" ${x.idx === v ? 'selected' : ''}>${esc(x.r[0])} · ${esc(x.r[3])} · ${fmt(x.r[4])} บ.${x.km >= 1 ? ' · ' + Math.round(x.km) + ' กม.' : ''}</option>`)}</select>`};
  const hotelHtml = () => {const c = di.nightCity[k], H = C.HR[c];
    return `${refBox(D.id + '|hotel|' + hotel[0] + '|0', hotel[0], hotel[0] + ' hotel', 'hotel')}พักค้างคืนที่ <b>${esc(hotel[0])}</b> <span class="hint">(${stars(hotel[2])} หรือเทียบเท่า · ${fmt(C.nightPrice[k])} บ./ห้อง/คืน)</span>
    <select class="inp noprint" data-night="${k}" aria-label="เลือกโรงแรมคืนที่ ${k+1}">${optList(H.rec.map(h => ({h})), H.rest.map(h => ({h})), hotel[0], x => `<option value="${esc(x.h[0])}" ${x.h[0] === hotel[0] ? 'selected' : ''}>${esc(x.h[0])} · ${stars(x.h[2])} · ${fmt(x.h[4])} บ./ห้อง/คืน</option>`)}</select>`};
  const doAct = s => {const v = p[s] ?? -1, a = D.act[v]; if (v === -2) return; if (s === 'ev') now = Math.max(now, 17 * 60); if (a) go(where(D, 'act', a, city), a[0]); R(now, actHtml(s), '', {k:'act', a, s}); if (a) now += a[4] * 60};
  const doMeal = s => {const r = D.rest[p[s]]; now = Math.max(now, s === 'lunch' ? 690 : 1110); if (r && r[1] !== -1) go(where(D, 'r', r, city), r[0]); R(now, restHtml(s), '', {k:'meal', r, s}); now += s === 'lunch' ? 75 : 90};
  const checkin = () => {if (!hotel) return; go(nightPos(C, k), hotel[0]); R(now, `เช็กอินเข้าที่พัก <b>${esc(hotel[0])}</b>`, '', {k:'checkin', h:hotel}); now += 45};
  const sleep = () => {if (!hotel) return; if (now > 1350) o.warn.push('กำหนดการวันนี้เลิกดึกเกิน 22:30 น. ควรลดกิจกรรม'); go(nightPos(C, k), hotel[0]); R(now, hotelHtml(), '', {k:'hotel', h:hotel, n:k})};
  const breakfast = (x = '') => R('07:00', 'รับประทานอาหารเช้า ณ ห้องอาหารของโรงแรม' + x, '', {k:'meal', s:'breakfast', x});
  const tz = D.tz ? ` <span class="hint">(เวลาท้องถิ่น${D.tz < 0 ? 'ช้ากว่า' : 'เร็วกว่า'}ไทย ${Math.abs(D.tz)} ชม.)</span>` : '';
  const transfer = X => {
    const place = X.mode === 'flight' ? 'สนามบิน' : X.mode === 'boat' ? 'ท่าเรือ' : 'สถานีรถไฟ';
    R(now, `เช็กเอาท์ เดินทางสู่${place}`, '', {k:'text'});
    const t0 = now; if (X.from) go(X.from, place);
    R(now, `<b>${esc(X.t)}</b>`, '', {k:'fly2', x:X});
    now = Math.max(now + 90, t0 + X.min); {const to = X.at || (g ? g.c[city] : null); if (pos && to) o.segs.push({a:pos, b:to, m:X.mode === 'train' ? 'train' : /boat|ferry/.test(X.mode) ? 'boat' : 'flight', day:i, from:D.cities[di.prevCity[i]] || '', to:D.cities[city]}); pos = to;}
    R(now, `ถึง${esc(D.cities[city])}`, '', {k:'text'});
  };
  if (t === 'departN' || t === 'departD'){
    const meet = toMin(fl.depOut) - f.meetHours * 60;
    if (org.add) R(meet - (org.h + 1.5) * 60, `นัดพบที่ ${esc(org.n)} เช็กอินเที่ยวบินในประเทศสู่กรุงเทพฯ`, '', {k:'text'});
    R(meet, `<b>คณะพร้อมกัน</b>ที่ ${org.add ? 'สนามบินสุวรรณภูมิ' : esc(org.n)} ชั้น 4 เคาน์เตอร์สายการบิน ${esc(fl.A.n)} โดยมีเจ้าหน้าที่และหัวหน้าทัวร์คอยต้อนรับ อำนวยความสะดวกด้านเอกสารและสัมภาระ`, '', {k:'meet'});
    R(fl.depOut, `<b>ออกเดินทาง</b>สู่${esc(D.cities[di.seq[0]])} โดย ${esc(air)}${fl.noOut ? ' เที่ยวบินที่ ' + esc(fl.noOut) : ''}${t === 'departN' ? (fl.depOut < '12:00' ? ' (หลังเที่ยงคืน = เช้ามืดของวันที่ 2)' : '') + '<br>พักค้างคืนบนเครื่องบิน' : ''}`, '', {k:'fly', dir:'out'});
    if (t === 'departD'){
      R(fl.arrOut.t, `<b>ถึงสนามบิน${esc(D.cities[city])}</b> ผ่านพิธีตรวจคนเข้าเมืองและศุลกากร พบไกด์ท้องถิ่น${tz}`, '', {k:'arr'});
      now = toMin(fl.arrOut.t) + 75; pos = apIn; checkin(); if (has('dinner')) doMeal('dinner'); sleep();
    }
  } else if (t === 'arrive'){
    R(fl.arrOut.t, `<b>ถึงสนามบิน${esc(D.cities[city])}</b> ผ่านพิธีตรวจคนเข้าเมืองและศุลกากร พบไกด์ท้องถิ่น${tz}`, '', {k:'arr'});
    now = toMin(fl.arrOut.t) + 75; pos = apIn;
    if (has('am')) doAct('am'); if (has('lunch')) doMeal('lunch'); if (has('pm')) doAct('pm');
    checkin(); doMeal('dinner'); sleep();
  } else if (t === 'full'){
    breakfast(); now = 510; pos = nightPos(C, kp);
    let X = null;
    if (di.change[i]){
      X = interFor(D, di.prevCity[i], city);
      if (X.mode === 'coach') R(now, `เช็กเอาท์ ออกเดินทางสู่${esc(D.cities[city])}${X.t && X.t !== 'นั่งรถ' ? ' · ' + esc(X.t) : ''}`, '', {k:'text'});
      else if (X.when !== 'pm') transfer(X);
    }
    const night = has('ev') && D.act[p.ev] && /แสงเหนือ|Aurora/i.test(D.act[p.ev][0]);
    doAct('am'); doMeal('lunch');
    if (X && X.mode !== 'coach' && X.when === 'pm') transfer(X);
    doAct('pm');
    if (night){ doMeal('dinner'); now = Math.max(now, 1230); doAct('ev'); go(nightPos(C, k), hotel && hotel[0]); R(now, hotelHtml(), '', {k:'hotel', h:hotel, n:k}); }
    else { if (has('ev')) doAct('ev'); doMeal('dinner'); sleep(); }
  } else if (t === 'flyback' || t === 'flyhome'){
    const late = fl.depBack < '05:00', depM = toMin(fl.depBack) + (late ? 1440 : 0);
    breakfast(' พร้อมเช็กเอาท์'); now = 510; pos = nightPos(C, kp);
    if (has('am')) doAct('am'); if (has('lunch')) doMeal('lunch'); if (has('pm')) doAct('pm'); if (has('dinner')) doMeal('dinner');
    const due = depM - 180; if (now < due - 60) now = due - (road(pos, apOut).min || 30) - 25;
    go(apOut, 'สนามบิน'); R(now, `ถึงสนามบิน เช็กอินเที่ยวบินกลับ${D.cur === 'EUR' || D.cur === 'CHF' || D.cur === 'GBP' ? ' และทำคืนภาษี (VAT Refund)' : ''}`, '', {k:'text'});
    if (now > depM - 150) o.warn.push('เวลาก่อนขึ้นเครื่องน้อยเกินไป ควรตัดกิจกรรมบางช่วง');
    R(fl.depBack, `<b>ออกเดินทางกลับ</b>สู่ประเทศไทย โดย ${esc(air)}${fl.noBack ? ' เที่ยวบินที่ ' + esc(fl.noBack) : ''}${late ? ' (หลังเที่ยงคืน)' : ''}${t === 'flyback' ? '<br>พักค้างคืนบนเครื่องบิน' : ''}`, '', {k:'fly', dir:'back'});
    if (t === 'flyhome') homeRows(R, fl, org);
  } else if (t === 'home') homeRows(R, fl, org);
  if (o.min > 300) o.warn.push(`วันนี้นั่งรถรวม ${dur(o.min)} เกิน 5 ชม. ควรเลือกกิจกรรมที่ใกล้กว่า`);
  return o;
}
function homeRows(R, fl, org){
  R(fl.arrBack.t, `<b>ถึงสนามบินสุวรรณภูมิ</b> กรุงเทพฯ โดยสวัสดิภาพ${org.add ? ` แล้วต่อเที่ยวบินในประเทศสู่${esc(org.n)}` : ''}`, '', {k:'home'});
  R(HM(toMin(fl.arrBack.t) + (org.add ? 180 : 45)), `<b>ส่งลูกค้าที่${esc(org.add ? org.n : 'สนามบิน')}</b> พร้อมความประทับใจ`, '', {k:'home2'});
}
function timeline(i, o){
  o = o || sched(i);
  return o.rows.map(([t,x,c]) => `<div class="t">${t}</div><div class="x ${c}">${x}</div>`).join('');
}
function dayStat(o){
  if (!o.km) return '';
  return `<p class="dstat">เดินทางวันนี้ ~${Math.round(o.km)} กม. · บนรถรวม ${dur(o.min)} · ช่วงยาวสุด ${dur(o.maxLeg)}${o.stops ? ` · <b>แทรกจุดพักแล้ว ${o.stops} จุด</b>` : ''}</p>${o.warn.map(w => `<div class="note bad noprint">${esc(w)}</div>`).join('')}`;
}
function dayCost(i){
  const p = C.plan[i] || {}; let s = 0;
  slotsFor(C.di.types[i], C.flight).forEach(k => {const x = (k === 'lunch' || k === 'dinner') ? C.D.rest[p[k]] : C.D.act[p[k]]; if (x) s += (k === 'lunch' || k === 'dinner') ? x[4] : x[3]});
  return s;
}
const TICON = {
  bus:'<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v2M16 18v2"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/></svg>',
  van:'<svg viewBox="0 0 24 24"><path d="M3 16V8a2 2 0 0 1 2-2h9l5 4h1a1 1 0 0 1 1 1v5z"/><path d="M3 11h18M10 6v5"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/></svg>',
  flight:'<svg viewBox="0 0 24 24"><path d="M10.5 3.5c.8-.8 2.2-.8 3 0s.8 2.2 0 3L11 9l2 9-2 2-4-7-3 3v3l-1.5 1.5L1 17l3-1 3-3-7-4 2-2 9 2z" transform="translate(2 0)"/></svg>',
  train:'<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="14" rx="3"/><path d="M6 10h12M9 21l1.5-4M15 21l-1.5-4"/><circle cx="9" cy="13.5" r=".8"/><circle cx="15" cy="13.5" r=".8"/></svg>',
  boat:'<svg viewBox="0 0 24 24"><path d="M3 15l2 4h14l2-4z"/><path d="M12 3v12M12 4l6 8h-6M2 21c2 1 4 1 6 0s4-1 6 0 4 1 6 0"/></svg>'
};
const TNAME = {bus:'รถโค้ช/รถบัส', van:'รถตู้', flight:'เครื่องบิน', train:'รถไฟ', boat:'เรือ'};
const BOAT_RX = /ล่องเรือ|เรือ|ยอชต์|ล่องแก่ง|cruise|yacht|boat|ferry|abra|sailing|steamer/i;
const vehicle = day => {const tl = C && C.cost ? C.cost.tl : 1, v = day == null ? autoVeh(S.pax + tl) : dayVeh(S, day, S.pax + tl); return v === 'bus' ? 'bus' : 'van'};
const TIMG = {bus:'bus', van:'van', flight:'plane', train:'train', boat:'cruise'};
const tIcon = (k, live) => L.divIcon({className:'tico t-' + k, html:ICO(TIMG[k] || 'bus'), iconSize:live ? [20,20] : [22,22], iconAnchor:live ? [10,10] : [11,11]});
const nearest = (pts, p) => pts.reduce((b, q) => {const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2; return d < b.d ? {d, q} : b}, {d:1e9, q:p}).q;
const DAYC = ['#e63946','#f08c00','#2a9d8f','#3a86ff','#8338ec','#d6336c','#1d7a3a','#b5651d','#0a5c8f','#6c757d','#ff006e','#495057'];
const ROUTE_CACHE = {};
const sameP = (p, q) => p && q && Math.abs(p[0] - q[0]) < 1e-5 && Math.abs(p[1] - q[1]) < 1e-5;
function roadRoute(pts){
  const key = pts.map(p => p.join(',')).join(';');
  if (ROUTE_CACHE[key]) return ROUTE_CACHE[key];
  let use = pts; if (use.length > 25){const st = (use.length - 1) / 24; use = Array.from({length:25}, (x,n) => pts[Math.round(n * st)])}
  const url = 'https://router.project-osrm.org/route/v1/driving/' + use.map(p => p[1].toFixed(5) + ',' + p[0].toFixed(5)).join(';') + '?overview=full&geometries=geojson';
  return ROUTE_CACHE[key] = fetch(url).then(r => r.ok ? r.json() : null).then(j => j && j.routes && j.routes[0] ? j.routes[0].geometry.coordinates.map(c => [c[1], c[0]]) : null).catch(() => null);
}
function arc(a, b){const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], c = [mx - dy * .18, my + dx * .18], out = [];
  for (let t = 0; t <= 1.0001; t += .05) out.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]); return out}
function initMaps(){
  if (typeof L === 'undefined' || !C) return;
  const g = G(C.D.id); if (!g) return;
  document.querySelectorAll('.lmap').forEach(el => {
    if (el._map) return;
    const live = el.dataset.mode === 'live', col = (getComputedStyle(el).getPropertyValue('--b1') || '').trim() || '#0a5c8f';
    el.innerHTML = '';
    const m = L.map(el, {zoomControl:live, dragging:live, scrollWheelZoom:false, doubleClickZoom:live, boxZoom:false, keyboard:false, touchZoom:live, tap:false, zoomSnap:.25});
    el._map = m;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {attribution:'© OpenStreetMap contributors', maxZoom:19, crossOrigin:true}).addTo(m);
    const segs = [], bounds = [];
    C.di.types.forEach((t,i) => sched(i).segs.forEach(x => segs.push(x)));
    const chains = []; let ch = null;
    segs.forEach(x => {
      bounds.push(x.a, x.b);
      if (x.m !== 'road'){ch = null; const ac = arc(x.a, x.b), k = x.m === 'train' ? 'train' : x.m === 'boat' ? 'boat' : 'flight'; L.polyline(ac, {color:x.m === 'train' ? '#444' : (live ? DAYC[x.day % DAYC.length] : col), weight:3, dashArray:'2 9', lineCap:'round'}).addTo(m).bindTooltip(TNAME[k]); L.marker(ac[Math.floor(ac.length / 2)], {icon:tIcon(k, live), zIndexOffset:-100}).addTo(m).bindTooltip(`วันที่ ${x.day + 1} · ${TNAME[k]}${x.from ? ' · ' + esc(x.from) + ' → ' + esc(x.to) : ''}`); return}
      if (ch && ch.day === x.day && sameP(ch.pts[ch.pts.length - 1], x.a)){ch.pts.push(x.b); ch.legs.push(x)} else {ch = {day:x.day, pts:[x.a, x.b], legs:[x]}; chains.push(ch)}
    });
    chains.forEach(c => {
      const color = live ? DAYC[c.day % DAYC.length] : col;
      const line = L.polyline(c.pts, {color, weight:4, opacity:.5, dashArray:'6 6'}).addTo(m);
      if (live) line.bindTooltip('วันที่ ' + (c.day + 1));
      const vk = vehicle(c.day), lens = c.legs.map(x => hav2(x.a, x.b)), tot = lens.reduce((a, b) => a + b, 0);
      const mid = (() => {let acc = 0; for (let n = 0; n < c.legs.length; n++){if (acc + lens[n] >= tot / 2) {const x = c.legs[n], f = lens[n] ? (tot / 2 - acc) / lens[n] : .5; return [x.a[0] + (x.b[0] - x.a[0]) * f, x.a[1] + (x.b[1] - x.a[1]) * f]} acc += lens[n]} return c.pts[0]})();
      const icons = tot > (live ? 3 : 15) ? [L.marker(mid, {icon:tIcon(vk, live), zIndexOffset:-100, interactive:live}).addTo(m).bindTooltip(`วันที่ ${c.day + 1} · ${(((S.dayVeh || {})[c.day] || 'auto') === 'auto' ? TNAME[vk] : VEH_N[S.dayVeh[c.day]])} · ~${Math.round(tot * 1.25)} กม.`)] : [];
      roadRoute(c.pts).then(r => {if (r && m._loaded !== false){line.setLatLngs(r); line.setStyle({dashArray:null, opacity:.9, weight:live ? 5 : 6}); icons.forEach(ic => ic.setLatLng(nearest(r, [ic.getLatLng().lat, ic.getLatLng().lng])))}});
    });
    const seen = [];
    C.di.seq.forEach(c => {if (!seen.includes(c)) seen.push(c)});
    seen.forEach((c,n) => {const ll = g.c[c]; bounds.push(ll); L.marker(ll, {icon:L.divIcon({className:'mk', html:`<b style="background:${live ? '#14212b' : col}">${n + 1}</b><span>${esc(cityEn(C.D, c))}</span>`, iconSize:[34,34], iconAnchor:[17,17]}), zIndexOffset:2000}).addTo(m)});
    const acts = []; C.plan.forEach((p,i) => ['am','pm','ev'].forEach(k => {const a = C.D.act[p[k]]; if (a && g.act && g.act[a[0]] && slotsFor(C.di.types[i], C.flight).includes(k) && !acts.some(x => x.a === a)) acts.push({a, i})}));
    acts.forEach(({a, i}) => {const ll = g.act[a[0]]; bounds.push(ll); if (BOAT_RX.test(a[0])) L.marker(ll, {icon:tIcon('boat', live), zIndexOffset:-50}).addTo(m).bindTooltip(`${live ? 'วันที่ ' + (i + 1) + ': ' : ''}เรือ · ${esc(actEn(a) || a[0])}`); else L.circleMarker(ll, {radius:7, color:'#fff', weight:2, fillColor:live ? DAYC[i % DAYC.length] : '#f4b400', fillOpacity:1}).addTo(m).bindTooltip(`${live ? 'วันที่ ' + (i + 1) + ': ' : ''}${esc(actEn(a) || a[0])}`, {permanent:!live && !!a[7] && !g.c.some(cc => Math.abs(cc[0] - ll[0]) + Math.abs(cc[1] - ll[1]) < .12), direction:ll[1] < (g.c.reduce((x, cc) => x + cc[1], 0) / g.c.length) ? 'left' : 'right', offset:[ll[1] < (g.c.reduce((x, cc) => x + cc[1], 0) / g.c.length) ? -6 : 6, 0], className:'mtt'})});
    [[g.ap, 'สนามบินขาเข้า'], [g.ap2 && !sameP(g.ap2, g.ap) ? g.ap2 : null, 'สนามบินขากลับ']].forEach(([ll, t]) => {if (!ll) return; bounds.push(ll); L.marker(ll, {icon:L.divIcon({className:'mk ap', html:'<b>✈</b>', iconSize:[30,30], iconAnchor:[15,15]})}).addTo(m).bindTooltip(t + ' · ' + esc(C.flight.A.n))});
    if (bounds.length) m.fitBounds(L.latLngBounds(bounds), live ? {padding:[30,30]} : {paddingTopLeft:[40,50], paddingBottomRight:[190,50]});
    setTimeout(() => m.invalidateSize(), 200);
  });
}

function dayTransport(i){
  const di = C.di, t = di.types[i]; if (['departN','home'].includes(t)) return '';
  const heads = S.pax + C.cost.tl, cur = (S.dayVeh || {})[i] || 'auto', av = autoVeh(heads);
  const vs = `<label class="dtr"><span>${ICO(cur === 'auto' ? (av === 'bus' ? 'bus' : 'van') : cur === 'bus' ? 'bus' : 'van', 'sm')} รถประจำวัน</span><select class="inp" data-dveh="${i}">${DAY_VEH.map(([v, n]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${v === 'auto' ? 'อัตโนมัติ: ' + VEH_N[av] + ' ' + Math.ceil(heads / VEH_CAP[av]) + ' คัน' : n + ' × ' + Math.ceil(heads / VEH_CAP[v]) + ' คัน'}</option>`).join('')}</select></label>`;
  let ls = '';
  if (di.change[i] && di.prevCity[i] != null){const k = legKey(C.D, di.prevCity[i], di.dayCity[i]), m = (S.legMode || {})[k] || 'auto', X = interFor(C.D, di.prevCity[i], di.dayCity[i]);
    ls = `<label class="dtr"><span>${ICO(X.mode === 'flight' ? 'plane' : X.mode === 'train' ? 'train' : X.mode === 'boat' ? 'cruise' : 'bus', 'sm')} ย้ายเมือง ${esc(C.D.cities[di.prevCity[i]])} → ${esc(C.D.cities[di.dayCity[i]])}</span><select class="inp" data-leg="${esc(k)}">${LEG_MODES.map(([v, n]) => `<option value="${v}" ${m === v ? 'selected' : ''}>${n}</option>`).join('')}</select><small class="hint">${X.mode === 'coach' ? 'รถ' : X.mode === 'flight' ? 'เครื่องบิน' : X.mode === 'train' ? 'รถไฟ' : 'เรือ'} · ~${dur(X.min)}${X.p ? ' · ~' + fmt(X.p) + ' บ./ท่าน' : ''}</small></label>`}
  return `<div class="dtrs noprint">${vs}${ls}</div>`;
}
function v5(){
  const di = C.di, all = di.types.map((t,i) => sched(i));
  const km = all.reduce((a,o) => a + o.km, 0), mn = all.reduce((a,o) => a + o.min, 0), st = all.reduce((a,o) => a + o.stops, 0), wn = all.reduce((a,o) => a + o.warn.length, 0);
  return `<div class="card">${head(5, 'กำหนดการ & ร้านอาหาร', 'ตั้งแต่นัดพบจนส่งลูกค้าที่สนามบิน · เลือกกิจกรรม ร้านอาหารทุกมื้อ และโรงแรมรายคืนได้ (★ = แนะนำ 3 อันดับแรก)')}
  <div class="kpi ki"><div>${ICO('map')}<small>ระยะทางบนรถทั้งทริป</small><b>~${fmt(km)} กม.</b></div><div>${ICO('alarm')}<small>เวลานั่งรถรวม</small><b>${dur(mn)}</b></div><div>${ICO('coffee')}<small>จุดแวะพักที่แทรกให้</small><b>${st} จุด</b></div><div>${ICO('first-aid')}<small>ข้อควรปรับ</small><b style="color:var(--${wn ? 'bad' : 'ok'})">${wn ? wn + ' รายการ' : 'ไม่มี'}</b></div></div>
  <p class="hint">กติกา: นั่งรถต่อเนื่องไม่เกิน 2 ชม. ถ้าเกินระบบแทรกจุดพักให้อัตโนมัติ · งบอาหารต่อมื้อคำนวณจากสัดส่วนงบในขั้นที่ 2 (มื้อกลางวัน ~${fmt(C.mealB.lunch)} / มื้อค่ำ ~${fmt(C.mealB.dinner)} บ./ท่าน)</p>
  <div class="row noprint"><button class="btn p" data-a="replan">จัดโปรแกรมอัตโนมัติใหม่ (เส้นทางสั้นที่สุด)</button></div></div>
  ${G(C.D.id) ? `<div class="card"><h3>แผนที่เส้นทางทั้งทริป</h3><p class="hint">เส้นสีตามวัน · เส้นทึบ = ถนนจริง · เส้นประ = บิน/รถไฟ · ไอคอนบนเส้น = ยานพาหนะช่วงนั้น (ชี้เพื่อดูว่าจากไหนไปไหน) · หมุดตัวเลข = เมืองที่พัก</p><div class="lmap live" data-mode="live"></div><div class="mlg">${di.types.map((t,i) => `<span><i style="background:${DAYC[i % DAYC.length]}"></i>วันที่ ${i + 1}</span>`).join('')}<span class="tlg">${['bus','van','flight','train','boat'].map(k => `<span class="tico t-${k} sm">${ICO(TIMG[k] || 'bus')}</span>${TNAME[k]}`).join(' ')}</span></div></div>` : ''}
  <div class="card">${di.types.map((t,i) => `<div class="day"><h3>วันที่ ${i + 1} <span class="hint">${thDate(addDays(S.start, i))}</span>${di.dayCity[i] != null ? `<span class="pill">${esc(C.D.cities[di.dayCity[i]])}</span>` : ''}${dayCost(i) ? `<span class="hint">อาหาร+กิจกรรม ${fmt(dayCost(i))} บ./ท่าน</span>` : ''}</h3>${dayTransport(i)}${dayStat(all[i])}<div class="tl">${timeline(i, all[i])}</div></div>`).join('')}</div>`;
}

/* ---------- ขั้นที่ 6 ---------- */
function donut(c){
  const parts = c.cats.filter(x => x.v > 0), tot = parts.reduce((a,x) => a + x.v, 0) || 1, R = 80, L = 2 * Math.PI * R; let off = 0;
  return `<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="สัดส่วนราคาขาย"><g transform="rotate(-90 110 110)">${parts.map(x => {const len = x.v / tot * L, s = `<circle cx="110" cy="110" r="${R}" fill="none" stroke="${CAT_C[x.k]}" stroke-width="34" stroke-dasharray="${len} ${L - len}" stroke-dashoffset="${-off}"/>`; off += len; return s}).join('')}</g><text x="110" y="104" text-anchor="middle" font-size="13" fill="currentColor">กำไร</text><text x="110" y="128" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">${pf(c.margin)}</text></svg>`;
}
function v6(){
  const c = C.cost, f = S.fin, [cls, txt] = status(c, f), mp = minPax(S, C), pax = +S.pax || 1;
  const sens = [['ค่าเงินต่างประเทศแพงขึ้น 5%', {fx:1.05}], ['ตั๋วเครื่องบินแพงขึ้น 10%', {air:1.1}], ['ลูกค้าลดลง 20%', {pax:Math.max(1, Math.round(pax * .8))}], ['ลูกค้าเพิ่มขึ้น 20%', {pax:Math.round(pax * 1.2)}]].map(([n,o]) => {const x = calc(S, C, o); return [n, x.profit, x.margin]});
  const ash = shares(S.alloc, ALLOCS), avail = C.B.avail;
  const actual = {hotel:c.hotel, transport:c.air + c.ground, food:c.food, activity:c.act, other:c.staff + c.visa + c.tips + S.fin.otherPerPax + c.fxb + c.cont};
  const warns = [];
  if (c.profit < 0) warns.push(`ขาดทุน ${fmt(-c.profit)} บาท/ท่าน — ราคาขายควรอย่างน้อย ${fmt(r100(c.be))} บาท หรือลดระดับโรงแรม/ร้านอาหาร`);
  else if (c.margin < f.targetMargin) warns.push(`กำไร ${pf(c.margin)} ต่ำกว่าเป้า ${f.targetMargin}% — ราคาแนะนำ ${fmt(r100(c.tgt))} บาท`);
  if (C.D.peak.includes(+S.start.split('-')[1])) warns.push('เดินทางช่วงไฮซีซัน ราคาตั๋ว/โรงแรมอาจสูงกว่าประมาณการ ควรเช็กราคาจริงและล็อกที่นั่งเร็ว');
  if (C.plan.some((d,i) => [d.am, d.pm, d.ev].some(v => C.D.act[v] && /ชมเกม|IPL|CPBL/.test(C.D.act[v][0])))) warns.push('มีรายการชมการแข่งขัน — ต้องตรวจตารางแข่งจริงและโควตาตั๋วก่อนยืนยันลูกค้า');
  if (C.D.visa.p) warns.push(`วีซ่า: ${C.D.visa.t}`);
  if (num(S.ov.eco) == null) warns.push('ตั๋วเครื่องบินยังเป็นราคาประมาณการ — ใส่ราคาจริงในขั้นที่ 3 เพื่อความแม่นยำ');
  return `<div class="card">${head(6, 'ต้นทุน กำไร และราคาอัปเกรด', 'ตรวจทุกตัวเลขก่อนเสนอขาย เพื่อไม่ให้ขาดทุน')}
  <div class="kpi"><div class="hot"><small>ราคาขาย/ท่าน</small><b>${fmt(c.price)}</b></div><div><small>ต้นทุน/ท่าน</small><b>${fmt(c.cost)}</b></div><div><small>${c.profit >= 0 ? 'กำไร' : 'ขาดทุน'}/ท่าน</small><b style="color:var(--${c.profit >= 0 ? 'ok' : 'bad'})">${fmt(c.profit)}</b></div><div><small>กำไร %</small><b>${pf(c.margin)}</b></div><div><small>รายได้ทั้งกรุ๊ป (${pax} ท่าน)</small><b>${fmt(c.price * pax)}</b></div><div><small>กำไรทั้งกรุ๊ป</small><b style="color:var(--${c.profit >= 0 ? 'ok' : 'bad'})">${fmt(c.profit * pax)}</b></div></div>
  <p style="margin-top:12px"><span class="pill ${cls}">${txt}</span></p>
  ${warns.map(w => `<div class="note ${/ขาดทุน/.test(w) ? 'bad' : ''}">${esc(w)}</div>`).join('')}</div>

  <div class="card"><h3>สัดส่วนราคาขายต่อ 1 ท่าน</h3><div class="donut">${donut(c)}<div class="scroll"><table><thead><tr><th>หมวด</th><th class="n">บาท/ท่าน</th><th class="n">ทั้งกรุ๊ป</th><th class="n">% ราคาขาย</th></tr></thead><tbody>
  ${c.cats.map(x => `<tr><td><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${CAT_C[x.k]};margin-right:6px"></i>${esc(x.n)}</td><td class="n">${fmt(x.v)}</td><td class="n">${fmt(x.v * pax)}</td><td class="n"><b>${pf(pc(x.v, c.price))}</b></td></tr>`).join('')}
  <tr><td><b>รวม = ราคาขาย</b></td><td class="n"><b>${fmt(c.price)}</b></td><td class="n"><b>${fmt(c.price * pax)}</b></td><td class="n"><b>100%</b></td></tr></tbody></table></div></div></div>

  <div class="card"><h3>ค่าใช้จ่ายเพิ่มสำหรับลูกค้า (ราคาขายต่อท่าน)</h3><div class="kpi">
  <div><small>พักเดี่ยว (Single Supplement) ${C.di.nights} คืน</small><b>+${fmt(r100(c.ss))}</b><small>ต้นทุน ${fmt(c.ssCost)}</small></div>
  <div><small>อัปเกรด Business Class</small><b>${c.bizUp != null ? '+' + fmt(r100(c.bizUp)) : 'ไม่มีให้บริการ'}</b><small>${C.flight.A.n}</small></div>
  <div><small>อัปเกรด First Class</small><b>${c.firstUp != null ? '+' + fmt(r100(c.firstUp)) : 'ไม่มีให้บริการ'}</b><small>${c.firstUp != null ? 'ขึ้นกับรุ่นเครื่องบิน/เส้นทาง' : 'ลองสายการบินอื่น'}</small></div>
  <div><small>Business + พักเดี่ยว</small><b>${c.bizUp != null ? '+' + fmt(r100(c.bizUp + c.ss)) : '–'}</b></div></div>
  <div class="scroll" style="margin-top:12px"><table><thead><tr><th>เปรียบเทียบสายการบินแนะนำ</th><th class="n">ชั้นประหยัด</th><th class="n">+ Business</th><th class="n">+ First</th></tr></thead><tbody>${C.FR.rec.map(o => `<tr class="${o.code === C.flight.code ? 'sel' : ''}"><td>${esc(o.A.n)}</td><td class="n">${fmt(o.eco)}</td><td class="n">${o.biz ? '+' + fmt(r100((o.biz - o.eco) * (1 + f.upMarkup / 100))) : '–'}</td><td class="n">${o.first ? '+' + fmt(r100((o.first - o.eco) * (1 + f.upMarkup / 100))) : '–'}</td></tr>`).join('')}</tbody></table></div></div>

  <div class="card"><h3>จุดคุ้มทุน & ความเสี่ยง</h3><div class="kpi"><div><small>ราคาคุ้มทุน/ท่าน</small><b>${fmt(c.be)}</b></div><div><small>ราคาแนะนำ (กำไร ${f.targetMargin}%)</small><b>${fmt(r100(c.tgt))}</b></div><div><small>จำนวนลูกค้าขั้นต่ำที่ไม่ขาดทุน</small><b>${mp ? mp + ' ท่าน' : 'เกิน 200'}</b></div><div><small>หัวหน้าทัวร์</small><b>${c.tl} คน</b></div></div>
  <div class="scroll" style="margin-top:12px"><table><thead><tr><th>ถ้าเกิดเหตุการณ์</th><th class="n">กำไร/ท่าน</th><th class="n">กำไร %</th></tr></thead><tbody>${sens.map(([n,p,m]) => `<tr><td>${n}</td><td class="n" style="color:var(--${p >= 0 ? 'ok' : 'bad'})">${fmt(p)}</td><td class="n">${pf(m)}</td></tr>`).join('')}</tbody></table></div></div>

  <div class="card"><h3>งบที่ตั้งไว้ เทียบกับที่ใช้จริง (ต่อท่าน)</h3><p class="hint">แถบสี = ใช้จริง · เส้นดำ = งบที่ตั้งในขั้นที่ 2</p><div class="bars">${ALLOCS.map(a => {const b = avail * ash[a.k], u = actual[a.k], mx = Math.max(b, u, 1) * 1.15; return `<div class="b"><span>${ICO(ALLOC_ICO[a.k] || 'coins', 'sm')} ${a.n.split(' (')[0]}</span><div class="tr"><span style="width:${u / mx * 100}%;background:${u > b * 1.05 ? 'var(--bad)' : a.c}"></span><em style="left:${b / mx * 100}%"></em></div><span class="hint" style="text-align:right">${fmt(u)} / ${fmt(b)}</span></div>`}).join('')}</div></div>

  <div class="card"><h3>รายละเอียดต้นทุนทุกรายการ (ต่อท่าน)</h3><div class="scroll"><table><thead><tr><th>รายการ</th><th>รายละเอียด</th><th class="n">บาท/ท่าน</th><th class="n">ทั้งกรุ๊ป</th><th class="n">%</th></tr></thead><tbody>
  ${c.lines.map(l => `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${CAT_C[l.cat]};margin-right:6px"></i>${esc(l.n)}</td><td class="hint">${esc(l.d)}</td><td class="n">${fmt(l.v)}</td><td class="n">${fmt(l.v * pax)}</td><td class="n">${pf(pc(l.v, c.price))}</td></tr>`).join('')}
  <tr><td colspan="2"><b>${c.profit >= 0 ? 'กำไร' : 'ขาดทุน'}</b></td><td class="n"><b>${fmt(c.profit)}</b></td><td class="n"><b>${fmt(c.profit * pax)}</b></td><td class="n"><b>${pf(c.margin)}</b></td></tr></tbody></table></div>
  <div class="row noprint" style="margin-top:12px"><button class="btn" data-a="print">พิมพ์ / บันทึก PDF (สำหรับภายใน)</button></div></div>

  <div class="card noprint"><details class="more"><summary>ตั้งค่าการเงินของโปรแกรมนี้ (ภาษี กำไรเป้าหมาย หัวหน้าทัวร์ ฯลฯ)</summary><div class="g3">
  ${FIN_FIELDS.map(([k,n]) => `<div><label class="lbl" for="fin_${k}">${n}</label>${dd('fin_' + k, `data-k="fin.${k}"`, f[k], finOpts(k))}</div>`).join('')}
  <div><label class="lbl"><input type="checkbox" id="fin_tips" data-k="fin.tipsInclude" ${f.tipsInclude ? 'checked' : ''}> รวมค่าทิปในราคาทัวร์</label><label class="lbl"><input type="checkbox" id="fin_foc" data-k="fin.tlFoc" ${f.tlFoc ? 'checked' : ''}> สายการบินให้ตั๋วฟรีหัวหน้าทัวร์ (FOC)</label></div></div></details></div>`;
}

/* ---------- ขั้นที่ 7 ---------- */
function inclusions(){
  const c = C.cost, f = S.fin, D = C.D;
  const inc = [`ตั๋วเครื่องบินไป–กลับ ชั้นประหยัด ${C.flight.A.n}`, ...hotelGroups().map(g => `ที่พัก ${g.h[0]} (${stars(g.h[2])} หรือเทียบเท่า) ${g.n} คืน พักห้องละ 2 ท่าน`),
    `อาหารตามรายการ (เช้า ${C.di.nights} มื้อ กลางวัน ${c.nL} มื้อ ค่ำ ${c.nD} มื้อ)`, 'ค่าเข้าชมและกิจกรรมตามรายการ', `${c.veh}ปรับอากาศตลอดการเดินทาง`, 'ไกด์ท้องถิ่น และหัวหน้าทัวร์ผู้ชำนาญจากประเทศไทย',
    D.visa.p ? `ค่าธรรมเนียมวีซ่า/เข้าประเทศ (${D.visa.t})` : '', 'ประกันการเดินทางระหว่างประเทศ', f.tipsInclude ? 'ค่าทิปไกด์และคนขับรถ' : '', 'ของที่ระลึก ซิมการ์ดอินเทอร์เน็ต น้ำดื่ม', ...Object.entries(S.extras || {}).filter(([id, m]) => m === 'inc' && EXTRA[id]).map(([id]) => EXTRA[id].n)].filter(Boolean);
  const exc = ['ค่าใช้จ่ายส่วนตัว เช่น ค่าโทรศัพท์ มินิบาร์ ซักรีด', 'ค่าน้ำหนักกระเป๋าเกินกำหนดของสายการบิน', f.tipsInclude ? '' : 'ค่าทิปไกด์และคนขับรถ', 'ค่าอาหารและกิจกรรมนอกเหนือรายการ', 'ค่าพักเดี่ยวและค่าอัปเกรดที่นั่ง (ดูตารางราคา)', 'ค่าทำหนังสือเดินทาง'].filter(Boolean);
  return {inc, exc};
}
/* ---------- รูปภาพ: คลังในระบบ + รูปที่ผู้ใช้อัปโหลด (เก็บในเบราว์เซอร์) ---------- */
let UP = {};
const IDB = {db:null,
  open(){return new Promise(r => {try{const q = indexedDB.open('tps-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onsuccess = () => {this.db = q.result; r()}; q.onerror = () => r()}catch(e){r()}})},
  all(){return new Promise(r => {if (!this.db) return r({}); const m = {}; try{const c = this.db.transaction('p').objectStore('p').openCursor(); c.onsuccess = e => {const x = e.target.result; if (x){m[x.key] = x.value; x.continue()} else r(m)}; c.onerror = () => r(m)}catch(e){r(m)}})},
  put(k, v){return new Promise(r => {if (!this.db) return r(); try{const t = this.db.transaction('p', 'readwrite'); v == null ? t.objectStore('p').delete(k) : t.objectStore('p').put(v, k); t.oncomplete = r; t.onerror = r}catch(e){r()}})}
};
const PHO = id => (typeof PHOTOS !== 'undefined' && PHOTOS[id]) || {};
let GEN = {}, BRIEFS = {};
fetch('img/gen/prompts.json?t=' + Date.now()).then(r => r.ok ? r.json() : []).then(a => {(a || []).forEach(x => BRIEFS[x.slot] = x.prompt)}).catch(() => {});
fetch('img/gen/manifest.json?t=' + Date.now()).then(r => r.ok ? r.json() : {}).then(m => {GEN = m || {}; if (Object.keys(GEN).length) render(true)}).catch(() => {});
const genSrc = slot => GEN[slot] || '';
let PRINTING = false;
const PIC_I = {up:'<svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>', gm:'<svg viewBox="0 0 24 24"><path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z"/></svg>', se:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>', re:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/></svg>'};
function pic(slot, list, n, cls = '', label = ''){
  const src = UP[slot] || (list || [])[n] || genSrc(slot);
  return `<figure class="ph ${cls}${src ? '' : ' nf'}" data-slot="${esc(slot)}">${src ? `<img src="${esc(src)}" alt="${esc(label)}" onerror="this.parentNode.classList.add('nf');this.remove()">` : ''}<figcaption>${esc(label)}</figcaption>${!PRINTING ? `<div class="phbs"><button class="phb" data-pick="${esc(slot)}" title="อัปโหลดรูป" aria-label="อัปโหลดรูป">${PIC_I.up}</button>${slot.startsWith('logo') ? '' : `${slot.includes('|hotel|') ? '' : `<button class="phb gm" data-gen="${esc(slot)}" data-label="${esc(label)}" title="สร้างด้วย Gemini" aria-label="สร้างด้วย Gemini">${PIC_I.gm}</button>`}<a class="phb" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent((label + ' ' + (C && C.D ? (DEST_EN[C.D.id] || C.D.destEn || (C.D.citiesEn || [])[0] || '') : '')).trim())}" target="_blank" rel="noopener" title="ค้นหารูป Google" aria-label="ค้นหารูป Google">${PIC_I.se}</a>`}${UP[slot] ? `<button class="phb x" data-unpick="${esc(slot)}" title="ใช้รูปเดิม" aria-label="ใช้รูปเดิม">${PIC_I.re}</button>` : ''}</div>` : ''}</figure>`;
}
const actPics = (D, a) => (PHO(D.id).act || {})[a[0]] || [];
const hotelPics = (D, h) => (PHO(D.id).hotel || {})[h[0]] || [];
const THEMES = {expedition:['#14425c','#f4ead6','#0d2533','#c8963e'], ocean:['#0a5c8f','#e3f0f8','#062f4a','#ffb703'], lime:['#7dbd2c','#eef7dc','#2f5e12','#f4c400'], alpine:['#2f8f5b','#e6f3ea','#173f2a','#f2b134'], sunset:['#ef7d22','#fdf0e1','#6b2f0c','#2a7f62'], royal:['#7b5cc4','#f0ebfa','#2e1d5c','#f2c14e'], arctic:['#1f6f6b','#e3f2f1','#0d3533','#f5c518'], rose:['#c2416b','#fbe9ef','#5a1530','#e0a526']};
const THEME_N = {expedition:'นักผจญภัย', ocean:'ฟ้าทะเล', lime:'เขียวมะนาว', alpine:'เขียวแอลป์', sunset:'ส้มพระอาทิตย์', royal:'ม่วงรอยัล', arctic:'เขียวอาร์กติก', rose:'ชมพูกุหลาบ'};
const MON_EN = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'], DOW_EN = ['SUN','MON','TUE','WED','THU','FRI','SAT'];
const dEN = s => {const d = parse(s); return `${DOW_EN[d.getDay()]} ${d.getDate()} ${MON_EN[d.getMonth()]} ${d.getFullYear()}`};
function rangeEN(a, b){const x = parse(a), y = parse(b); return x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear() ? `${x.getDate()}–${y.getDate()} ${MON_EN[x.getMonth()]} ${x.getFullYear()}` : `${x.getDate()} ${MON_EN[x.getMonth()]} – ${y.getDate()} ${MON_EN[y.getMonth()]} ${y.getFullYear()}`}
const CITY_EN = {spain:['MADRID','BARCELONA'], 'south-india':['BENGALURU','MYSURU'], tokyo:['TOKYO'], osaka:['OSAKA','KYOTO'], seoul:['SEOUL'], uk:['LONDON','MANCHESTER'], italy:['MILAN','ROME'], swiss:['LUCERNE','INTERLAKEN'], paris:['PARIS'], dubai:['DUBAI','ABU DHABI'], taipei:['TAIPEI'], bali:['BALI']};
const cityEn = (D, c) => (D.citiesEn || CITY_EN[D.id] || D.cities.map(x => x.toUpperCase()))[c] || D.cities[c];
function actEn(a){const m = a[0].match(/\(([A-Za-zÀ-ÿ0-9'’.\-&, ]{4,})\)/); if (m) return m[1].trim().toUpperCase(); const l = (a[0].match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’.\- &]{2,}/g) || []).map(x => x.trim()).filter(x => x.length > 2 && !/^(UNESCO|EXCLUSIVE|DO NOT MISSED)$/i.test(x)); return l.length ? l[0].toUpperCase() : ''}
const apOut = short => {const o = S.origin === 'DMK' ? 'DMK' : 'BKK', n = ORIGIN_EN[o]; return short ? n.replace(' AIRPORT', '') : n};
const apDest = (D, c) => {const ia = (D.cityIata || [])[c] || ''; return cityEn(D, c) + (ia ? ' (' + ia + ')' : '')};
function dayTitle(i){
  const {D, di} = C, t = di.types[i], p = C.plan[i] || {}, c = di.dayCity[i];
  if (t === 'departN' || t === 'departD') return t === 'departN' ? apOut() : `${apOut(1)} – ${cityEn(D, di.seq[0])}`;
  if (t === 'home') return apOut();
  const parts = [];
  if (di.change[i]) parts.push(cityEn(D, di.prevCity[i]));
  ['am','pm','ev'].forEach(k => {const a = D.act[p[k]]; if (a && slotsFor(t, C.flight).includes(k)){const e = actEn(a); if (e && parts.length < 4 && !parts.includes(e)) parts.push(e)}});
  if (t === 'flyback' || t === 'flyhome') parts.push(t === 'flyhome' ? apOut(1) : apDest(D, di.dayCity[i]));
  else if (!parts.includes(cityEn(D, c))) parts.push(cityEn(D, c));
  return parts.join(' – ');
}
const FORK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="currentColor"/><path d="M8 5v6a2 2 0 0 0 1.5 1.9V19h1V12.9A2 2 0 0 0 12 11V5h-1v5h-.5V5h-1v5H9V5zm7.5 0c-1.4 0-2.5 1.8-2.5 4.2 0 1.6.7 2.9 1.8 3.4V19h1.2V5z" fill="#fff"/></svg>';
function expList(){
  const {D, di} = C, out = [];
  C.plan.forEach((p,i) => ['am','pm','ev'].forEach(k => {const a = D.act[p[k]]; if (a && slotsFor(di.types[i], C.flight).includes(k) && !out.includes(a)) out.push(a)}));
  const ex = out.filter(a => a[7]); return (ex.length >= 4 ? ex : out).slice(0, 8);
}
function brochureCover(){
  const {D, di} = C, c = C.cost, ph = PHO(D.id), ex = expList(), title = S.coverTitle || (DEST_EN[D.id] || D.n).toUpperCase();
  return `<section class="pg cover">
    <div class="cv-bg">${pic(D.id + '|cover|0', ph.cover, 0, '', D.n)}</div><div class="cv-shade"></div>
    <div class="cv-logos">${pic('logo', [], 0, 'logo', 'โลโก้บริษัท')}${pic('logo2', [], 0, 'logo', 'โลโก้ลูกค้า')}</div>
    <div class="cv-title"><span class="script">${esc(S.script || autoName(S, C).name.split(' ')[0])}</span><h1>${esc(title)}</h1><p class="cv-th">${esc(S.nameTh || '')}</p>${(S.tagline || D.n) !== S.nameTh ? `<p class="cv-tag">${esc(S.tagline || D.n)}</p>` : ''}<span class="cv-date">${rangeEN(S.start, S.end)}</span></div>
    <div class="cv-badge"><b>${di.N}</b> วัน<br><b>${di.nights}</b> คืน</div>${S.tierLabel ? `<div class="cv-tier">${esc(S.tierLabel)}</div>` : ''}
    <div class="cv-hl"><h3>HIGHLIGHT!</h3><ul class="chk">${ex.slice(0,6).map(a => `<li><b>${esc(a[0])}</b>${a[6] ? ' — ' + esc(a[6].length > 90 ? a[6].slice(0, 88) + '…' : a[6]) : ''}</li>`).join('')}</ul></div>
    <div class="cv-pola">${ex.slice(0,3).map((a,n) => pic(D.id + '|act|' + a[0] + '|0', actPics(D, a), 0, 'pola', actEn(a) || a[0])).join('')}</div>
    <div class="cv-foot">${esc(settings.company || 'Tour Program Studio')}${settings.phone ? ' · ' + esc(settings.phone) : ''}${settings.line ? ' · LINE ' + esc(settings.line) : ''}${settings.email ? ' · ' + esc(settings.email) : ''}</div>
  </section>`;
}
function brochureExp(){
  const D = C.D, ex = expList();
  return `<section class="pg exp"><div class="pg-h"><span class="exp-t">EXPERIENCE</span><span class="exp-s">OF THE JOURNEY</span></div>
    <div class="exp-g">${ex.map(a => `<div class="exp-i">${pic(D.id + '|act|' + a[0] + '|0', actPics(D, a), 0, '', a[0])}<div><h4>${esc(a[0])}</h4><p>${esc(a[6] || a[5] || STYLE_C[a[2]].n)}</p></div></div>`).join('')}</div>${foot()}</section>`;
}
function brochureItin(){
  const {D, di} = C, rows = []; let k = 0;
  di.types.forEach((t,i) => {
    const n = C.nightOf[i]; let city = '', nights = '', span = 1;
    if (n != null && (n === 0 || C.nightHotels[n] !== C.nightHotels[n - 1] || di.nightCity[n] !== di.nightCity[n - 1])){
      let m = n; while (m + 1 < di.nights && di.nightCity[m + 1] === di.nightCity[n] && C.nightHotels[m + 1] === C.nightHotels[n]) m++;
      span = m - n + 1; city = cityEn(D, di.nightCity[n]); nights = `${span} NIGHT${span > 1 ? 'S' : ''}`;
      let j = i, cnt = 0; while (j < di.N && cnt < span){ if (C.nightOf[j] != null) cnt++; j++; } span = j - i;
      k = i + span;
    }
    rows.push(`<tr><td class="dn">${i + 1}</td><td>${esc(dayTitle(i))}</td>${n != null && city ? `<td rowspan="${span}" class="ct">${esc(city)}</td><td rowspan="${span}" class="ct">${nights}</td>` : (i >= k ? '<td></td><td></td>' : '')}</tr>`);
  });
  return `<section class="pg itin"><div class="it-hero">${pic(D.id + '|gen|0', PHO(D.id).gen || PHO(D.id).cover, 0, '', D.n)}<h2>ITINERARY</h2></div>
    <table class="it-t"><thead><tr><th>DAY</th><th>DETAILS</th><th>CITY</th><th>NIGHT</th></tr></thead><tbody>${rows.join('')}</tbody></table>
    <p class="it-f">${di.N} วัน ${di.nights} คืน · เดินทางโดย ${esc(C.flight.A.n)}${C.flight.direct ? ' (บินตรง)' : ''} · ${thDate(S.start)} – ${thDate(S.end)}</p>${foot()}</section>`;
}
function brochureMap(){
  const {D, di} = C, g = G(D.id);
  if (!g) return '';
  const pts = [], add = (ll, l, ty) => ll && pts.push({ll, l, ty});
  add(g.ap, 'AIRPORT', 'ap'); di.seq.forEach((c,n) => {if (!pts.some(x => x.ty === 'c' && x.l === cityEn(D, c))) add(g.c[c], cityEn(D, c), 'c')});
  C.plan.forEach((p,i) => ['am','pm','ev'].forEach(k => {const a = D.act[p[k]]; if (a && g.act && g.act[a[0]] && !pts.some(x => x.l === actEn(a))) add(g.act[a[0]], actEn(a) || '', 'a')}));
  if (g.ap2 && g.ap2 !== g.ap) add(g.ap2, 'AIRPORT', 'ap');
  const W = 700, H = 760, P = 70, lat0 = pts.reduce((s,x) => s + x.ll[0], 0) / pts.length, kx = Math.cos(lat0 * Math.PI / 180);
  const xs = pts.map(x => x.ll[1] * kx), ys = pts.map(x => -x.ll[0]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sc = Math.min((W - 2 * P) / ((x1 - x0) || 1), (H - 2 * P) / ((y1 - y0) || 1));
  const X = ll => P + (ll[1] * kx - x0) * sc + ((W - 2 * P) - (x1 - x0) * sc) / 2, Y = ll => P + (-ll[0] - y0) * sc + ((H - 2 * P) - (y1 - y0) * sc) / 2;
  const route = [g.ap, ...di.seq.map(c => g.c[c]), g.ap2 || g.ap].filter(Boolean);
  const totalKm = di.types.reduce((s,t,i) => s + sched(i).km, 0);
  return `<section class="pg map"><div class="pg-h"><span class="exp-t">TRAVEL MAP</span><span class="exp-s">${esc(D.n)}</span></div>
   <div class="lmap" data-mode="print"><svg viewBox="0 0 ${W} ${H}" class="mapsvg" role="img" aria-label="แผนที่เส้นทาง">
    <defs><pattern id="gr" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="currentColor" stroke-opacity=".08"/></pattern></defs>
    <rect x="0" y="0" width="${W}" height="${H}" rx="24" fill="var(--b2)"/><rect x="0" y="0" width="${W}" height="${H}" rx="24" fill="url(#gr)"/>
    <polyline points="${route.map(ll => X(ll).toFixed(1) + ',' + Y(ll).toFixed(1)).join(' ')}" fill="none" stroke="var(--b1)" stroke-width="5" stroke-dasharray="12 9" stroke-linecap="round"/>
    ${(() => {const box = pts.filter(x => x.ty === 'c').map(x => [X(x.ll) - 20, Y(x.ll) - 20, X(x.ll) + 24 + x.l.length * 12, Y(x.ll) + 20]); return pts.filter(x => x.ty === 'a').map(x => {const cx = X(x.ll), cy = Y(x.ll), l = x.l.slice(0, 24); let lab = '';
      for (const [dx, dy] of [[10, -8], [10, 18], [-10 - l.length * 7, -8], [-10 - l.length * 7, 18]]){const b = [cx + dx, cy + dy - 12, cx + dx + l.length * 7.2, cy + dy + 3]; if (l && !box.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])){box.push(b); lab = `<text x="${(cx + dx).toFixed(1)}" y="${(cy + dy).toFixed(1)}" font-size="13" fill="var(--b3)" paint-order="stroke" stroke="#fff" stroke-width="3">${esc(l)}</text>`; break}}
      return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="var(--b4)" stroke="#fff" stroke-width="2"/>${lab}`}).join('')})()}
    ${pts.filter(x => x.ty === 'c').map((x,n) => `<circle cx="${X(x.ll).toFixed(1)}" cy="${Y(x.ll).toFixed(1)}" r="17" fill="var(--b1)" stroke="#fff" stroke-width="3"/><text x="${X(x.ll).toFixed(1)}" y="${(Y(x.ll) + 6).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">${n + 1}</text><text x="${(X(x.ll) + 24).toFixed(1)}" y="${(Y(x.ll) + 6).toFixed(1)}" font-size="20" font-weight="700" fill="var(--b3)" paint-order="stroke" stroke="#fff" stroke-width="4">${esc(x.l)}</text>`).join('')}
    ${pts.filter(x => x.ty === 'ap').map(x => `<text x="${X(x.ll).toFixed(1)}" y="${(Y(x.ll) + 8).toFixed(1)}" text-anchor="middle" font-size="26">✈</text>`).join('')}
   </svg></div>
   <div class="map-f"><span>เมืองที่พัก ${di.seq.length} จุด</span><span>ระยะทางบนรถรวม ~${fmt(totalKm)} กม.</span><span>บินจากกรุงเทพฯ ${esc(C.flight.A.n)}</span></div><div class="map-f tlg">${[vehicle(),'flight','train','boat'].map(k => `<span><span class="tico t-${k} sm">${ICO(TIMG[k] || 'bus')}</span> ${TNAME[k]}</span>`).join('')}</div>${foot()}</section>`;
}
function flightBox(i, items){
  const {D, di, flight:fl} = C, t = di.types[i], rows = [];
  if (t === 'departN' || t === 'departD') rows.push([apOut(1), apDest(D, di.seq[0]), fl.noOut || fl.code, fl.depOut, fl.arrOut.t + (fl.arrOut.d > 0 ? ' [+1]' : '')]);
  items.filter(x => x.k === 'fly2').forEach(x => rows.push([cityEn(D, di.prevCity[i]), cityEn(D, di.dayCity[i]), (x.x.t.match(/\(([A-Z]{2}\s?\d+)\)/) || [])[1] || '–', '', '']));
  if (t === 'flyback' || t === 'flyhome') rows.push([apDest(D, di.dayCity[i]), apOut(1), fl.noBack || fl.code, fl.depBack, fl.arrBack.t + (fl.arrBack.d > 0 ? ' [+1]' : '')]);
  if (!rows.length) return '';
  return `<div class="fbox">${rows.map(r => `<div class="fb"><div class="fr"><b>${esc(r[0])}</b><span class="pl">✈</span><b>${esc(r[1])}</b></div><table><tr><th>เที่ยวบิน</th><th>ออก</th><th>ถึง</th></tr><tr><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr></table></div>`).join('')}<div class="fa">${airLogo(fl.code, 26)}<span>${esc(fl.A.n)}<small>${(AIR_INFO[fl.code] || [''])[0]} ${(AIR_INFO[fl.code] || ['', ''])[1] ? 'สายการบินของ' + AIR_INFO[fl.code][1] : ''}</small></span></div></div>`;
}
const strip = h => String(h).replace(/<button type="button" class="ref[\s\S]*?<\/button>/g, '').replace(/<select[\s\S]*?<\/select>/g, '').replace(/<span class="c">[\s\S]*?<\/span>/g, '').replace(/<span class="hint noprint">[\s\S]*?<\/span>\s*(<span class="pill[^>]*>[\s\S]*?<\/span>)?/g, '').replace(/<br><span class="hint">[^<]*ใช้เวลา[^<]*<\/span>/g, '');
function brochureDay(i){
  const {D, di} = C, o = sched(i), t = di.types[i], k = C.nightOf[i], acts = [];
  let leg = null; const body = [];
  o.rows.forEach(([tm, html, cls, it]) => {
    if (it.k === 'leg'){ leg = it; return; }
    const dist = leg && leg.min ? `<span class="dist">(ระยะทาง ${leg.km < 10 ? leg.km.toFixed(1) : Math.round(leg.km)} กม. / ${dur(leg.min)})</span>` : '';
    if (it.k === 'stop') body.push(`<div class="r stop"><span class="ic">☕</span><p>แวะจุดพักรถ 25 นาที ให้ทุกท่านเข้าห้องน้ำ ยืดเส้นยืดสาย ซื้อของว่าง</p></div>`);
    else if (it.k === 'meal'){
      const lab = it.s === 'breakfast' ? 'เช้า' : it.s === 'lunch' ? 'เที่ยง' : 'ค่ำ';
      const txt = it.s === 'breakfast' ? 'รับประทานอาหารเช้า ณ ห้องอาหารของโรงแรม' + (it.x ? ' <b class="hl">' + esc(it.x.trim()) + ' CHECK OUT</b>'.replace(' พร้อมเช็กเอาท์ CHECK OUT', ' พร้อม CHECK OUT') : '') : `รับประทานอาหาร${it.s === 'lunch' ? 'กลางวัน' : 'ค่ำ'} ณ ${it.r ? (/กรุ๊ป/.test(it.r[0]) ? 'ภัตตาคาร' : '<b class="hl">' + esc(it.r[0]) + '</b>') : 'ภัตตาคาร'} ${dist}`;
      body.push(`<div class="r meal"><span class="fk">${ICO('plate', 'bi')}</span><b class="ml">${lab}</b><p>${txt}</p></div>`);
    } else if (it.k === 'act'){
      if (!it.a) return;
      acts.push(it.a);
      body.push(`<div class="r act"><b class="tm">${it.s === 'am' ? 'เช้า' : it.s === 'pm' ? 'บ่าย' : 'ค่ำ'}</b><div><p><b class="hl">${esc(it.a[0])}</b> ${dist}${it.a[7] ? ' <span class="stamp">EXPERIENCE</span>' : ''}</p>${it.a[6] ? `<p>${esc(it.a[6])}</p>` : it.a[5] ? `<p>${esc(it.a[5])}</p>` : ''}</div></div>`);
    } else if (it.k === 'hotel' || it.k === 'checkin'){ /* แสดงที่ท้ายหน้า */ }
    else body.push(`<div class="r"><b class="tm">${esc(tm)} น.</b><p>${strip(html)} ${it.k === 'text' ? dist : ''}</p></div>`);
    leg = null;
  });
  const heroA = acts.find(a => actPics(D, a).length), gen = PHO(D.id).gen || PHO(D.id).cover || [];
  const hero = heroA ? pic(D.id + '|act|' + heroA[0] + '|0', actPics(D, heroA), 0, 'dhero', heroA[0]) : pic(D.id + '|day|' + i, gen, i % Math.max(gen.length, 1), 'dhero', dayTitle(i));
  const pics = acts.flatMap(a => {const l = actPics(D, a); return (l.length ? l : [null]).slice(0, 3).map((x,n) => ({a, n}))}).filter(x => !(heroA && x.a === heroA && x.n === 0)).slice(0, 4);
  const spx = Object.entries(S.extras || {}).filter(([id, m]) => m === 'inc' && EXTRA[id] && EXTRA[id].sp).map(([id]) => EXTRA[id].sp);
  const special = i === 0 && S.special !== false && (spx.length || settings.specialText) ? `<div class="special"><b>SPECIAL!</b><p>${esc(settings.specialText || `บริการ ${spx.join(' และ ')} สนามบินสุวรรณภูมิ เพื่อพักผ่อนและทานอาหารเบาๆ ก่อนขึ้นเครื่อง`)}</p>${pic('lounge', [LOUNGE_PHOTO], 0, 'sp', 'Lounge')}</div>` : '';
  const stay = k != null ? (() => {const h = C.nightHotels[k]; let a = k, b = k; while (a > 0 && C.nightHotels[a - 1] === h) a--; while (b + 1 < di.nights && C.nightHotels[b + 1] === h) b++; return `<div class="stay">${ICO('bed', 'bi')} ที่พัก : <b>${esc(h[0])}</b> ระดับ ${stars(h[2])} หรือเทียบเท่า ${b > a ? `(${b - a + 1} คืน · คืนที่ ${k + 1} ของรายการ)` : `(คืนที่ ${k + 1} ของรายการ)`}</div>`})() : '';
  return `<section class="pg day"><div class="d-top">${di.N} วัน ${di.nights} คืน : เดินทางโดย ${esc(C.flight.A.n)} ${C.flight.direct ? '<span>(บินตรง)</span>' : ''}</div>
   <div class="d-hero">${hero}<div class="d-head"><div class="d-num">${i + 1}</div><div><div class="d-date">${dEN(addDays(S.start, i))}</div><div class="d-route">${esc(dayTitle(i))}</div></div></div></div>
   ${flightBox(i, o.rows.map(r => r[3]))}${special}
   <div class="d-body">${body.join('')}</div>${stay}
   ${pics.length ? `<div class="film">${pics.map(x => x.a ? pic(D.id + '|act|' + x.a[0] + '|' + x.n, actPics(D, x.a), x.n, '', actEn(x.a) || x.a[0]) : '').join('')}</div>` : ''}${foot()}</section>`;
}
function brochureHotels(){
  const D = C.D, seen = new Set(), list = hotelGroups().filter(g => !seen.has(g.h[0]) && seen.add(g.h[0]));
  return `<section class="pg hot"><div class="pg-h"><span class="exp-t">HOTELS</span><span class="exp-s">ที่พักตลอดการเดินทาง</span></div>${list.map(g => {const l = hotelPics(D, g.h); return `<div class="hb"><div class="hn">${esc(g.h[0])} <small>${stars(g.h[2])} · ${esc(D.cities[g.city])} · ${C.di.nights && list.length ? hotelGroups().filter(x => x.h === g.h).reduce((s,x) => s + x.n, 0) : g.n} คืน</small></div><div class="hg">${[0,1,2].map(n => pic(D.id + '|hotel|' + g.h[0] + '|' + n, l, n, n ? '' : 'big', g.h[0])).join('')}</div></div>`}).join('')}${foot()}</section>`;
}
function brochureFood(){
  const D = C.D, used = [];
  C.plan.forEach(p => ['lunch','dinner'].forEach(k => {const r = D.rest[p[k]]; if (r && !used.includes(r)) used.push(r)}));
  const cells = []; used.forEach(r => {const l = ((PHO(D.id).rest || {})[r[0]]) || (/กรุ๊ป/.test(r[0]) ? GROUP_FOOD_PHOTOS : []); if (l.length) cells.push({slot:D.id + '|rest|' + r[0], l, n:0, cap:r[0]})});
  const pool = FOOD_PHOTOS.slice((hash(D.id) % 6));
  for (let n = 0; cells.length < 8 && n < pool.length; n++) cells.push({slot:D.id + '|food|' + n, l:pool, n, cap:''});
  return `<section class="pg food"><div class="pg-h"><span class="exp-t">ตัวอย่างเมนูอาหาร</span><span class="exp-s">${used.slice(0,4).map(r => esc(r[0])).join(' · ')}</span></div><div class="fg">${cells.slice(0,8).map(c => pic(c.slot, c.l, c.n, '', c.cap)).join('')}</div><p class="it-f">ภาพใช้เพื่อการโฆษณา เมนูจริงขึ้นอยู่กับร้านอาหารและฤดูกาล</p>${foot()}</section>`;
}
function brochurePrice(){
  const c = C.cost, f = S.fin, {inc, exc} = inclusions(), due = addDays(S.start, -f.balanceDays);
  return `<section class="pg price"><div class="pg-h"><span class="exp-t">PRICE</span><span class="exp-s">อัตราค่าบริการและเงื่อนไข</span></div>
   <table class="pt"><tr><td>ราคาต่อท่าน (พักห้องคู่)</td><td>${fmt(c.price)} บาท</td></tr><tr><td>พักเดี่ยว เพิ่ม</td><td>${fmt(r100(c.ss))} บาท</td></tr><tr><td>อัปเกรด Business Class เพิ่ม</td><td>${c.bizUp != null ? fmt(r100(c.bizUp)) + ' บาท' : 'ไม่มีให้บริการ'}</td></tr><tr><td>อัปเกรด First Class เพิ่ม</td><td>${c.firstUp != null ? fmt(r100(c.firstUp)) + ' บาท*' : 'ไม่มีให้บริการ'}</td></tr></table>
   ${(() => {const o = Object.entries(S.extras || {}).filter(([id, m]) => m === 'opt' && EXTRA[id]); return o.length ? `<h3>บริการเสริม (ชำระเพิ่ม)</h3><table class="pt">${o.map(([id]) => {const x = EXTRA[id]; return `<tr><td>${esc(x.n)}</td><td>${fmt(r100(x.p * (1 + f.upMarkup / 100)))} บาท${x.u === 'g' ? '/กรุ๊ป' : ''}</td></tr>`}).join('')}</table>` : ''})()}
   <p class="it-f">ราคาสำหรับคณะ ${S.pax} ท่าน · *ขึ้นกับรุ่นเครื่องบินและที่นั่งว่าง · ราคาอาจเปลี่ยนแปลงตามอัตราแลกเปลี่ยนและภาษีน้ำมัน</p>
   <div class="g2"><div><h3>อัตรานี้รวม</h3><ul class="chk">${inc.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>อัตรานี้ไม่รวม</h3><ul class="xx">${exc.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
   <h3>เงื่อนไขการชำระเงินและยกเลิก</h3><ul class="chk"><li>มัดจำ ${f.depositPct}% (${fmt(r100(c.price * f.depositPct / 100))} บาท/ท่าน) ภายใน 3 วันหลังยืนยันการจอง</li><li>ชำระส่วนที่เหลือภายใน ${thDate(due)} (${f.balanceDays} วันก่อนเดินทาง)</li><li>ยกเลิกก่อนเดินทาง 45 วันขึ้นไป คืนเงินมัดจำหักค่าใช้จ่ายที่เกิดขึ้นจริง / น้อยกว่า 30 วัน ไม่คืนเงิน</li><li>กรณีวีซ่าไม่ผ่าน เก็บค่าใช้จ่ายตามจริง</li></ul>
   ${settings.company ? `<div class="contact"><b>${esc(settings.company)}</b>${settings.phone ? ' · โทร ' + esc(settings.phone) : ''}${settings.line ? ' · LINE ' + esc(settings.line) : ''}${settings.email ? ' · ' + esc(settings.email) : ''}</div>` : ''}${foot()}</section>`;
}
let pgNo = 0;
const foot = () => `<div class="pg-f"><span>${esc(settings.company || S.name || '')}</span><span>${++pgNo}</span></div>`;
function v7(){
  pgNo = 0;
  const th = THEMES[S.theme] || THEMES.expedition;
  const miss = missingSlots().length, I = (d, t) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${t}`;
  return `<div class="card noprint tb7">
    <div class="tb7-row"><div class="tb7-main"><button class="btn p" data-a="print">${I('<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/>', 'พิมพ์ / บันทึก PDF')}</button><button class="btn" data-a="save">${I('<path d="M5 3h11l3 3v15H5zM8 3v5h7M8 14h8"/>', 'บันทึกโปรแกรม')}</button></div>
    <div class="tb7-share"><button class="btn s" data-a="copytext">${I('<path d="M4 5h16v11H8l-4 4z"/>', 'ข้อความ LINE')}</button><button class="btn s" data-a="copylink">${I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', 'คัดลอกลิงก์')}</button></div></div>
    <div class="tb7-photo"><div><b>รูปภาพ</b><span class="hint">ชี้เมาส์ที่รูปใดก็ได้ จะมีไอคอนให้เลือก: ⬆ อัปโหลด · ✦ Gemini สร้าง · 🔍 ค้นหา Google · ↺ ใช้รูปเดิม</span></div>
    <button class="btn s gmb" data-a="genall" ${miss ? '' : 'disabled'}>${I('<path d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z"/>', miss ? `เติมรูปที่ขาดด้วย Gemini (${miss} รูป · ~${fmt(Math.ceil(miss * 2.2))} บาท)` : 'รูปครบทุกช่องแล้ว')}</button></div>
    <div class="tb7-theme"><span class="hint">ธีมสี</span>${Object.keys(THEMES).map(k => `<button class="sw ${S.theme === k ? 'on' : ''}" data-theme="${k}" title="${THEME_N[k]}" aria-label="ธีม ${THEME_N[k]}" style="--c:${THEMES[k][0]}"></button>`).join('')}</div>
    <details class="more"><summary>ปรับข้อความหน้าปก</summary>
    <div class="g3" style="margin-top:8px"><div><label class="lbl" for="b_tier">ระดับแพ็กเกจ</label><select class="inp" id="b_tier" data-k="tierLabel">${['','L','XL','XXL','Premium','VIP'].map(x => `<option value="${x}" ${S.tierLabel === x ? 'selected' : ''}>${x || '— ไม่แสดง —'}</option>`).join('')}</select></div>
    <div><label class="lbl" for="b_script">คำบนปก (ตัวเขียน)</label>${dd('b_script', 'data-k="script"', S.script || '', [['', 'อัตโนมัติ (' + autoName(S, C).name.split(' ')[0] + ')'], ...SCRIPT_OPTS])}</div>
    <div><label class="lbl" for="b_cover">ชื่อใหญ่บนปก</label>${dd('b_cover', 'data-k="coverTitle"', S.coverTitle || '', [['', 'อัตโนมัติ'], ...coverOpts()])}</div></div>
    <label class="lbl" for="b_tag">คำโปรยใต้ชื่อ</label>${dd('b_tag', 'data-k="tagline"', S.tagline || '', [['', 'อัตโนมัติ'], ...tagOpts()])}
    <label class="lbl"><input type="checkbox" data-k="special" ${S.special !== false ? 'checked' : ''}> แสดงกล่อง SPECIAL (บริการพิเศษที่สนามบินที่เลือกไว้ในขั้นที่ 3) ในวันแรก</label>
    </details>
    <p class="hint" style="margin:8px 0 0">ใบนำเสนอนี้สำหรับลูกค้า ไม่แสดงต้นทุนและกำไร · รูปที่เปลี่ยนจะจำไว้ในเบราว์เซอร์นี้</p></div>
    <div class="bro" style="--b1:${th[0]};--b2:${th[1]};--b3:${th[2]};--b4:${th[3]}">${brochureCover()}${brochureExp()}${brochureItin()}${brochureMap()}${C.di.types.map((t,i) => brochureDay(i)).join('')}${brochureHotels()}${brochureFood()}${brochurePrice()}</div>`;
}
const VIEWS = [v1, v2, v3, v4, v5, v6, v7];

/* ---------- บันทึก / โหลด ---------- */
const progs = () => store.get(LS.progs, []);
function saveProg(){
  if (!S.name.trim()){ S.nameAuto = true; render(true); }
  const list = progs(); S.ver = (S.ver || 0) + 1; S.savedAt = new Date().toISOString();
  if (!S.id) S.id = 'p' + Date.now().toString(36);
  const snap = {...JSON.parse(JSON.stringify(S)), summary:{dest:C.D.n, flag:C.D.flag, price:C.cost.price, margin:C.cost.margin, profit:C.cost.profit, days:C.di.N}};
  const i = list.findIndex(p => p.id === S.id); if (i >= 0) list[i] = snap; else list.unshift(snap);
  if (store.set(LS.progs, list)){ render(true); toast(`บันทึกแล้ว: ${S.name} (V${S.ver})`); } else toast('บันทึกไม่สำเร็จ (เบราว์เซอร์ไม่อนุญาต) ลองใช้ "ส่งออกไฟล์"');
}
function listModal(){
  const list = progs();
  modal(`<div class="row" style="justify-content:space-between"><h2>โปรแกรมที่บันทึกไว้ (${list.length})</h2><button class="btn s" data-a="close">ปิด</button></div>
  <div class="row" style="margin:10px 0"><button class="btn s" data-a="export">ส่งออกไฟล์ทั้งหมด (.json)</button><label class="btn s" style="display:inline-flex;align-items:center">นำเข้าไฟล์<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
  ${list.length ? `<div class="scroll"><table><thead><tr><th>โปรแกรม</th><th>ปลายทาง / วันที่</th><th class="n">ราคา</th><th class="n">กำไร</th><th></th></tr></thead><tbody>${list.map(p => {const s = p.summary || {}; return `<tr><td><b>${esc(p.nameTh || '')}</b>${p.nameTh ? '<br>' : ''}<span>${esc(p.name)}</span> <span class="pill">V${p.ver}</span><br><span class="hint">บันทึก ${p.savedAt ? thShort(p.savedAt.slice(0,10)) : ''}</span></td><td>${esc(s.flag || '')} ${esc(s.dest || '')}<br><span class="hint">${thShort(p.start)} · ${s.days || ''} วัน · ${p.pax} ท่าน</span></td><td class="n">${fmt(s.price)}</td><td class="n"><span class="pill ${s.profit < 0 ? 'bad' : s.margin < (p.fin?.targetMargin ?? 15) ? 'warn' : 'ok'}">${pf(s.margin || 0)}</span></td><td><div class="row"><button class="btn s p" data-open="${p.id}">เปิด</button><button class="btn s" data-dup="${p.id}">ทำสำเนา</button><button class="btn s x" data-del="${p.id}">ลบ</button></div></td></tr>`}).join('')}</tbody></table></div>` : '<p class="note">ยังไม่มีโปรแกรมที่บันทึก กด "บันทึกโปรแกรม" ด้านบนเพื่อเก็บโปรแกรมปัจจุบัน</p>'}`);
  $('#imp').onchange = e => {const fl = e.target.files[0]; if (!fl) return; fl.text().then(t => {try{const d = JSON.parse(t), arr = Array.isArray(d) ? d : [d], list = progs(); arr.forEach(p => {if (p && p.destId){const i = list.findIndex(x => x.id === p.id); if (i >= 0) list[i] = p; else list.push(p)}}); store.set(LS.progs, list); listModal(); toast(`นำเข้า ${arr.length} โปรแกรมแล้ว`)}catch(err){toast('ไฟล์ไม่ถูกต้อง')}})};
}
function exportAll(){
  const data = JSON.stringify(progs(), null, 1), name = `TourPrograms_V${APP_VER}_${today()}.json`;
  try{const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type:'application/json'})); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('กำลังดาวน์โหลด ' + name)}catch(e){}
  copy(data, 'คัดลอกข้อมูลทั้งหมดแล้ว (วางเก็บไว้ได้)');
}
function copy(text, msg){
  const ok = () => toast(msg), fb = () => {const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try{document.execCommand('copy'); ok()}catch(e){toast('คัดลอกไม่สำเร็จ')} t.remove()};
  try{navigator.clipboard.writeText(text).then(ok, fb)}catch(e){fb()}
}
function shareLink(){
  const s = {...S}; delete s.savedAt;
  const b = btoa(unescape(encodeURIComponent(JSON.stringify(s))));
  return location.href.split('#')[0] + '#p=' + b;
}
function summaryText(){
  const c = C.cost, D = C.D, di = C.di;
  return `✈️ ${[S.nameTh, S.name].filter(Boolean).join(' | ') || D.n}\n${C.tag}\n${D.flag} ${D.n} ${di.N} วัน ${di.nights} คืน\n📅 ${thDate(S.start)} – ${thDate(S.end)}\n🛫 ${C.flight.A.n}\n🏨 ${hotelGroups().map(g => g.h[0] + ' ' + g.n + ' คืน').join(' / ')}\n\nไฮไลต์:\n${C.plan.flatMap((p,i) => ['am','pm','ev'].map(k => D.act[p[k]]).filter((a,j,arr) => a)).filter((a,i,arr) => arr.indexOf(a) === i).slice(0, 8).map(a => '• ' + a[0]).join('\n')}\n\n💰 ราคา ${fmt(c.price)} บาท/ท่าน (พักคู่)\nพักเดี่ยว +${fmt(r100(c.ss))}${c.bizUp != null ? `\nอัปเกรด Business +${fmt(r100(c.bizUp))}` : ''}${c.firstUp != null ? `\nอัปเกรด First +${fmt(r100(c.firstUp))}` : ''}${settings.company ? `\n\n${settings.company}${settings.phone ? ' โทร ' + settings.phone : ''}${settings.line ? ' LINE ' + settings.line : ''}` : ''}`;
}
function settingsModal(){
  modal(`<div class="row" style="justify-content:space-between"><h2>ตั้งค่า</h2><button class="btn s" data-a="close">ปิด</button></div>
  <h3>ข้อมูลบริษัท (แสดงในใบนำเสนอลูกค้า)</h3><div class="g2">${[['company','ชื่อบริษัท'],['phone','เบอร์โทร'],['line','LINE ID'],['email','อีเมล']].map(([k,n]) => `<div><label class="lbl" for="set_${k}">${n}</label><input class="inp" id="set_${k}" data-set="${k}" value="${esc(settings[k])}"></div>`).join('')}</div>
  <p class="hint">ข้อมูลบริษัทเป็นข้อมูลเฉพาะของคุณ จึงต้องพิมพ์เอง (ครั้งเดียว ระบบจำไว้)</p>
  <h3 style="margin-top:20px">เชื่อมต่อ Gemini (ใช้สร้างรูปเท่านั้น)</h3><p class="hint">ขอคีย์ฟรีได้ที่ <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a> · คีย์จะเก็บไว้เฉพาะในเบราว์เซอร์เครื่องนี้ ไม่ถูกส่งไปที่อื่นนอกจาก Google</p>
  <div class="g3"><div><label class="lbl" for="set_gk">Gemini API Key</label><input class="inp" type="password" autocomplete="off" id="set_gk" data-set="geminiKey" value="${esc(settings.geminiKey || '')}"></div>
  <div><label class="lbl" for="set_gi">รุ่นสร้างรูป</label>${dd('set_gi', 'data-set="geminiImageModel"', settings.geminiImageModel || '', IMG_MODELS)}</div></div>
  <label class="lbl" for="set_sp">ข้อความกล่อง SPECIAL วันแรก</label>${dd('set_sp', 'data-set="specialText"', settings.specialText || '', SPECIAL_OPTS)}
  <h3 style="margin-top:20px">ค่าเริ่มต้นการเงิน (สำหรับโปรแกรมใหม่)</h3><div class="g3">${FIN_FIELDS.map(([k,n]) => `<div><label class="lbl" for="sf_${k}">${n}</label>${dd('sf_' + k, `data-setfin="${k}"`, settings.fin[k], finOpts(k))}</div>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="btn p" data-a="applyfin">ใช้ค่าเหล่านี้กับโปรแกรมที่เปิดอยู่ด้วย</button></div>
  <h3 style="margin-top:20px">ข้อมูลราคา</h3><p class="hint">ราคาตั๋ว โรงแรม ร้านอาหาร และกิจกรรมเป็นค่าประมาณการในระบบ (Version ${APP_VER}) ทุกตัวเลือกมีลิงก์ไปเช็กราคาจริง และมีช่อง "ราคาจริงที่เช็กได้" เพื่อแทนที่ค่าประมาณการ</p>`);
}

/* ---------- เหตุการณ์ ---------- */
function setPath(path, val){
  const ks = path.split('.'); let o = S; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = val;
}
function readVal(el){
  const k = el.dataset.k;
  if (el.type === 'checkbox') return el.checked;
  if (/^(price|pax)$/.test(k)) return Math.max(k === 'pax' ? 1 : 0, +String(el.value).replace(/[^\d.]/g, '') || 0);
  if (/^(styles|alloc|fin)\./.test(k)) return +el.value || 0;
  if (/^ov\./.test(k)) return String(el.value).replace(/[^\d.]/g, '');
  return el.value;
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'ai_prompt'){ S.ai = S.ai || {}; S.ai.prompt = el.value; saveDraft(); return; }
  if (el.dataset.k && el.type === 'range'){
    setPath(el.dataset.k, +el.value);
    const [grp] = el.dataset.k.split('.'), list = grp === 'styles' ? STYLES : ALLOCS, sh = shares(S[grp], list);
    list.forEach(s => {const o = $(`#${grp === 'styles' ? 'o_' : 'oa_'}${s.k}`); if (o) o.textContent = Math.round(sh[s.k] * 100) + '%'});
    C = build(S); C.tag = autoName(S, C).tag; renderSide(); saveDraft();
  } else if (el.dataset.k && el.type !== 'checkbox' && el.tagName !== 'SELECT' && el.type !== 'date'){
    if (el.dataset.k === 'name' || el.dataset.k === 'nameTh') S.nameAuto = false;
    setPath(el.dataset.k, readVal(el)); C = build(S); C.tag = autoName(S, C).tag; renderSide(); saveDraft();
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.dsel){ onDestSel(el.dataset.dsel, el.value); return; }
  if (el.tagName === 'SELECT' && el.value === '__c'){ const inp = document.createElement('input'); inp.className = 'inp'; inp.id = el.id; [...el.attributes].filter(a => a.name.startsWith('data-')).forEach(a => inp.setAttribute(a.name, a.value)); inp.placeholder = 'พิมพ์ค่าที่ต้องการ แล้วกด Enter'; const prev = [...el.options].find(o => o.defaultSelected); inp.value = prev && prev.value !== '__c' ? prev.value : ''; el.replaceWith(inp); inp.focus(); inp.select(); return; }
  if (el.dataset.dveh != null){ S.dayVeh = Object.assign({}, S.dayVeh, {[el.dataset.dveh]:el.value}); render(true); return; }
  if (el.dataset.leg){ S.legMode = Object.assign({}, S.legMode, {[el.dataset.leg]:el.value}); S.dayKey = ''; render(true); return; }
  if (el.dataset.snote){ if (el.value){ S.styleNote = [S.styleNote, el.value].filter(x => (x || '').trim()).join(', '); render(true); } return; }
  if (el.dataset.aib){ S.ai = S.ai || {}; S.ai.b = Object.assign(S.ai.b || {}, {[el.dataset.aib]:el.value}); S.ai.prompt = aiCompose(S.ai.b); render(true); return; }
  if (el.dataset.k === 'name' || el.dataset.k === 'nameTh') S.nameAuto = false;
  if (el.dataset.k){
    const keep = Math.max(0, diffDays(S.start, S.end));
    setPath(el.dataset.k, readVal(el));
    if (el.dataset.k === 'start') S.end = addDays(S.start, keep);
    if (el.dataset.k === 'end' && diffDays(S.start, S.end) < 0) S.end = S.start;
    if (el.dataset.k === 'styles' || /^styles\./.test(el.dataset.k)) S.dayKey = '';
    render(true);
  } else if (el.dataset.slot){
    const [i, s] = el.dataset.slot.split('.'); S.days[+i][s] = +el.value;
    if (s === 'am' && C.D.act[+el.value] && C.D.act[+el.value][4] >= 6) S.days[+i].pm = -2;
    if (s === 'am' && S.days[+i].pm === -2 && !(C.D.act[+el.value] && C.D.act[+el.value][4] >= 6)) S.days[+i].pm = -1;
    render(true);
  } else if (el.dataset.ex){ S.extras = S.extras || {}; if (el.checked) S.extras[el.dataset.ex] = 'inc'; else delete S.extras[el.dataset.ex]; render(true);
  } else if (el.dataset.aiitem != null){ S.ai.sel.items[el.dataset.aiitem] = el.checked; saveDraft(); el.closest('.aii').classList.toggle('on', el.checked);
  } else if (el.dataset.aicity != null){ S.ai.sel.cities[+el.dataset.aicity] = el.checked; render(true);
  } else if (el.dataset.night != null){
    const k = +el.dataset.night, c = C.di.nightCity[k]; S.nightHotel[k] = C.hotels[c] && C.hotels[c][0] === el.value ? null : el.value; render(true);
  } else if (el.dataset.set){ settings[el.dataset.set] = el.value.trim(); if (el.dataset.set === 'geminiKey') MODELS = null; store.set(LS.set, settings); }
  else if (el.dataset.setfin){ settings.fin[el.dataset.setfin] = +el.value || 0; store.set(LS.set, settings); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-a]'); if (!b) return;
  const d = b.dataset;
  if (e.target === $('#modal')) return closeModal();
  if (d.step){ S.step = +d.step; render(); }
  else if (d.dest){ if (S.destId !== d.dest){ S.destId = d.dest; S.flight = null; S.hotelSel = [null,null]; S.split = null; S.ov = {eco:'', biz:'', first:'', dom:'', hotel:['','']}; S.dayKey = ''; } render(true); }
  else if (d.inc){ S[d.inc] = Math.max(d.inc === 'pax' ? 1 : 0, (+S[d.inc] || 0) + +d.v); render(true); }
  else if (d.dur){ S.end = addDays(S.start, +d.dur - 1); render(true); }
  else if (d.ps){ S.styles = {...PRESETS_STYLE[d.ps]}; S.dayKey = ''; render(true); toast('ใช้สไตล์: ' + d.ps); }
  else if (d.pa){ S.alloc = {...PRESETS_ALLOC[d.pa]}; render(true); toast('ใช้สัดส่วนงบ: ' + d.pa); }
  else if (d.fl){ if (S.flight !== d.fl){ S.flight = d.fl; S.ov.eco = S.ov.biz = S.ov.first = ''; } render(true); }
  else if (d.ht != null && d.name){ const c = +d.ht; if (S.hotelSel[c] !== d.name){ S.hotelSel[c] = d.name; S.ov.hotel[c] = ''; } render(true); }
  else if (d.tier){ S.tier = d.tier; S.hotelSel = [null,null]; render(true); }
  else if (d.split != null){ const i = +d.split, v = +d.v, sp = [...C.di.split];
    const others = sp.map((n,k) => k).filter(k => k !== i);
    const o = v > 0 ? others.filter(k => sp[k] > 1).sort((a,b) => sp[b] - sp[a])[0] : (others.find(k => k === i + 1) ?? others[others.length - 1]);
    if (o != null && sp[i] + v >= 1 && sp[o] - v >= 1){ sp[i] += v; sp[o] -= v; S.split = sp; S.dayKey = ''; } render(true); }
  else if (d.rec){ const r = recPrograms().find(x => x.k === d.rec); if (r){ Object.assign(S, {styles:{...r.styles}, alloc:{...r.alloc}, tier:r.tier, hotelSel:[null,null], nightHotel:[], dayKey:'', flight:null, nameAuto:true}); S.ov.eco = S.ov.biz = S.ov.first = ''; S.ov.hotel = ['','','']; render(); toast('ใช้โปรแกรม: ' + r.t); } }
  else if (d.tpl){ ask('โหลดโปรแกรมต้นแบบนี้? (โปรแกรมที่ยังไม่บันทึกจะถูกแทนที่)', () => applyTemplate(d.tpl), 'โหลดโปรแกรม'); }
  else if (d.theme){ S.theme = d.theme; render(true); }
  else if (d.smode){ S.startMode = d.smode; render(true); }
  
  else if (d.pick){ pickPhoto(d.pick); }
  else if (d.unpick){ delete UP[d.unpick]; IDB.put(d.unpick, null); render(true); }
    else if (d.a === 'aicopy'){ const ta = $('#ai_prompt'); S.ai = S.ai || {}; if (ta) S.ai.prompt = ta.value; if (!(S.ai.prompt || '').trim()){toast('กรุณาพิมพ์ความต้องการของทริปก่อน'); return} copy(aiPrompt(), 'คัดลอกคำขอแล้ว วางในแชท Claude แล้วนำคำตอบกลับมากด "วางคำตอบจาก Claude"'); window.open('https://claude.ai/new', '_blank'); }
  else if (d.exm){ S.extras[d.exm] = d.v; render(true); }
  else if (d.ctrip != null){ const t = CTRIPS()[+d.ctrip]; if (t){ S.ai = {prompt:t.prompt || '', json:JSON.parse(JSON.stringify(t.json))}; aiSet(S.ai.json); if (t.sel) Object.assign(S.ai.sel, t.sel); render(true); toast('โหลดโปรแกรมที่ Claude คิดแล้ว เลือกเมือง/สถานที่ แล้วกดสร้างโปรแกรม'); setTimeout(() => document.querySelector('.aires')?.scrollIntoView({behavior:'smooth'}), 60); } }
  else if (d.a === 'aipaste'){ modal(`<h2>วางคำตอบจาก Claude</h2><p class="hint">คัดลอกคำตอบทั้งหมดจาก Claude (ที่เป็น JSON) มาวางในช่องนี้</p><textarea class="inp" id="ai_paste" rows="12"></textarea><div class="row" style="margin-top:12px"><button class="btn p" id="ai_ok">นำเข้า</button><button class="btn" data-a="close">ยกเลิก</button></div>`); $('#ai_ok').onclick = () => {try{aiSet(aiParse($('#ai_paste').value)); closeModal(); render(true); toast('นำเข้าคำแนะนำแล้ว')}catch(e){toast('อ่านคำตอบไม่ได้: ' + e.message)}}; }
  else if (d.a === 'aibuild') aiBuild();
  else if (d.aiper != null){ S.ai.sel.period = +d.aiper; render(true); }
  else if (d.ainight != null){ const i = +d.ainight; S.ai.sel.nights[i] = Math.max(1, Math.min(10, S.ai.sel.nights[i] + +d.v)); render(true); }
  else if (d.a === 'genall') genAll();
  else if (d.gen){ b.closest('.ph')?.classList.add('busy'); (async () => {toast('Gemini กำลังสร้างรูป: ' + d.label); try{if (await genPhoto(d.gen, d.label)){render(true); toast('สร้างรูปแล้ว')} else b.closest('.ph')?.classList.remove('busy')}catch(e){b.closest('.ph')?.classList.remove('busy'); genError(e)}})(); }
  else if (d.a === 'rename'){ S.nameSeed = (S.nameSeed || 0) + 1; S.nameAuto = true; render(true); }
  else if (d.open){ const p = progs().find(x => x.id === d.open); if (p){ S = fix(JSON.parse(JSON.stringify(p))); delete S.summary; closeModal(); render(); toast('เปิดโปรแกรม ' + p.name); } }
  else if (d.dup){ const p = progs().find(x => x.id === d.dup); if (p){ S = fix(JSON.parse(JSON.stringify(p))); delete S.summary; S.id = null; S.ver = 0; S.name = p.name + ' (Copy)'; S.nameTh = (p.nameTh || '') + ' (สำเนา)'; closeModal(); render(); toast('สร้างสำเนาแล้ว อย่าลืมกดบันทึก'); } }
  else if (d.del){ const p = progs().find(x => x.id === d.del); ask(`ลบโปรแกรม "${p ? p.name : ''}" ใช่ไหม? (ลบแล้วกู้คืนไม่ได้)`, () => {store.set(LS.progs, progs().filter(x => x.id !== d.del)); if (S.id === d.del){ S.id = null; S.ver = 0; } listModal(); toast('ลบแล้ว')}, 'ลบ'); }
  else if (d.a === 'close') closeModal();
  else if (d.a === 'save') saveProg();
  else if (d.a === 'export') exportAll();
  else if (d.a === 'replan'){ S.dayKey = ''; render(true); toast('จัดกำหนดการใหม่ตามสไตล์แล้ว'); }
  else if (d.a === 'print'){ try{window.print()}catch(err){toast('พิมพ์ไม่ได้ในหน้านี้ — เปิดจาก GitHub Pages')} }
  else if (d.a === 'copytext') copy(summaryText(), 'คัดลอกข้อความแล้ว วางใน LINE ได้เลย');
  else if (d.a === 'copylink') copy(shareLink(), 'คัดลอกลิงก์โปรแกรมแล้ว เปิดลิงก์นี้ที่เครื่องอื่นได้');
  else if (d.a === 'applyfin'){ S.fin = {...settings.fin}; closeModal(); render(true); toast('ใช้ค่าการเงินใหม่แล้ว'); }
});
$('#modal').addEventListener('click', e => {if (e.target.id === 'modal') closeModal()});
addEventListener('keydown', e => {if (e.key === 'Escape') closeModal()});
$('#btnSave').onclick = saveProg;
$('#btnList').onclick = listModal;
$('#btnSet').onclick = settingsModal;
function resetModal(){
  modal(`<h2>รีเซ็ตค่าที่ตั้งไว้</h2><p>เลือกสิ่งที่ต้องการล้างกลับเป็นค่าเริ่มต้น (ข้อมูลอื่นไม่ถูกลบ)</p>
  <label class="lbl"><input type="checkbox" id="rs_prog" checked> ค่าในโปรแกรมที่กำลังทำ: ปลายทาง ราคา จำนวนคน วันที่ สไตล์ งบ สายการบิน โรงแรม กำหนดการ บริการพิเศษ</label>
  <label class="lbl"><input type="checkbox" id="rs_fin"> ค่าการเงินเริ่มต้น: % กำไรเป้าหมาย ภาษี คอมมิชชัน สำรอง ทิป ฯลฯ</label>
  <label class="lbl"><input type="checkbox" id="rs_view"> การย่อ/ขยายกล่อง และขนาดตัวอักษร</label>
  <div class="note"><b>ไม่ถูกลบ:</b> โปรแกรมที่บันทึกไว้ · รูปที่อัปโหลด/สร้างไว้ · โปรแกรมที่ Claude คิดให้ · ข้อมูลบริษัท · Gemini API Key</div>
  <div class="row" style="margin-top:12px"><button class="btn c" id="rs_ok">รีเซ็ต</button><button class="btn" data-a="close">ยกเลิก</button></div>`);
  $('#rs_ok').onclick = () => {
    if ($('#rs_fin').checked){settings.fin = {...DEFAULT_FIN}; delete settings.specialText; store.set(LS.set, settings)}
    if ($('#rs_view').checked){COL = {}; store.set(COL_KEY, COL); fs = 0; applyFs(); store.set(LS.font, 0)}
    if ($('#rs_prog').checked){S = fix(newState())} else if ($('#rs_fin').checked){S.fin = {...DEFAULT_FIN}}
    closeModal(); render(); toast('รีเซ็ตค่าแล้ว');
  };
}
$('#btnReset').onclick = resetModal;
function fsToggle(){const d = document, el = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement;
  try{if (on){(d.exitFullscreen || d.webkitExitFullscreen).call(d)} else {const r = (el.requestFullscreen || el.webkitRequestFullscreen); if (r) r.call(el, {navigationUI:'hide'}); else toast('อุปกรณ์นี้ไม่รองรับเต็มจอจากเบราว์เซอร์ — ใช้ "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดจากไอคอนแอป จะเต็มจอทันที')}}catch(e){toast('เปิดเต็มจอไม่ได้: ' + e.message)}}
const fsBtn = $('#btnFull'); if (fsBtn){fsBtn.onclick = fsToggle; const upd = () => {const on = document.fullscreenElement || document.webkitFullscreenElement; fsBtn.textContent = on ? '⤡ ออกจากเต็มจอ' : '⤢ เต็มจอ'; document.documentElement.classList.toggle('is-fs', !!on)}; document.addEventListener('fullscreenchange', upd); document.addEventListener('webkitfullscreenchange', upd)}
$('#btnNew').onclick = () => ask('เริ่มโปรแกรมใหม่? (โปรแกรมปัจจุบันที่ยังไม่บันทึกจะหายไป)', () => {S = newState(); render(); toast('เริ่มโปรแกรมใหม่แล้ว')}, 'เริ่มใหม่');
let fs = +store.get(LS.font, 0) || 0;
const applyFs = () => document.documentElement.dataset.fs = fs;
applyFs();
$('#btnFont').onclick = () => {fs = (fs + 1) % 3; applyFs(); store.set(LS.font, fs); toast(['ตัวอักษรปกติ','ตัวอักษรใหญ่','ตัวอักษรใหญ่พิเศษ'][fs])};

function pickPhoto(slot){
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => {const f = inp.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => {const im = new Image(); im.onload = () => {
    const k = Math.min(1, 1400 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const url = cv.toDataURL('image/jpeg', .82); UP[slot] = url; IDB.put(slot, url).then(() => {render(true); toast('เปลี่ยนรูปแล้ว')});
  }; im.src = rd.result}; rd.readAsDataURL(f)};
  inp.click();
}
IDB.open().then(() => IDB.all()).then(m => {UP = m || {}; if (Object.keys(UP).length) render(true)});

/* เปิดจากลิงก์แชร์ */
try{
  const m = location.hash.match(/^#p=(.+)$/);
  if (m){ S = fix(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); S.id = null; S.ver = 0; history.replaceState(null, '', location.pathname); setTimeout(() => toast('เปิดโปรแกรมจากลิงก์แล้ว กดบันทึกเพื่อเก็บไว้'), 300); }
}catch(e){}
render();
}
