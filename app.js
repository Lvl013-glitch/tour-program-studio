/* Tour Program Studio – app.js  (Version 1.0) */
{
const APP_VER = '1.1';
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
const CAT_C = {air:'#4dabf7', hotel:'#0a5c8f', food:'#f08c00', ground:'#74c0fc', act:'#7048e8', staff:'#15aabf', visa:'#868e96', other:'#adb5bd', tax:'#495057', profit:'#2f9e44', loss:'#e03131'};

let settings = Object.assign({company:'', phone:'', line:'', email:'', fin:{...DEFAULT_FIN}}, store.get(LS.set, {}));
settings.fin = Object.assign({...DEFAULT_FIN}, settings.fin);

function newState(){
  const s = addDays(today(), 60);
  return {id:null, ver:0, name:'', origin:'BKK', destId:'spain', custom:{name:'', city2:'', region:'europe'},
    price:260000, pax:30, start:s, end:addDays(s, 7), styles:{...PRESETS_STYLE['สมดุล ครบทุกอย่าง']}, styleNote:'',
    alloc:{...PRESETS_ALLOC['มาตรฐาน']}, flight:null, ov:{eco:'', biz:'', first:'', dom:'', hotel:['','','']}, hotelSel:[null,null], tier:'auto', split:null,
    days:[], dayKey:'', nightHotel:[], nameAuto:true, nameSeed:0, fin:{...settings.fin}, notes:'', step:1, savedAt:null};
}
function fix(st){
  const d = newState();
  for (const k in d) if (st[k] === undefined) st[k] = d[k];
  st.fin = Object.assign({...DEFAULT_FIN}, st.fin);
  st.ov = Object.assign({eco:'', biz:'', first:'', dom:'', hotel:['','','']}, st.ov); delete st.client;
  st.custom = Object.assign({name:'', city2:'', region:'europe'}, st.custom);
  return st;
}
let S = fix(store.get(LS.draft, null) || newState());

/* ---------- ปลายทาง ---------- */
function getDest(st){
  if (st.destId !== 'custom') return DESTS.find(d => d.id === st.destId) || DESTS[0];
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
  const dayCity = [], change = []; let ni = 0, last = seq[0];
  types.forEach((t,i) => {
    if (t === 'departD' || t === 'arrive' || t === 'full'){ const c = nightCity[ni++] ?? last; change[i] = (t === 'full' && c !== last); dayCity[i] = c; last = c; }
    else { dayCity[i] = (t === 'departN' || t === 'home') ? null : last; change[i] = false; }
  });
  return {N, nights, types, minN, warn, split, seq, nightCity, cityNights, dayCity, change, flightNights:(D.out ? 1 : 0) + (D.back ? 1 : 0)};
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
  return D.airlines.map(([code, via, fo, fb]) => {
    const A = AIRLINES[code], direct = via === 'D', h = hash(code + D.id);
    const eco = r100(D.eco * A.pf * sf * (direct ? 1.04 : .97));
    const dur = D.fh + (direct ? 0 : 3 + (h % 30) / 10);
    let depOut = D.out ? ['23:45','00:30','01:15','23:20','00:50'][h % 5] : ['07:30','09:15','10:40','08:20','11:55'][h % 5];
    let depBack = D.back ? ['13:30','21:15','22:30','11:40','19:50'][h % 5] : ['10:30','14:20','16:45','12:15','18:00'][h % 5];
    if (fo) depOut = fo; if (fb) depBack = fb;
    return {code, via, direct, A, eco, biz:A.biz ? r100(eco * A.biz) : 0, first:A.first ? r100(eco * A.first) : 0, dur, depOut, depBack,
      arrOut:addTime(depOut, dur + D.tz), arrBack:addTime(depBack, dur - D.tz)};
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
  const min = km < .4 ? 0 : km <= 5 ? km / 15 * 60 + 5 : km <= 30 ? km / 25 * 60 + 8 : km <= 80 ? km / 45 * 60 + 10 : km / 70 * 60 + 15;
  return {km, min:Math.max(km < .4 ? 0 : 5, Math.round(min / 5) * 5)};
}
const dur = m => {m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h} ชม.${r ? ' ' + r + ' นาที' : ''}` : `${r} นาที`};
const toMin = hm => {const [h,m] = String(hm).split(':').map(Number); return h * 60 + (m || 0)};
const HM = m => {m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60)};
function nightPos(C, k){return k == null ? null : where(C.D, 'h', C.nightHotels[k], C.di.nightCity[k])}
function dayBase(C, i){const n = C.nightOf[i] ?? C.prevNight[i]; return nightPos(C, n) || (G(C.D.id) ? G(C.D.id).c[C.di.dayCity[i] ?? 0] : null)}

function rankActs(C, i, slot){
  const {st, D, di} = C, sh = shares(st.styles, STYLES), city = di.dayCity[i] ?? 0, base = dayBase(C, i);
  const used = new Set(); C.plan.forEach((d,j) => ['am','pm','ev'].forEach(k => {if (!(j === i && k === slot) && d[k] >= 0) used.add(d[k])}));
  const t = C.B.activity / Math.max(C.actSlots, 1);
  const list = D.act.map((a, idx) => ({a, idx})).filter(x => x.a[1] === -1 || x.a[1] === city).map(x => {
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
  const list = D.rest.map((r, idx) => ({r, idx})).filter(x => (x.r[1] === -1 || x.r[1] === city) && x.r[2].includes(L)).map(x => {
    const km = ref ? road(ref, where(D, 'r', x.r, city)).km : 0;
    return {...x, km, s:-Math.abs(Math.log(x.r[4] / Math.max(t, 150))) * 2.2 + x.r[5].split(',').reduce((a,k) => a + (sh[k] || 0), 0) * 3 - Math.min(km / 12, 5)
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
    const cand = D.act.map((a, idx) => ({a, idx, km:base ? road(base, where(D, 'act', a, city)).km : 0})).filter(x => (x.a[1] === -1 || x.a[1] === city) && !used.has(x.idx) && (canLong || x.a[4] < 6) && (x.a[4] >= 6 || x.km < 90));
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
  const fx = o.fx || 1, airM = o.air || 1, org = origin(st);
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
  const vehDay = (heads > 45 ? D.coach * buses : D.coach * sizeF) * fx;
  const landDays = di.types.filter(t => !['departN','home'].includes(t)).length;
  const veh = heads <= 10 ? 'รถตู้' : heads <= 20 ? 'รถมินิบัส' : heads <= 45 ? 'รถโค้ช' : `รถโค้ช ${buses} คัน`;
  const ground = L('ground', `${veh}พร้อมคนขับ ${landDays} วัน`, `${fmt(vehDay)} บาท/วัน ÷ ${pax} คน`, vehDay * landDays / pax);
  const nChg = di.change.filter(Boolean).length, inter = nChg && D.inter.p ? L('ground', D.inter.t, `${nChg} เที่ยว × ${fmt(D.inter.p * fx)} ต่อคน`, D.inter.p * fx * nChg) : 0;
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
  const foreign = hotel + food + act + ground + inter + guideTot / pax;
  const fxb = L('other', 'เผื่อค่าเงินผันผวน', `${f.fxBuffer}% ของค่าใช้จ่ายต่างประเทศ`, foreign * f.fxBuffer / 100);
  const sub = air + hotel + food + act + ground + inter + staff + visa + tips + f.otherPerPax + fxb;
  const cont = L('other', 'สำรองฉุกเฉิน', `${f.contingency}% ของต้นทุน`, sub * f.contingency / 100);
  const cost = sub + cont, price = +st.price || 0;
  const tax = L('tax', 'ภาษี VAT', `${f.tax}% ของราคาขาย`, price * f.tax / 100);
  const comm = (f.commission || f.cardFee) ? L('tax', 'ค่าคอมมิชชัน/ค่าธรรมเนียมบัตร', `${f.commission + f.cardFee}% ของราคาขาย`, price * (f.commission + f.cardFee) / 100) : 0;
  const profit = price - cost - tax - comm;
  const cats = [
    {k:'hotel', n:'ห้องพัก / โรงแรม', v:hotel}, {k:'food', n:'อาหาร', v:food}, {k:'air', n:'ตั๋วเครื่องบิน', v:air},
    {k:'ground', n:'รถ / เดินทางภาคพื้น', v:ground + inter}, {k:'act', n:'กิจกรรม / ค่าเข้าชม', v:act}, {k:'staff', n:'ไกด์ + หัวหน้าทัวร์', v:staff},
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
  const an = autoName(S, C); C.tag = an.tag; if (S.nameAuto !== false) S.name = an.name;
  saveDraft();
  $('#progLabel').textContent = (S.name || 'โปรแกรมยังไม่ได้ตั้งชื่อ') + (S.id ? ` · V${S.ver}` : ' · ยังไม่บันทึก');
  $('#steps').innerHTML = STEPS.map((n,i) => `<button data-step="${i+1}" class="${S.step === i+1 ? 'on' : S.step > i+1 ? 'done' : ''}"><i>${i+1}</i>${n}</button>`).join('');
  const y = scrollY;
  $('#view').innerHTML = VIEWS[S.step - 1]() + navBtns();
  renderSide();
  if (keepScroll) scrollTo(0, y); else scrollTo({top:0});
  $('#steps .on')?.scrollIntoView({block:'nearest', inline:'center'});
}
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
const head = (n, t, p) => `<div class="head"><div class="n">${n}</div><div><h2>${t}</h2><p>${p}</p></div></div>`;
const optList = (rec, rest, cur, label, none) => `${none ? `<option value="-1" ${cur === -1 ? 'selected' : ''}>${none}</option>` : ''}<optgroup label="★ แนะนำ 3 อันดับ">${rec.map(label).join('')}</optgroup>${rest.length ? `<optgroup label="ตัวเลือกอื่นทั้งหมด">${rest.map(label).join('')}</optgroup>` : ''}`;

/* ---------- ตั้งชื่อโปรแกรมอัตโนมัติ ---------- */
const DEST_EN = {spain:'Spain', 'south-india':'South India', tokyo:'Tokyo', osaka:'Kansai', seoul:'Seoul', uk:'England', italy:'Italia', swiss:'Swiss Alps', paris:'Paris', dubai:'Dubai', taipei:'Taipei', bali:'Bali', finland:'Lapland'};
const NAME_W = {wellness:['Serene','Soulful','Zen'], adventure:['Epic','Thrill of','Wild'], shopping:['Chic','Style','Luxe'], football:['Matchday','Golden Goal','Kick-Off'], newera:['Neo','Urban Pulse','Next'], culture:['Heritage','Timeless','Legend of'], food:['Taste of','Gourmet','Feast in'], nature:['Scenic','Wonder','Majestic'], luxury:['Elegant','Royal','Prestige']};
const STYLE_TH = {wellness:'สุขภาพ & สปา', adventure:'ผจญภัย', shopping:'ช้อปปิ้ง', football:'ฟุตบอล', newera:'ไลฟ์สไตล์ใหม่', culture:'วัฒนธรรม', food:'ตะลุยกิน', nature:'ธรรมชาติ', luxury:'ลักชัวรี'};
function autoName(st, X){
  const sh = shares(st.styles, STYLES), top = Object.keys(sh).sort((a,b) => sh[b] - sh[a]);
  const lux = X.hotels.some(h => h && h[2] >= 6) && sh.luxury >= .1;
  const k = lux ? 'luxury' : top[0], w = NAME_W[k][(st.nameSeed || 0) % 3];
  const en = DEST_EN[X.D.id] || (st.custom.name.trim() || 'World');
  const maxS = Math.max(...X.hotels.filter(Boolean).map(h => h[2]));
  return {name:`${w} ${en} ${X.di.N}D${X.di.nights}N`, tag:`${X.D.n} · ${STYLE_TH[top[0]]} + ${STYLE_TH[top[1]]} · ${X.di.N} วัน ${X.di.nights} คืน · โรงแรม ${stars(maxS)}`};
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

/* ---------- ขั้นที่ 1 ---------- */
function v1(){
  const D = C.D, di = C.di, durs = [4,5,6,7,8,9,10,12];
  return `<div class="card">${head(1, 'ข้อมูลทริป', 'ตั้งชื่อ เลือกต้นทาง–ปลายทาง ราคาต่อท่าน จำนวนคน และวันเดินทาง')}
  <label class="lbl" for="f_name">ชื่อโปรแกรม <span class="hint">(ระบบตั้งให้อัตโนมัติตามปลายทางและสไตล์ แก้เองได้)</span></label>
  <div class="row"><input class="inp" id="f_name" data-k="name" value="${esc(S.name)}" style="flex:1 1 260px;font:700 1.2rem Prompt"><button class="btn" data-a="rename">คิดชื่อใหม่</button></div>
  <p class="hint" style="margin:6px 0 0">${esc(C.tag)}</p>
  <label class="lbl" for="f_origin">1. สถานที่ต้นทาง (นัดพบลูกค้า)</label>
  <select class="inp" id="f_origin" data-k="origin">${ORIGINS.map(o => `<option value="${o.id}" ${o.id === S.origin ? 'selected' : ''}>${o.n}${o.add ? ` (+ตั๋วในประเทศ ~${fmt(o.add)} บาท)` : ''}</option>`).join('')}</select>
  <label class="lbl">2. สถานที่ปลายทาง</label>
  <div class="dest">${DESTS.map(d => `<button data-dest="${d.id}" class="${S.destId === d.id ? 'on' : ''}"><span class="f">${d.flag}</span><b>${esc(d.n)}</b><small>${d.out ? 'บินกลางคืน' : 'บินกลางวัน'} ~${d.fh} ชม.</small></button>`).join('')}
  <button data-dest="custom" class="${S.destId === 'custom' ? 'on' : ''}"><span class="f">＋</span><b>ปลายทางอื่นๆ (กำหนดเอง)</b><small>ใช้ราคากลางตามภูมิภาค</small></button></div>
  ${S.destId === 'custom' ? `<div class="g3" style="margin-top:10px"><div><label class="lbl" for="c_name">เมือง/ประเทศหลัก</label><input class="inp" id="c_name" data-k="custom.name" value="${esc(S.custom.name)}" placeholder="เช่น อิสตันบูล ตุรกี"></div>
  <div><label class="lbl" for="c_city2">เมืองที่ 2 (ถ้ามี)</label><input class="inp" id="c_city2" data-k="custom.city2" value="${esc(S.custom.city2)}" placeholder="เช่น คัปปาโดเกีย"></div>
  <div><label class="lbl" for="c_reg">ภูมิภาค</label><select class="inp" id="c_reg" data-k="custom.region">${Object.entries(REGIONS).map(([k,r]) => `<option value="${k}" ${k === S.custom.region ? 'selected' : ''}>${r.n}</option>`).join('')}</select></div></div>` : ''}
  ${D.season ? `<div class="note"><b>ฤดูกาล:</b> ${esc(D.season)}</div>` : ''}
  <div class="g2"><div><label class="lbl" for="f_price">3. ราคาขายต่อท่าน (บาท)</label><div class="stepper"><button data-inc="price" data-v="-5000" aria-label="ลด 5,000">−</button><input class="inp big" id="f_price" data-k="price" inputmode="numeric" value="${fmt(S.price)}" style="max-width:none"><button data-inc="price" data-v="5000" aria-label="เพิ่ม 5,000">+</button></div><p class="hint">กด − / + ทีละ 5,000 บาท หรือพิมพ์ตัวเลขเอง</p></div>
  <div><label class="lbl" for="f_pax">จำนวนลูกค้าในกรุ๊ป (ท่าน)</label><div class="stepper"><button data-inc="pax" data-v="-1" aria-label="ลด 1 ท่าน">−</button><input class="inp" id="f_pax" data-k="pax" inputmode="numeric" value="${S.pax}"><button data-inc="pax" data-v="1" aria-label="เพิ่ม 1 ท่าน">+</button></div><p class="hint">ไม่รวมหัวหน้าทัวร์ (ระบบคิดให้อัตโนมัติ ${C.cost.tl} คน)</p></div></div>
  <label class="lbl">4. ช่วงเวลาเดินทาง</label>
  <div class="g2"><div><label class="hint" for="f_start">วันออกเดินทาง</label><input type="date" class="inp" id="f_start" data-k="start" value="${S.start}"></div><div><label class="hint" for="f_end">วันเดินทางกลับถึงไทย</label><input type="date" class="inp" id="f_end" data-k="end" value="${S.end}"></div></div>
  <div class="row" style="margin-top:10px"><span class="hint">เลือกเร็ว:</span>${durs.map(n => `<button class="chip ${di.N === n ? 'on' : ''}" data-dur="${n}">${n} วัน</button>`).join('')}</div>
  <div class="note"><b>${di.N} วัน ${di.nights} คืน</b> · พักโรงแรม ${di.nights} คืน${di.flightNights ? ` · ค้างบนเครื่องบิน ${di.flightNights} คืน` : ''} · ${thDate(S.start)} – ${thDate(S.end)}</div>
  ${di.warn ? `<div class="note bad">${esc(di.warn)}</div>` : ''}</div>${recCards()}`;
}

/* ---------- ขั้นที่ 2 ---------- */
function v2(){
  const sh = shares(S.styles, STYLES), ash = shares(S.alloc, ALLOCS), B = C.B;
  return `<div class="card">${head(2, 'สไตล์ทริป', 'เลื่อนแถบเพื่อบอกว่าทริปนี้เน้นอะไร ระบบจะจัดกิจกรรมตามสัดส่วนให้อัตโนมัติ')}
  <div class="row">${Object.keys(PRESETS_STYLE).map(k => `<button class="chip" data-ps="${esc(k)}">${esc(k)}</button>`).join('')}</div>
  ${STYLES.map(s => `<div class="sl"><label for="s_${s.k}"><i style="background:${s.c}"></i>${s.n}</label><input type="range" min="0" max="10" id="s_${s.k}" data-k="styles.${s.k}" value="${S.styles[s.k] || 0}"><output id="o_${s.k}">${Math.round(sh[s.k] * 100)}%</output></div>`).join('')}
  <label class="lbl" for="f_snote">สไตล์อื่นๆ ที่ลูกค้าต้องการ (ถ้ามี)</label><textarea class="inp" id="f_snote" data-k="styleNote" rows="2" placeholder="เช่น ไหว้พระ 9 วัด, ถ่ายรูปพรีเวดดิ้ง, ทริปผู้สูงอายุเดินน้อย">${esc(S.styleNote)}</textarea></div>
  <div class="card">${head('฿', 'สัดส่วนงบประมาณ', 'บอกว่าจะใช้เงินกับอะไรมากน้อยแค่ไหน ระบบจะเลือกเที่ยวบิน โรงแรม ร้านอาหาร ให้พอดีงบ')}
  <div class="row">${Object.keys(PRESETS_ALLOC).map(k => `<button class="chip" data-pa="${esc(k)}">${esc(k)}</button>`).join('')}</div>
  ${ALLOCS.map(a => `<div class="sl"><label for="a_${a.k}"><i style="background:${a.c}"></i>${a.n}</label><input type="range" min="0" max="60" id="a_${a.k}" data-k="alloc.${a.k}" value="${S.alloc[a.k] || 0}"><output id="oa_${a.k}">${Math.round(ash[a.k] * 100)}%</output></div>`).join('')}
  <div class="note">งบต้นทุนที่ใช้ได้ต่อท่าน <b>${fmt(B.avail)} บาท</b> (หลังหักกำไรเป้าหมาย ${S.fin.targetMargin}% ภาษีและค่าคอมฯ) → ${ALLOCS.map(a => `${a.n.split(' (')[0]} <b>${fmt(B[a.k])}</b>`).join(' · ')}</div></div>`;
}

/* ---------- ขั้นที่ 3 ---------- */
function flightCard(o, i, sel){
  const c = C.cost, eco = o.eco;
  return `<div class="opt ${sel ? 'on' : ''}">${i != null ? `<span class="rank">แนะนำ ${i + 1}</span>` : ''}
  <h3>${esc(o.A.n)} <small class="hint">${o.code}</small></h3>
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
  ${FR.rest.map(o => `<tr class="${o.code === fl.code ? 'sel' : ''}"><td>${esc(o.A.n)}<br><span class="hint">${flightLinks(S, C, o)}</span></td><td>${o.direct ? 'บินตรง' : 'ต่อ ' + o.via}<br><span class="hint">${Math.round(o.dur)} ชม.</span></td><td class="n">${fmt(o.eco)}</td><td class="n">${o.biz ? fmt(o.biz) : '–'}</td><td class="n">${o.first ? fmt(o.first) : '–'}</td><td><button class="btn s" data-fl="${o.code}">${o.code === fl.code ? '✓' : 'เลือก'}</button></td></tr>`).join('')}</tbody></table></div></details>` : ''}</div>
  <div class="card"><h3>ราคาจริงที่เช็กได้ — ${esc(fl.A.n)}</h3><p class="hint">ถ้าเช็กราคาจริงแล้ว ใส่ตัวเลขด้านล่าง ระบบจะใช้แทนราคาประมาณการทันที (เว้นว่าง = ใช้ราคาประมาณการ)</p>
  <div class="g2">${[['eco','ชั้นประหยัด ไป–กลับ',fl.eco],['biz','Business Class ไป–กลับ',fl.biz],['first','First Class ไป–กลับ',fl.first],['dom','ตั๋วในประเทศ (ถ้าออกจากต่างจังหวัด)',org.add]].map(([k,n,e]) => `<div><label class="lbl" for="ov_${k}">${n}</label><input class="inp" id="ov_${k}" data-k="ov.${k}" inputmode="numeric" value="${esc(S.ov[k])}" placeholder="ประมาณการ ${e ? fmt(e) : '–'}"></div>`).join('')}</div></div>`;
}

/* ---------- ขั้นที่ 4 ---------- */
function hotelCard(h, i, sel, c, nights){
  return `<div class="opt ${sel ? 'on' : ''}">${i != null ? `<span class="rank">แนะนำ ${i + 1}</span>` : ''}<h3>${esc(h[0])}</h3>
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
  <label class="lbl" for="ovh_${c}">ราคาจริงที่เช็กได้ ${esc(cur ? cur[0] : '')} (บาท/ห้อง/คืน)</label><input class="inp" id="ovh_${c}" data-k="ov.hotel.${c}" inputmode="numeric" value="${esc(S.ov.hotel[c])}" placeholder="ประมาณการ ${cur ? fmt(cur[4]) : ''}"></div>` : ''}).join('')}`;
}

/* ---------- ขั้นที่ 5 ---------- */
function hotelGroups(){
  const out = []; C.nightHotels.forEach((h,k) => {if (!h) return; const l = out[out.length - 1]; if (l && l.h === h) l.n++; else out.push({h, n:1, city:C.di.nightCity[k], k})});
  return out;
}
function sched(i){
  const {D, di, flight:fl} = C, t = di.types[i], p = C.plan[i] || {}, org = origin(S), f = S.fin, g = G(D.id);
  const o = {rows:[], km:0, min:0, maxLeg:0, stops:0, warn:[]};
  const R = (m, x, cls = '') => o.rows.push([typeof m === 'number' ? HM(m) : m, x, cls]);
  const city = di.dayCity[i] ?? 0, k = C.nightOf[i], kp = C.prevNight[i], hotel = k != null ? C.nightHotels[k] : null;
  const air = fl.A.n + (fl.direct ? ' (บินตรง)' : ` (ต่อเครื่องที่ ${fl.via})`);
  const apIn = g ? g.ap : null, apOut = g ? (g.ap2 || g.ap) : null;
  const sl = slotsFor(t, fl), has = x => sl.includes(x);
  let pos = null, now = 0;
  const go = (to, label) => {
    const r = road(pos, to); pos = to || pos; if (!r.min) return;
    o.km += r.km; o.min += r.min; o.maxLeg = Math.max(o.maxLeg, r.min);
    R(now, `<span class="leg">นั่งรถ${label ? 'สู่ ' + esc(label) : ''} (${dur(r.min)} / ${r.km < 10 ? r.km.toFixed(1) : Math.round(r.km)} กม.)${r.est ? ' · ประมาณการ' : ''}</span>`, 'lg');
    if (r.min > 120){
      const n = Math.ceil(r.min / 110) - 1, seg = r.min / (n + 1);
      for (let j = 1; j <= n; j++){ R(now + seg * j + 25 * (j - 1), `<span class="stop">แวะจุดพักรถ 25 นาที · เข้าห้องน้ำ ยืดเส้นยืดสาย ซื้อของว่าง${D.stopName ? ' · ' + esc(D.stopName) : ''}</span>`, 'st'); o.stops++; }
      now += 25 * n;
    }
    now += r.min;
  };
  const actHtml = s => {const r = rankActs(C, i, s), v = p[s] ?? -1, a = D.act[v];
    return `<b>${SLOT_N[s]}:</b> ${a ? esc(a[0]) : v === -2 ? 'กิจกรรมต่อเนื่องจากช่วงเช้า' : 'อิสระ / พักผ่อนตามอัธยาศัย'}${a && a[3] ? `<span class="c">${fmt(a[3])} บ./ท่าน</span>` : ''}${a ? `<br><span class="hint">${a[5] ? esc(a[5]) + ' · ' : ''}ใช้เวลา ~${dur(a[4] * 60)}</span>` : ''}
    <select class="inp noprint" data-slot="${i}.${s}" aria-label="เลือก${SLOT_N[s]} วันที่ ${i+1}"><option value="-1" ${v === -1 ? 'selected' : ''}>อิสระ / พักผ่อน</option>${s === 'pm' ? `<option value="-2" ${v === -2 ? 'selected' : ''}>ต่อเนื่องจากช่วงเช้า (กิจกรรมเต็มวัน)</option>` : ''}${optList(r.rec, r.rest, v, x => `<option value="${x.idx}" ${x.idx === v ? 'selected' : ''}>${esc(x.a[0])} · ${STYLE_C[x.a[2]].n.split(' ')[0]} · ${x.a[3] ? fmt(x.a[3]) + ' บ.' : 'ฟรี'} · ห่างที่พัก ${Math.round(x.km)} กม.${r.used.has(x.idx) ? ' (ใช้แล้ว)' : ''}</option>`)}</select>`};
  const restHtml = s => {const r = rankRest(C, i, s), v = p[s] ?? -1, x0 = D.rest[v], bud = C.mealB[s];
    const diff = x0 ? x0[4] - bud : 0, tag = !x0 ? '' : Math.abs(diff) <= bud * .15 ? '<span class="pill ok">พอดีงบ</span>' : diff > 0 ? `<span class="pill warn">เกินงบ +${fmt(diff)}</span>` : `<span class="pill">ต่ำกว่างบ −${fmt(-diff)}</span>`;
    return `<b>${SLOT_N[s]}:</b> ${x0 ? esc(x0[0]) + ` <span class="hint">(${esc(x0[3])})</span>` : 'ไม่ระบุ'}${x0 ? `<span class="c">${fmt(x0[4])} บ./ท่าน</span>` : ''}<br><span class="hint noprint">งบมื้อนี้ ~${fmt(bud)} บ./ท่าน</span> ${tag}
    <select class="inp noprint" data-slot="${i}.${s}" aria-label="เลือกร้าน${SLOT_N[s]} วันที่ ${i+1}">${optList(r.rec, r.rest, v, x => `<option value="${x.idx}" ${x.idx === v ? 'selected' : ''}>${esc(x.r[0])} · ${esc(x.r[3])} · ${fmt(x.r[4])} บ.${x.km >= 1 ? ' · ' + Math.round(x.km) + ' กม.' : ''}</option>`)}</select>`};
  const hotelHtml = () => {const c = di.nightCity[k], H = C.HR[c];
    return `พักค้างคืนที่ <b>${esc(hotel[0])}</b> <span class="hint">(${stars(hotel[2])} หรือเทียบเท่า · ${fmt(C.nightPrice[k])} บ./ห้อง/คืน)</span>
    <select class="inp noprint" data-night="${k}" aria-label="เลือกโรงแรมคืนที่ ${k+1}">${optList(H.rec.map(h => ({h})), H.rest.map(h => ({h})), hotel[0], x => `<option value="${esc(x.h[0])}" ${x.h[0] === hotel[0] ? 'selected' : ''}>${esc(x.h[0])} · ${stars(x.h[2])} · ${fmt(x.h[4])} บ./ห้อง/คืน</option>`)}</select>`};
  const doAct = s => {const v = p[s] ?? -1, a = D.act[v]; if (v === -2) return; if (s === 'ev') now = Math.max(now, 17 * 60); if (a) go(where(D, 'act', a, city), a[0]); R(now, actHtml(s)); if (a) now += a[4] * 60};
  const doMeal = s => {const r = D.rest[p[s]]; now = Math.max(now, s === 'lunch' ? 690 : 1110); if (r) go(where(D, 'r', r, city), r[0]); R(now, restHtml(s)); now += s === 'lunch' ? 75 : 90};
  const checkin = () => {if (!hotel) return; go(nightPos(C, k), hotel[0]); R(now, `เช็กอินเข้าที่พัก <b>${esc(hotel[0])}</b>`); now += 45};
  const sleep = () => {if (!hotel) return; if (now > 1350) o.warn.push('กำหนดการวันนี้เลิกดึกเกิน 22:30 น. ควรลดกิจกรรม'); go(nightPos(C, k), hotel[0]); R(now, hotelHtml())};
  if (t === 'departN' || t === 'departD'){
    const meet = toMin(fl.depOut) - f.meetHours * 60;
    if (org.add) R(meet - (org.h + 1.5) * 60, `นัดพบที่ ${esc(org.n)} เช็กอินเที่ยวบินในประเทศสู่กรุงเทพฯ`);
    R(meet, `<b>นัดพบคณะ</b> ณ ${org.add ? 'สนามบินสุวรรณภูมิ' : esc(org.n)} ชั้น 4 เคาน์เตอร์สายการบิน ${esc(fl.A.n)} เจ้าหน้าที่และหัวหน้าทัวร์คอยต้อนรับ อำนวยความสะดวกด้านเอกสารและสัมภาระ`);
    R(fl.depOut, `<b>ออกเดินทาง</b>สู่${esc(D.cities[di.seq[0]])} โดย ${esc(air)}${t === 'departN' ? (fl.depOut < '12:00' ? ' (หลังเที่ยงคืน = เช้ามืดของวันที่ 2)' : '') + '<br>พักค้างคืนบนเครื่องบิน' : ''}`);
    if (t === 'departD'){
      R(fl.arrOut.t, `<b>ถึงสนามบิน${esc(D.cities[city])}</b> ผ่านพิธีตรวจคนเข้าเมืองและศุลกากร พบไกด์ท้องถิ่น${D.tz ? ` <span class="hint">(เวลาท้องถิ่น${D.tz < 0 ? 'ช้ากว่า' : 'เร็วกว่า'}ไทย ${Math.abs(D.tz)} ชม.)</span>` : ''}`);
      now = toMin(fl.arrOut.t) + 75; pos = apIn; checkin(); if (has('dinner')) doMeal('dinner'); sleep();
    }
  } else if (t === 'arrive'){
    R(fl.arrOut.t, `<b>ถึงสนามบิน${esc(D.cities[city])}</b> ผ่านพิธีตรวจคนเข้าเมืองและศุลกากร พบไกด์ท้องถิ่น${D.tz ? ` <span class="hint">(เวลาท้องถิ่น${D.tz < 0 ? 'ช้ากว่า' : 'เร็วกว่า'}ไทย ${Math.abs(D.tz)} ชม.)</span>` : ''}`);
    now = toMin(fl.arrOut.t) + 75; pos = apIn;
    if (has('am')) doAct('am'); if (has('lunch')) doMeal('lunch'); if (has('pm')) doAct('pm');
    checkin(); doMeal('dinner'); sleep();
  } else if (t === 'full'){
    R('07:00', 'รับประทานอาหารเช้า ณ ห้องอาหารของโรงแรม'); now = 510; pos = nightPos(C, kp);
    if (di.change[i]){
      const mode = g ? g.inter : '';
      if (mode === 'coach'){ R(now, `เช็กเอาท์ ${esc(D.inter.t)}`); go(g.c[city], D.cities[city]); }
      else { R(now, `เช็กเอาท์ ${esc(D.inter.t)}`); now += g ? (g.interMin || 150) + 45 : 180; pos = g ? g.c[city] : null; R(now, `ถึง${esc(D.cities[city])}`); }
    }
    const night = has('ev') && D.act[p.ev] && /แสงเหนือ|Aurora/i.test(D.act[p.ev][0]);
    doAct('am'); doMeal('lunch'); doAct('pm');
    if (night){ doMeal('dinner'); now = Math.max(now, 1230); doAct('ev'); go(nightPos(C, k), hotel && hotel[0]); R(now, hotelHtml()); }
    else { if (has('ev')) doAct('ev'); doMeal('dinner'); sleep(); }
  } else if (t === 'flyback' || t === 'flyhome'){
    R('07:00', 'รับประทานอาหารเช้า ณ ห้องอาหารของโรงแรม พร้อมเช็กเอาท์'); now = 510; pos = nightPos(C, kp);
    if (has('am')) doAct('am'); if (has('lunch')) doMeal('lunch');
    const due = toMin(fl.depBack) - 180; if (now < due - 60) now = due - (road(pos, apOut).min || 30) - 25;
    go(apOut, 'สนามบิน'); R(now, `ถึงสนามบิน เช็กอินเที่ยวบินกลับ${D.cur === 'EUR' || D.cur === 'CHF' || D.cur === 'GBP' ? ' และทำคืนภาษี (VAT Refund)' : ''}`);
    if (now > toMin(fl.depBack) - 150) o.warn.push('เวลาก่อนขึ้นเครื่องน้อยเกินไป ควรตัดกิจกรรมช่วงเช้า');
    R(fl.depBack, `<b>ออกเดินทางกลับ</b>สู่ประเทศไทย โดย ${esc(air)}${t === 'flyback' ? '<br>พักค้างคืนบนเครื่องบิน' : ''}`);
    if (t === 'flyhome') homeRows(R, fl, org);
  } else if (t === 'home') homeRows(R, fl, org);
  if (o.min > 300) o.warn.push(`วันนี้นั่งรถรวม ${dur(o.min)} เกิน 5 ชม. ควรเลือกกิจกรรมที่ใกล้กว่า`);
  return o;
}
function homeRows(R, fl, org){
  R(fl.arrBack.t, `<b>ถึงสนามบินสุวรรณภูมิ</b> โดยสวัสดิภาพ${org.add ? ` แล้วต่อเที่ยวบินในประเทศสู่${esc(org.n)}` : ''}`);
  R(HM(toMin(fl.arrBack.t) + (org.add ? 180 : 45)), `<b>ส่งลูกค้าที่${esc(org.add ? org.n : 'สนามบิน')}</b> พร้อมความประทับใจ`);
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
function v5(){
  const di = C.di, all = di.types.map((t,i) => sched(i));
  const km = all.reduce((a,o) => a + o.km, 0), mn = all.reduce((a,o) => a + o.min, 0), st = all.reduce((a,o) => a + o.stops, 0), wn = all.reduce((a,o) => a + o.warn.length, 0);
  return `<div class="card">${head(5, 'กำหนดการ & ร้านอาหาร', 'ตั้งแต่นัดพบจนส่งลูกค้าที่สนามบิน · เลือกกิจกรรม ร้านอาหารทุกมื้อ และโรงแรมรายคืนได้ (★ = แนะนำ 3 อันดับแรก)')}
  <div class="kpi"><div><small>ระยะทางบนรถทั้งทริป</small><b>~${fmt(km)} กม.</b></div><div><small>เวลานั่งรถรวม</small><b>${dur(mn)}</b></div><div><small>จุดแวะพักที่แทรกให้</small><b>${st} จุด</b></div><div><small>ข้อควรปรับ</small><b style="color:var(--${wn ? 'bad' : 'ok'})">${wn ? wn + ' รายการ' : 'ไม่มี'}</b></div></div>
  <p class="hint">กติกา: นั่งรถต่อเนื่องไม่เกิน 2 ชม. ถ้าเกินระบบแทรกจุดพักให้อัตโนมัติ · งบอาหารต่อมื้อคำนวณจากสัดส่วนงบในขั้นที่ 2 (มื้อกลางวัน ~${fmt(C.mealB.lunch)} / มื้อค่ำ ~${fmt(C.mealB.dinner)} บ./ท่าน)</p>
  <div class="row noprint"><button class="btn p" data-a="replan">จัดโปรแกรมอัตโนมัติใหม่ (เส้นทางสั้นที่สุด)</button></div></div>
  <div class="card">${di.types.map((t,i) => `<div class="day"><h3>วันที่ ${i + 1} <span class="hint">${thDate(addDays(S.start, i))}</span>${di.dayCity[i] != null ? `<span class="pill">${esc(C.D.cities[di.dayCity[i]])}</span>` : ''}${dayCost(i) ? `<span class="hint">อาหาร+กิจกรรม ${fmt(dayCost(i))} บ./ท่าน</span>` : ''}</h3>${dayStat(all[i])}<div class="tl">${timeline(i, all[i])}</div></div>`).join('')}</div>`;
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

  <div class="card"><h3>งบที่ตั้งไว้ เทียบกับที่ใช้จริง (ต่อท่าน)</h3><p class="hint">แถบสี = ใช้จริง · เส้นดำ = งบที่ตั้งในขั้นที่ 2</p><div class="bars">${ALLOCS.map(a => {const b = avail * ash[a.k], u = actual[a.k], mx = Math.max(b, u, 1) * 1.15; return `<div class="b"><span>${a.n.split(' (')[0]}</span><div class="tr"><span style="width:${u / mx * 100}%;background:${u > b * 1.05 ? 'var(--bad)' : a.c}"></span><em style="left:${b / mx * 100}%"></em></div><span class="hint" style="text-align:right">${fmt(u)} / ${fmt(b)}</span></div>`}).join('')}</div></div>

  <div class="card"><h3>รายละเอียดต้นทุนทุกรายการ (ต่อท่าน)</h3><div class="scroll"><table><thead><tr><th>รายการ</th><th>รายละเอียด</th><th class="n">บาท/ท่าน</th><th class="n">ทั้งกรุ๊ป</th><th class="n">%</th></tr></thead><tbody>
  ${c.lines.map(l => `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${CAT_C[l.cat]};margin-right:6px"></i>${esc(l.n)}</td><td class="hint">${esc(l.d)}</td><td class="n">${fmt(l.v)}</td><td class="n">${fmt(l.v * pax)}</td><td class="n">${pf(pc(l.v, c.price))}</td></tr>`).join('')}
  <tr><td colspan="2"><b>${c.profit >= 0 ? 'กำไร' : 'ขาดทุน'}</b></td><td class="n"><b>${fmt(c.profit)}</b></td><td class="n"><b>${fmt(c.profit * pax)}</b></td><td class="n"><b>${pf(c.margin)}</b></td></tr></tbody></table></div>
  <div class="row noprint" style="margin-top:12px"><button class="btn" data-a="print">พิมพ์ / บันทึก PDF (สำหรับภายใน)</button></div></div>

  <div class="card noprint"><details class="more"><summary>ตั้งค่าการเงินของโปรแกรมนี้ (ภาษี กำไรเป้าหมาย หัวหน้าทัวร์ ฯลฯ)</summary><div class="g3">
  ${FIN_FIELDS.map(([k,n]) => `<div><label class="lbl" for="fin_${k}">${n}</label><input class="inp" id="fin_${k}" data-k="fin.${k}" inputmode="decimal" value="${f[k]}"></div>`).join('')}
  <div><label class="lbl"><input type="checkbox" id="fin_tips" data-k="fin.tipsInclude" ${f.tipsInclude ? 'checked' : ''}> รวมค่าทิปในราคาทัวร์</label><label class="lbl"><input type="checkbox" id="fin_foc" data-k="fin.tlFoc" ${f.tlFoc ? 'checked' : ''}> สายการบินให้ตั๋วฟรีหัวหน้าทัวร์ (FOC)</label></div></div></details></div>`;
}

/* ---------- ขั้นที่ 7 ---------- */
function inclusions(){
  const c = C.cost, f = S.fin, D = C.D;
  const inc = [`ตั๋วเครื่องบินไป–กลับ ชั้นประหยัด ${C.flight.A.n}`, ...hotelGroups().map(g => `ที่พัก ${g.h[0]} (${stars(g.h[2])} หรือเทียบเท่า) ${g.n} คืน พักห้องละ 2 ท่าน`),
    `อาหารตามรายการ (เช้า ${C.di.nights} มื้อ กลางวัน ${c.nL} มื้อ ค่ำ ${c.nD} มื้อ)`, 'ค่าเข้าชมและกิจกรรมตามรายการ', `${c.veh}ปรับอากาศตลอดการเดินทาง`, 'ไกด์ท้องถิ่น และหัวหน้าทัวร์ผู้ชำนาญจากประเทศไทย',
    D.visa.p ? `ค่าธรรมเนียมวีซ่า/เข้าประเทศ (${D.visa.t})` : '', 'ประกันการเดินทางระหว่างประเทศ', f.tipsInclude ? 'ค่าทิปไกด์และคนขับรถ' : '', 'ของที่ระลึก ซิมการ์ดอินเทอร์เน็ต น้ำดื่ม'].filter(Boolean);
  const exc = ['ค่าใช้จ่ายส่วนตัว เช่น ค่าโทรศัพท์ มินิบาร์ ซักรีด', 'ค่าน้ำหนักกระเป๋าเกินกำหนดของสายการบิน', f.tipsInclude ? '' : 'ค่าทิปไกด์และคนขับรถ', 'ค่าอาหารและกิจกรรมนอกเหนือรายการ', 'ค่าพักเดี่ยวและค่าอัปเกรดที่นั่ง (ดูตารางราคา)', 'ค่าทำหนังสือเดินทาง'].filter(Boolean);
  return {inc, exc};
}
function v7(){
  const c = C.cost, D = C.D, di = C.di, f = S.fin, {inc, exc} = inclusions();
  const hl = []; C.plan.forEach((p,i) => ['am','pm','ev'].forEach(k => {const a = D.act[p[k]]; if (a && slotsFor(di.types[i], C.flight).includes(k) && !hl.includes(a)) hl.push(a)}));
  const due = addDays(S.start, -f.balanceDays);
  return `<div class="card noprint"><div class="row"><button class="btn p" data-a="print">พิมพ์ / บันทึกเป็น PDF</button><button class="btn" data-a="copytext">คัดลอกข้อความสรุป (ส่ง LINE)</button><button class="btn" data-a="copylink">คัดลอกลิงก์โปรแกรม</button><button class="btn c" data-a="save">บันทึกโปรแกรม</button></div><p class="hint">หน้านี้คือเอกสารสำหรับลูกค้า ไม่แสดงต้นทุนและกำไร</p></div>
  <article class="client"><div class="hero"><img src="img/dest-${D.id}.jpg" alt="" onerror="this.remove()"><div class="ov"><p>${esc(C.tag)}</p><h1>${esc(S.name || D.n)}</h1><p>${esc(D.flag)} ${esc(D.n)} · ${di.N} วัน ${di.nights} คืน · ${thDate(S.start)} – ${thDate(S.end)}</p></div></div>
  <div class="cbody">
  <h2>ไฮไลต์ของทริป</h2><div class="hl">${hl.slice(0, 8).map(a => `<div><b>${esc(a[0])}</b><br><span class="hint">${esc(STYLE_C[a[2]].n)}</span></div>`).join('')}</div>
  ${S.styleNote ? `<p><b>ความต้องการพิเศษ:</b> ${esc(S.styleNote)}</p>` : ''}
  <h2>เที่ยวบิน</h2><p>${esc(C.flight.A.n)} · ${C.flight.direct ? 'บินตรง' : 'ต่อเครื่องที่ ' + C.flight.via}<br>ขาไป ${thShort(S.start)} ออก ${C.flight.depOut} ถึง ${C.flight.arrOut.t} (เวลาท้องถิ่น)<br>ขากลับ ออก ${C.flight.depBack} ถึงไทย ${C.flight.arrBack.t}</p>
  <h2>ที่พัก</h2><ul>${hotelGroups().map(g => `<li><b>${esc(g.h[0])}</b> (${stars(g.h[2])} หรือเทียบเท่า) · ${esc(D.cities[g.city])} ${g.n} คืน · เช็กอิน ${thShort(addDays(S.start, C.nightOf.indexOf(g.k)))}</li>`).join('')}</ul>
  <h2>กำหนดการเดินทาง</h2>${di.types.map((t,i) => `<div class="day"><h3>วันที่ ${i + 1} <span class="hint">${thDate(addDays(S.start, i))}</span></h3><div class="tl">${timeline(i).replace(/<span class="hint noprint">[\s\S]*?<\/span> (<span class="pill[^>]*>[\s\S]*?<\/span>)?/g, '').replace(/<select[\s\S]*?<\/select>/g, '').replace(/<span class="c">[\s\S]*?<\/span>/g, '')}</div></div>`).join('')}
  <h2>อัตราค่าบริการ</h2><div class="scroll"><table class="ptab"><tbody>
  <tr><td>ราคาต่อท่าน (พักห้องคู่)</td><td class="n">${fmt(c.price)} บาท</td></tr>
  <tr><td>พักเดี่ยว เพิ่ม</td><td class="n">${fmt(r100(c.ss))} บาท</td></tr>
  <tr><td>อัปเกรดตั๋วเครื่องบิน Business Class เพิ่ม</td><td class="n">${c.bizUp != null ? fmt(r100(c.bizUp)) + ' บาท' : 'ไม่มีให้บริการ'}</td></tr>
  <tr><td>อัปเกรดตั๋วเครื่องบิน First Class เพิ่ม</td><td class="n">${c.firstUp != null ? fmt(r100(c.firstUp)) + ' บาท*' : 'ไม่มีให้บริการ'}</td></tr></tbody></table></div>
  <p class="hint">ราคาสำหรับคณะ ${S.pax} ท่าน · *ขึ้นกับรุ่นเครื่องบินและที่นั่งว่าง · ราคาอาจเปลี่ยนแปลงตามอัตราแลกเปลี่ยนและภาษีน้ำมัน</p>
  <div class="g2"><div><h2>อัตรานี้รวม</h2><ul>${inc.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h2>อัตรานี้ไม่รวม</h2><ul>${exc.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
  <h2>เงื่อนไขการชำระเงินและยกเลิก</h2><ul><li>มัดจำ ${f.depositPct}% (${fmt(r100(c.price * f.depositPct / 100))} บาท/ท่าน) ภายใน 3 วันหลังยืนยันการจอง</li><li>ชำระส่วนที่เหลือภายใน ${thDate(due)} (${f.balanceDays} วันก่อนเดินทาง)</li><li>ยกเลิกก่อนเดินทาง 45 วันขึ้นไป คืนเงินมัดจำหักค่าใช้จ่ายที่เกิดขึ้นจริง / น้อยกว่า 30 วัน ไม่คืนเงิน</li><li>กรณีวีซ่าไม่ผ่าน เก็บค่าใช้จ่ายตามจริง (ค่าวีซ่า ค่าตั๋วที่ออกแล้ว)</li></ul>
  ${settings.company ? `<h2>ติดต่อ</h2><p><b>${esc(settings.company)}</b>${settings.phone ? ` · โทร ${esc(settings.phone)}` : ''}${settings.line ? ` · LINE ${esc(settings.line)}` : ''}${settings.email ? ` · ${esc(settings.email)}` : ''}</p>` : ''}
  </div></article>`;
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
  ${list.length ? `<div class="scroll"><table><thead><tr><th>โปรแกรม</th><th>ปลายทาง / วันที่</th><th class="n">ราคา</th><th class="n">กำไร</th><th></th></tr></thead><tbody>${list.map(p => {const s = p.summary || {}; return `<tr><td><b>${esc(p.name)}</b> <span class="pill">V${p.ver}</span><br><span class="hint">บันทึก ${p.savedAt ? thShort(p.savedAt.slice(0,10)) : ''}</span></td><td>${esc(s.flag || '')} ${esc(s.dest || '')}<br><span class="hint">${thShort(p.start)} · ${s.days || ''} วัน · ${p.pax} ท่าน</span></td><td class="n">${fmt(s.price)}</td><td class="n"><span class="pill ${s.profit < 0 ? 'bad' : s.margin < (p.fin?.targetMargin ?? 15) ? 'warn' : 'ok'}">${pf(s.margin || 0)}</span></td><td><div class="row"><button class="btn s p" data-open="${p.id}">เปิด</button><button class="btn s" data-dup="${p.id}">ทำสำเนา</button><button class="btn s x" data-del="${p.id}">ลบ</button></div></td></tr>`}).join('')}</tbody></table></div>` : '<p class="note">ยังไม่มีโปรแกรมที่บันทึก กด "บันทึกโปรแกรม" ด้านบนเพื่อเก็บโปรแกรมปัจจุบัน</p>'}`);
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
  return `✈️ ${S.name || D.n}\n${C.tag}\n${D.flag} ${D.n} ${di.N} วัน ${di.nights} คืน\n📅 ${thDate(S.start)} – ${thDate(S.end)}\n🛫 ${C.flight.A.n}\n🏨 ${hotelGroups().map(g => g.h[0] + ' ' + g.n + ' คืน').join(' / ')}\n\nไฮไลต์:\n${C.plan.flatMap((p,i) => ['am','pm','ev'].map(k => D.act[p[k]]).filter((a,j,arr) => a)).filter((a,i,arr) => arr.indexOf(a) === i).slice(0, 8).map(a => '• ' + a[0]).join('\n')}\n\n💰 ราคา ${fmt(c.price)} บาท/ท่าน (พักคู่)\nพักเดี่ยว +${fmt(r100(c.ss))}${c.bizUp != null ? `\nอัปเกรด Business +${fmt(r100(c.bizUp))}` : ''}${c.firstUp != null ? `\nอัปเกรด First +${fmt(r100(c.firstUp))}` : ''}${settings.company ? `\n\n${settings.company}${settings.phone ? ' โทร ' + settings.phone : ''}${settings.line ? ' LINE ' + settings.line : ''}` : ''}`;
}
function settingsModal(){
  modal(`<div class="row" style="justify-content:space-between"><h2>ตั้งค่า</h2><button class="btn s" data-a="close">ปิด</button></div>
  <h3>ข้อมูลบริษัท (แสดงในใบนำเสนอลูกค้า)</h3><div class="g2">${[['company','ชื่อบริษัท'],['phone','เบอร์โทร'],['line','LINE ID'],['email','อีเมล']].map(([k,n]) => `<div><label class="lbl" for="set_${k}">${n}</label><input class="inp" id="set_${k}" data-set="${k}" value="${esc(settings[k])}"></div>`).join('')}</div>
  <h3 style="margin-top:20px">ค่าเริ่มต้นการเงิน (สำหรับโปรแกรมใหม่)</h3><div class="g3">${FIN_FIELDS.map(([k,n]) => `<div><label class="lbl" for="sf_${k}">${n}</label><input class="inp" id="sf_${k}" data-setfin="${k}" inputmode="decimal" value="${settings.fin[k]}"></div>`).join('')}</div>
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
  if (el.dataset.k && el.type === 'range'){
    setPath(el.dataset.k, +el.value);
    const [grp] = el.dataset.k.split('.'), list = grp === 'styles' ? STYLES : ALLOCS, sh = shares(S[grp], list);
    list.forEach(s => {const o = $(`#${grp === 'styles' ? 'o_' : 'oa_'}${s.k}`); if (o) o.textContent = Math.round(sh[s.k] * 100) + '%'});
    C = build(S); C.tag = autoName(S, C).tag; renderSide(); saveDraft();
  } else if (el.dataset.k && el.type !== 'checkbox' && el.tagName !== 'SELECT' && el.type !== 'date'){
    if (el.dataset.k === 'name') S.nameAuto = false;
    setPath(el.dataset.k, readVal(el)); C = build(S); C.tag = autoName(S, C).tag; renderSide(); saveDraft();
  }
});
document.addEventListener('change', e => {
  const el = e.target;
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
  } else if (el.dataset.night != null){
    const k = +el.dataset.night, c = C.di.nightCity[k]; S.nightHotel[k] = C.hotels[c] && C.hotels[c][0] === el.value ? null : el.value; render(true);
  } else if (el.dataset.set){ settings[el.dataset.set] = el.value; store.set(LS.set, settings); }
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
  else if (d.a === 'rename'){ S.nameSeed = (S.nameSeed || 0) + 1; S.nameAuto = true; render(true); }
  else if (d.open){ const p = progs().find(x => x.id === d.open); if (p){ S = fix(JSON.parse(JSON.stringify(p))); delete S.summary; closeModal(); render(); toast('เปิดโปรแกรม ' + p.name); } }
  else if (d.dup){ const p = progs().find(x => x.id === d.dup); if (p){ S = fix(JSON.parse(JSON.stringify(p))); delete S.summary; S.id = null; S.ver = 0; S.name = p.name + ' (สำเนา)'; closeModal(); render(); toast('สร้างสำเนาแล้ว อย่าลืมกดบันทึก'); } }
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
$('#btnNew').onclick = () => ask('เริ่มโปรแกรมใหม่? (โปรแกรมปัจจุบันที่ยังไม่บันทึกจะหายไป)', () => {S = newState(); render(); toast('เริ่มโปรแกรมใหม่แล้ว')}, 'เริ่มใหม่');
let fs = +store.get(LS.font, 0) || 0;
const applyFs = () => document.documentElement.dataset.fs = fs;
applyFs();
$('#btnFont').onclick = () => {fs = (fs + 1) % 3; applyFs(); store.set(LS.font, fs); toast(['ตัวอักษรปกติ','ตัวอักษรใหญ่','ตัวอักษรใหญ่พิเศษ'][fs])};

/* เปิดจากลิงก์แชร์ */
try{
  const m = location.hash.match(/^#p=(.+)$/);
  if (m){ S = fix(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); S.id = null; S.ver = 0; history.replaceState(null, '', location.pathname); setTimeout(() => toast('เปิดโปรแกรมจากลิงก์แล้ว กดบันทึกเพื่อเก็บไว้'), 300); }
}catch(e){}
render();
}
