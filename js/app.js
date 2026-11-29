// ===================== 0) ตั้งค่า SUPABASE & หัวหน้าห้อง =====================
const SUPABASE_URL = "https://dmiunmotmbnsswspnzjt.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtaXVubW90bWJuc3N3c3Buemp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcxMjY0MDMsImV4cCI6MjA5MjcwMjQwM30.euitW1by8xkBnH3YtTOf2v6gWazVJLebyPDXF_COOYM"; // (ใช้คีย์ของคุณตัวเดิมได้เลยครับ)

<<<<<<< Updated upstream
const sbClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;   // ถ้า CDN โหลดไม่ได้ แอปยังทำงานต่อ (ไม่มี realtime)
=======
const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
>>>>>>> Stashed changes

// 👑 ตั้งค่ารายชื่อบัญชีหัวหน้าห้อง (เพิ่มชื่อและรหัสผ่านได้หลายคน)
const LEADERS = {
  "gun": "gunzaza",
  "earthflyszx_": "earthzaza",
  "อีกคนก็ได้": "รหัสลับของเขา"
};

async function sb(endpoint, method = "GET", body = null, headers = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
    method,
    headers: {
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      "Prefer": method === "POST" ? "resolution=merge-duplicates" : "return=representation",
      ...headers
    },
    body: body ? JSON.stringify(body) : null
  });
  if (!res.ok) throw new Error(await res.text());
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// ===================== 1) ตารางเรียน ม.6/12 =====================
const PERIODS = [
  ["08:40", "09:30"], ["09:30", "10:20"], ["10:20", "11:10"], ["11:10", "12:00"], ["12:00", "12:50"],
  ["12:50", "13:40"], ["13:40", "14:30"], ["14:30", "15:20"], ["15:20", "16:10"], ["16:10", "17:00"]
];
const LUNCH = 4;
const S = (code, teacher, room) => ({ code, teacher, room });
const A = (name, room = "") => ({ name, room, activity: true });

const SCHEDULE = {
  1: [S("ว33202", "ครูถนอมศักดิ์", "127"), S("ว33202", "ครูถนอมศักดิ์", "127"), S("ค33202", "ครูประยูร", "621"),
  S("พ33202", "ครูอนุชิต", "สนามลีลาศ"), null, S("ค33102", "ครูฉัชวา", "622"), S("ท33102", "ครูสุกัญญา", "328"),
  S("อ33102", "ครูนงลักษณ์", "224"), S("ส33204", "ครูที่ปรึกษา", ""), null],
  2: [S("ว30296", "ครูธนพร", "425/1"), S("ว30296", "ครูธนพร", "425/1"), S("ว30296", "ครูธนพร", "425/1"),
  A("ห้องสมุด"), null, S("ว33242", "ครูสุปรัชญา", "112"), S("ค33202", "ครูประยูร", "621"),
  A("ชุมนุม"), null, null],
  3: [S("อ33202", "ครู Ronald", "226"), S("อ33102", "ครูนงลักษณ์", "226"), S("ว33101", "ครูศุภรดา", "123"),
  S("ว33101", "ครูศุภรดา", "123"), null, S("ว33202", "ครูถนอมศักดิ์", "127"), S("ท33102", "ครูสุกัญญา", "328"),
  A("กิจกรรมสาธารณประโยชน์"), null, null],
  4: [S("ว30298", "ครูสมปรารถนา", "438"), S("ว30298", "ครูสมปรารถนา", "438"), S("ว33242", "ครูสุปรัชญา", "112"),
  S("ว33242", "ครูสุปรัชญา", "112"), null, S("พ33102", "ครูสุวัฒชัย", "545"), A("อิสระ"),
  S("ส33102", "ครูอานนท์", "538"), null, null],
  5: [S("ก33902", "ครูสุพรรณี", "217"), S("ส33102", "ครูอานนท์", "538"), S("ค33102", "ครูฉัชวา", "622"),
  A("อิสระ"), null, S("ค33202", "ครูประยูร", "621"), S("ว33101", "ครูศุภรดา", "123"),
  S("ศ33102", "ครูธัญพิมล", "ช201"), null, null],
};

// ชุดไปโรงเรียนรายวัน (จ-ศ)
const UNIFORM = {
  1: { day: "วันจันทร์", name: "ชุดพละ", icon: "🏃‍♂️", color: "#10b981", badge: "พละ", },
  2: { day: "วันอังคาร", name: "ชุดนักเรียน", icon: "🎒", color: "#3b82f6", badge: "นักเรียน", },
  3: { day: "วันพุธ", name: "ชุดพละ", icon: "🏃‍♂️", color: "#10b981", badge: "พละ", },
  4: { day: "วันพฤหัสบดี", name: "ชุดนักเรียน", icon: "🎒", color: "#3b82f6", badge: "นักเรียน" },
  5: { day: "วันศุกร์", name: "ชุดพละ", icon: "🏃‍♂️", color: "#10b981", badge: "พละ" },
};

const GROUPS = {
  "ว": { name: "วิทยาศาสตร์", color: "#16a34a" }, "ค": { name: "คณิตศาสตร์", color: "#2563eb" },
  "ท": { name: "ภาษาไทย", color: "#e11d48" }, "อ": { name: "ภาษาอังกฤษ", color: "#9333ea" },
  "ส": { name: "สังคมศึกษา", color: "#d97706" }, "พ": { name: "สุขศึกษา/พลศึกษา", color: "#0d9488" },
  "ศ": { name: "ศิลปะ", color: "#db2777" }, "ก": { name: "แนะแนว", color: "#0284c7" },
};
const GRAY = "#94a3b8";
const DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const DAY_COLOR = { 1: "#fde047", 2: "#f9a8d4", 3: "#86efac", 4: "#fdba74", 5: "#93c5fd" };
// ===== ตัวช่วย: วิชาของครู / ชุดนักเรียน / XP ตามช่วงเวลา =====
const GROUP_ICON = { "ว": "🔬", "ค": "📐", "ท": "📖", "อ": "🔤", "ส": "🌏", "พ": "🏃", "ศ": "🎨", "ก": "🧭" };
const TEACHER_GROUP = {};
Object.values(SCHEDULE).flat().forEach(s => {
  if (s && s.teacher && !s.activity && !TEACHER_GROUP[s.teacher])
    TEACHER_GROUP[s.teacher] = { ...GROUPS[s.code[0]], icon: GROUP_ICON[s.code[0]] || "📚" };
});
const subjectOf = t => TEACHER_GROUP[t] || { name: "อื่นๆ", color: "#94a3b8", icon: "📌" };

function periodXP(d, p) {
  if (p === "all") return d?.xp || 0;
  const log = d?.xpLog || {}, today = iso(new Date());
  let from = today;
  if (p === "week") { const x = new Date(); x.setDate(x.getDate() - 6); from = iso(x); }
  if (p === "month") from = today.slice(0, 8) + "01";
  return Object.entries(log).reduce((s, [k, v]) => k >= from && k <= today ? s + v : s, 0);
}

function nextSchoolDay() { const d = new Date(); do d.setDate(d.getDate() + 1); while (!UNIFORM[d.getDay()]); return d; }
function uniformCard() {
  const now = new Date(), today = UNIFORM[now.getDay()], nd = nextSchoolDay(), next = UNIFORM[nd.getDay()];
  const lbl = nd.getDay() === (now.getDay() + 1) % 7 ? "พรุ่งนี้" : "วัน" + DAYS[nd.getDay()];
  return `
    <div class="uniform-today-banner box pop" style="--i:0">
      <span class="utb-icon">${today ? today.icon : "🏖️"}</span>
      <div class="utb-content">
        <b>${today ? `วันนี้ใส่: ${today.name}` : "วันนี้วันหยุด ใส่อะไรก็ได้!"}</b>
        <span>${lbl}เตรียม: <b>${next.icon} ${next.name}</b></span>
      </div>
      <button class="btn btn-confirm sm utb-btn" data-act="page" data-page="uniform">👕 ดูตารางใส่ชุด</button>
    </div>`;
}
function uniformWeek() {
  const td = new Date().getDay();
  const cards = [1, 2, 3, 4, 5].map(d => {
    const u = UNIFORM[d];
    return `
      <div class="uniform-day-card ${d === td ? "today" : ""}">
        <div class="ud-day">${u.day}</div>
        <span class="ud-icon">${u.icon}</span>
        <strong class="ud-name">${u.name}</strong>
      </div>`;
  }).join("");
  return `
    <div class="uniform-showcase pop">
      <div class="us-header">
        <div class="us-title">
          <span style="font-size:24px">👕</span>
          <b style="font-size:17px">ตารางใส่ชุดประจำสัปดาห์</b>
        </div>
        ${UNIFORM[td] ? `<span class="us-badge-today">★ วันนี้ใส่: ${UNIFORM[td].name}</span>` : ""}
      </div>
      <div class="uniform-week-grid">${cards}</div>
    </div>`;
}

// ===================== 2) ระบบเกม & ข้อมูล =====================
const DIFF = { easy: { xp: 10, icon: "⭐" }, normal: { xp: 20, icon: "⭐⭐" }, hard: { xp: 40, icon: "⭐⭐⭐" } };
const PETS = ["🥚", "🐣", "🐥", "🐤", "🐔", "🦅", "🐉"];
const TITLES = ["มือใหม่", "นักเรียนฝึกหัด", "นักผจญภัย", "อัศวินการบ้าน", "จอมเวทย์ความรู้", "ปรมาจารย์", "ตำนานห้องเรียน"];
const QUOTES = [
  "หัวหน้าห้องประกาศงานใหม่แล้วจ้า เช็กกันด้วยเด้อ!", "อย่าลืมเช็คงานนะงับเพื่อนๆ จุ้บๆ",
  "ตามงานด้วยเด้อ", "งานก็เหมือนเงิน ไม่มี", "หัวหน้าห้องลั่นจัด"
];
const EV = { "สอบ": { icon: "📝", color: "#ef4444" }, "กิจกรรม": { icon: "🎪", color: "#a855f7" }, "วันหยุด": { icon: "🏖️", color: "#22c55e" }, "อื่นๆ": { icon: "📌", color: "#64748b" } };
const levelOf = xp => Math.floor(xp / 100) + 1;
const rank = lv => Math.min(Math.floor((lv - 1) / 2), PETS.length - 1);
const BADGES = [
  { id: "first", icon: "🗡️", name: "เควสแรก", desc: "ทำเควสสำเร็จ 1 ครั้ง", test: d => d.done >= 1 },
  { id: "five", icon: "🛡️", name: "นักล่าเควส", desc: "สำเร็จ 5 เควส", test: d => d.done >= 5 },
  { id: "twenty", icon: "👑", name: "ราชาการบ้าน", desc: "สำเร็จ 20 เควส", test: d => d.done >= 20 },
];

const $ = s => document.querySelector(s), qsa = s => Array.from(document.querySelectorAll(s));
const toMin = t => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const label = s => s.activity ? s.name : s.code;
const metaOf = s => s ? [s.teacher, s.room && "📍" + s.room].filter(Boolean).join(" · ") : "";
const colorOf = s => s.activity ? GRAY : (GROUPS[s.code[0]]?.color || GRAY);
const fmtShort = ds => new Date(ds + "T00:00").toLocaleDateString("th-TH", { day: "numeric", month: "short" });
const daysLeft = due => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(due + "T00:00") - t) / 864e5); };
const enc = encodeURIComponent;
const isLeaderName = u => Object.prototype.hasOwnProperty.call(LEADERS, u);
const normRoom = r => (r || "").replace(/\s+/g, "") || "ม.6/12";
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function toast(msg, ms = 2200) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), ms);
}

let actx;
function sfx(type) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = type === "level" ? [523, 659, 784, 1047] : type === "coin" ? [988, 1319, 1760] : [660, 880];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.08;
      o.type = "square"; o.frequency.value = f;
      g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.11);
    });
  } catch { }
}

function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  const colors = ["#facc15", "#f472b6", "#4ade80", "#60a5fa", "#fb923c"];
  for (let i = 0; i < 28; i++) {
    const p = document.createElement("i");
    p.style.cssText = `position:fixed;width:8px;height:8px;z-index:58;pointer-events:none;left:${x}px;top:${y}px;background:${colors[i % 5]};animation:burst 1s steps(10) forwards;--dx:${(Math.random() - .5) * 360}px;--dy:${-Math.random() * 260}px`;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  }
}

function syncToGoogleCalendar(title, due, details = "") {
  const dStr = due.replace(/-/g, "");
  const text = encodeURIComponent(`⚔️ เควส: ${title}`);
  const detailsEnc = encodeURIComponent(`รายละเอียด: ${details}\n\nจัดการผ่าน School Quest 🎒`);
  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dStr}/${dStr}&details=${detailsEnc}`;
  window.open(url, "_blank");
}

// ===================== 3) จัดการผู้ใช้ & ข้อมูลห้องเรียน =====================
const newData = () => ({ hw: [], tasks: [], xpLog: {}, xp: 0, coins: 0, streak: 0, lastDay: "", done: 0, badges: [], avatar: "🐱", room: "ม.6/12", role: "student" });

let user = null, NAME = "", ROOM = "ม.6/12", ROLE = "student", AVATAR = "🐱", D = null;
let actsErr = "";
let sharedQuests = [], classActivities = [], members = [], membersErr = "", openQuests = new Set();
let books = [], bookErr = "", bookSubject = "all", bookSearch = "", bookCover = null;
let personalTasks = [], personalErr = "";
let taskFilter = "todo", lbPeriod = "week";
let page = "home", qFilter = "todo", qSearch = "", saving = false;
let calY, calM, selDate = iso(new Date());
let selectedTimetableDay = Math.min(Math.max(new Date().getDay(), 1), 5);

function errInfo(err) {
  let o = {}; try { o = JSON.parse(err.message); } catch { }
  return { code: o.code || "", msg: o.message || String(err.message || err), details: o.details || "" };
}
function friendlyErr(err, table) {
  const e = errInfo(err), m = (e.msg + " " + e.details).toLowerCase();
  if (e.code === "42501" || m.includes("row-level security")) return `Supabase ไม่อนุญาตให้เขียนตาราง ${table} (RLS) · รัน schema.sql`;
  if (e.code === "42P01" || e.code === "PGRST205" || m.includes("does not exist") && m.includes("relation")) return `ยังไม่มีตาราง ${table} · รัน schema.sql`;
  if (!navigator.onLine || /failed to fetch|networkerror/i.test(e.msg)) return "ไม่มีอินเทอร์เน็ต ลองใหม่อีกครั้ง";
  return e.msg.slice(0, 110);
}

async function loadClassData() {
  const r = enc(ROOM);
  const [q, a] = await Promise.allSettled([
    sb(`shared_quests?room=eq.${r}&select=*`),
    sb(`class_activities?room_target=eq.${r}&select=*`)
  ]);
  if (q.status === "fulfilled") sharedQuests = q.value || [];
  else console.error("โหลดเควสไม่สำเร็จ:", q.reason);
  if (a.status === "fulfilled") { classActivities = a.value || []; actsErr = ""; }
  else { actsErr = friendlyErr(a.reason, "class_activities"); console.error("โหลดกิจกรรมไม่สำเร็จ:", a.reason); }
  try {
    const all = await sb("users?select=username,name,room,data");
    members = (all || []).filter(m => normRoom(m.room) === ROOM)
      .sort((a, b) => (a.name || "").localeCompare(b.name || "", "th"));
    membersErr = "";
  } catch (err) {
    console.error("โหลดรายชื่อสมาชิกไม่สำเร็จ:", err);
    membersErr = String(err.message || err).slice(0, 140);
  }
}

async function persist() {
  if (!user) return false;
  try {
    await sb(`users?username=eq.${enc(user)}`, "PATCH", { data: D, role: ROLE });
    return true;
  } catch (err) {
    console.error("ซิงค์ข้อมูลไม่สำเร็จ:", err);
    toast("⚠️ บันทึกไม่สำเร็จ เช็กอินเทอร์เน็ตแล้วลองใหม่");
    return false;
  }
}
async function commit() { await persist(); await loadClassData(); await loadPersonalTasks(); await loadBooks(); renderAll(); }

const isQuestDone = id => D.hw.some(h => h.id === id && h.done);
const memberDone = (m, id) => m.username === user ? isQuestDone(id)
  : (m.data?.hw || []).some(h => h.id === id && h.done);

// เขียน HTML เฉพาะเมื่อเนื้อหาเปลี่ยน และไม่เล่นแอนิเมชันซ้ำตอนรีเฟรชเงียบๆ
function put(id, html) {
  const el = $("#page-" + id);
  if (el._h === html) return;
  el.classList.toggle("quiet", !!el._h && el.classList.contains("active"));
  el.innerHTML = html; el._h = html;
}
const PUT = new Proxy({}, { set(_, id, html) { put(id, html); return true; } });
<<<<<<< Updated upstream
const byDue = (a, b) => (a.due || "").localeCompare(b.due || "");
const pendingShared = () => sharedQuests.filter(q => !isQuestDone(q.id)).sort(byDue);
=======
const pendingShared = () => sharedQuests.filter(q => !isQuestDone(q.id)).sort((a, b) => a.due.localeCompare(b.due));
>>>>>>> Stashed changes

async function hash(pw, salt) {
  if (!crypto.subtle) return btoa(unescape(encodeURIComponent(salt + pw)));
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + pw));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

qsa("#avatarPicker span").forEach(el => el.onclick = () => {
  qsa("#avatarPicker span").forEach(x => x.classList.remove("sel"));
  el.classList.add("sel");
  selectedAvatar = el.dataset.av;
});
let selectedAvatar = "🐱";

let authMode = "login";
qsa(".auth-tabs button").forEach(b => b.onclick = () => {
  authMode = b.dataset.mode;
  qsa(".auth-tabs button").forEach(x => x.classList.toggle("active", x === b));
  $("#auth").classList.toggle("register", authMode === "register");
  $("#authMsg").textContent = "";
  sfx();
});

$("#authForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target.elements, box = $(".auth-box");
  const username = f["username"].value.trim().toLowerCase(), pw = f["password"].value.trim();
  const fail = msg => { $("#authMsg").textContent = msg; box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake"); };

  try {
    let assignedRole = "student";
    if (isLeaderName(username)) {
      if (pw !== LEADERS[username]) return fail("รหัสผ่านหัวหน้าห้องไม่ถูกต้อง!");
      assignedRole = "leader";
    }

    if (authMode === "register") {
      const name = f["name"].value.trim(), room = normRoom(f["room"].value);
      if (!name) return fail("กรุณาใส่ชื่อที่ให้เรียก");

      const check = await sb(`users?username=eq.${enc(username)}&select=username`);
      if (check && check.length > 0) return fail("ชื่อผู้ใช้นี้มีคนใช้แล้ว");

      const salt = uid(), dat = newData();
      dat.avatar = selectedAvatar; dat.room = room; dat.role = assignedRole;
      const hashed = await hash(pw, salt);

      await sb("users", "POST", { username, name, room, role: assignedRole, salt, hash: hashed, data: dat });
    } else {
      const res = await sb(`users?username=eq.${enc(username)}&select=*`);
      if (!res || res.length === 0) return fail("ไม่พบชื่อผู้ใช้นี้");
      const u = res[0];
      let hashed = await hash(pw, u.salt);
      if (hashed !== u.hash) {
        // หัวหน้าที่รหัสตรงกับ LEADERS แต่แฮชในฐานข้อมูลเก่า/ไม่ตรง → ซ่อมให้อัตโนมัติ
        if (isLeaderName(username) && pw === LEADERS[username]) {
          const salt = uid();
          await sb(`users?username=eq.${enc(username)}`, "PATCH", { salt, hash: await hash(pw, salt) });
        } else return fail("รหัสผ่านไม่ถูกต้อง");
      }

      if (isLeaderName(username) && u.role !== "leader") {
        assignedRole = "leader";
        await sb(`users?username=eq.${enc(username)}`, "PATCH", { role: "leader" });
      } else {
        assignedRole = u.role || "student";
      }
    }
    localStorage.setItem("ms_session", username);
    e.target.reset(); sfx("level");
    startApp(username);
  } catch (err) {
    fail("เชื่อมต่อฐานข้อมูลไม่สำเร็จ กรุณาเช็กเน็ต");
    console.error(err);
  }
};

async function startApp(username) {
  try {
    const res = await sb(`users?username=eq.${enc(username)}&select=*`);
    if (!res || res.length === 0) return showAuth();
    const u = res[0];
    user = u.username; NAME = u.name; ROOM = normRoom(u.room); ROLE = u.role || "student";

    if (isLeaderName(username)) ROLE = "leader";

    D = Object.assign(newData(), u.data);
    AVATAR = D.avatar || "🐱";

    await loadClassData(); await loadPersonalTasks(); await loadBooks();
    await initRealtime();
    $("#auth").classList.add("hidden"); $("#app").classList.remove("hidden");
    dailyCheck(); renderAll(); showPage("home"); maybeNotify(); enablePush(true);
  } catch (err) {
    console.error(err);
    showAuth();
  }
}

function showAuth() { $("#app").classList.add("hidden"); $("#auth").classList.remove("hidden"); }
function logout() { localStorage.removeItem("ms_session"); user = null; D = null; showAuth(); }

function dailyCheck() {
  const today = iso(new Date());
  if (D.lastDay === today) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  D.streak = D.lastDay === iso(y) ? D.streak + 1 : 1;
  D.lastDay = today; D.coins += 5;
  checkBadges(); persist();
  setTimeout(() => toast(`🔥 เข้าใช้งานต่อเนื่อง ${D.streak} วัน · +5 🪙`), 700);
}

function gainXP(n) {
  const before = levelOf(D.xp);
  D.xp += n;
  D.xpLog = D.xpLog || {};
  const k = iso(new Date()); D.xpLog[k] = (D.xpLog[k] || 0) + n;
  const cut = new Date(); cut.setDate(cut.getDate() - 62); const ck = iso(cut);
  Object.keys(D.xpLog).forEach(d => { if (d < ck) delete D.xpLog[d]; });   // เก็บแค่ 2 เดือน
  const lv = levelOf(D.xp);
  if (lv > before) {
    $("#luText").innerHTML = `LEVEL UP!<br>LV.${lv}`;
    const el = $("#levelup"); el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    setTimeout(() => { sfx("level"); confetti(); }, 300);
    setTimeout(() => el.classList.remove("show"), 2300);
  }
}
function checkBadges() {
  BADGES.forEach(b => {
    if (!D.badges.includes(b.id) && b.test(D)) {
      D.badges.push(b.id); D.coins += 20;
      setTimeout(() => toast(`🏆 ปลดล็อก ${b.icon} ${b.name} +20 🪙`), 1400);
    }
  });
}

function toggleSharedQuest(qId, btn) {
  if (!qId) return;
  let h = D.hw.find(x => x.id === qId);
  if (!h) { h = { id: qId, done: false }; D.hw.push(h); }
  h.done = !h.done;
  const sq = sharedQuests.find(x => x.id === qId);
  if (h.done && !h.rewarded) {
    h.rewarded = true;               // ได้รางวัลครั้งเดียวต่อเควส กันกดสลับฟาร์ม XP
    const dif = DIFF[sq?.diff || "normal"];
    D.done++; D.coins += 5;
    const r = btn.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2);
    sfx("coin"); navigator.vibrate?.(20);
    toast(`🎉 ทำเควสสำเร็จ! +${dif.xp} XP · +5 🪙`);
    gainXP(dif.xp);
  } else {
    toast(h.done ? "✔ ทำเครื่องหมายสำเร็จแล้ว" : "↩️ ยกเลิกการติ๊กแล้ว");
  }
  checkBadges();
  persist();
  const hides = h.done ? (page === "home" || (page === "quests" && qFilter === "todo"))
    : (page === "quests" && qFilter === "done");
  if (hides) { btn.closest(".quest")?.classList.add("leaving"); setTimeout(renderAll, 380); }
  else renderAll();
}

// ===================== 4) คอมโพเนนต์ & หน้าจอ =====================
const pageHead = (icon, title, sub, actions = "") => `
  <div class="page-head pop">
    <div class="ph-left">
      <div class="page-icon">${icon}</div>
      <div>
        <h1 class="page-title">${title}</h1>
        <p class="page-sub">${sub}</p>
      </div>
    </div>
    <div class="head-actions">${actions}</div>
  </div>`;
const empty = (emoji, text) => `<div class="empty-box pop"><span class="big">${emoji}</span><b>${text}</b></div>`;
const callout = (icon, title, sub = "", pct = null) => `
  <div class="quest-card box pop" style="display:flex;align-items:center;gap:14px;padding:16px 20px">
    <span style="font-size:32px;line-height:1">${icon}</span>
    <div style="flex:1;min-width:0">
      <b style="font-size:15.5px;display:block">${esc(title)}</b>
      <div class="muted small">${esc(sub)}</div>
      ${pct !== null ? `<div class="xp-track" style="margin-top:8px;height:8px"><div class="xp-fill" style="width:${pct}%"></div></div>` : ""}
    </div>
  </div>`;

function dueInfo(due, done) {
  if (done) return ["", "✔ สำเร็จ"];
  const d = daysLeft(due);
  if (d < 0) return ["late", `เลยกำหนด ${-d} วัน`];
  if (d === 0) return ["soon", "ส่งวันนี้!"];
  if (d === 1) return ["soon", "ส่งพรุ่งนี้"];
  return ["", `อีก ${d} วัน`];
}

const memberChip = (m, ok = false) => `<span class="member-chip ${ok ? "ok" : ""}">${esc(m.data?.avatar || "🙂")} ${esc(m.name || m.username)}</span>`;

function progressBox(q) {
  if (ROLE !== "leader") return "";
  if (membersErr) return `<div class="progress" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border-light)"><b>👥 โหลดรายชื่อสมาชิกไม่ได้</b>
    <div class="muted small">ตรวจสิทธิ์อ่านตาราง users ใน Supabase (RLS) · ${esc(membersErr)}</div></div>`;
  if (!members.length) return `<div class="progress" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border-light)"><b>👥 ยังไม่พบสมาชิกในห้อง ${esc(ROOM)}</b></div>`;
  const dn = members.filter(m => memberDone(m, q.id)), pd = members.filter(m => !memberDone(m, q.id));
  const pct = Math.round(dn.length / members.length * 100), open = openQuests.has(q.id);
  return `<div class="progress ${open ? "open" : ""}" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border-light)">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:13px">
      <b>👥 ทำเสร็จแล้ว ${dn.length}/${members.length} คน (${pct}%)</b>
      <span style="display:flex;gap:6px;flex-wrap:wrap">
<<<<<<< Updated upstream
        <button type="button" class="btn sm" data-act="copy-pending" data-id="${esc(q.id)}">📋 ยังไม่ส่ง</button>
        <button type="button" class="btn sm" data-act="who" data-id="${esc(q.id)}">${open ? "ซ่อนรายชื่อ" : "ดูรายชื่อ"}</button>
=======
        <button type="button" class="btn sm" data-act="copy-pending" data-id="${q.id}">📋 ยังไม่ส่ง</button>
        <button type="button" class="btn sm" data-act="who" data-id="${q.id}">${open ? "ซ่อนรายชื่อ" : "ดูรายชื่อ"}</button>
>>>>>>> Stashed changes
      </span>
    </div>
    <div class="xp-track" style="margin-top:8px;height:8px"><div class="xp-fill" style="width:${pct}%"></div></div>
    <div class="who" style="display:${open ? "grid" : "none"};grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:12px">
      <div class="ok"><h4 style="font-size:13px;margin-bottom:6px">✅ เสร็จแล้ว (${dn.length})</h4>${dn.map(m => memberChip(m, true)).join("") || `<small class="muted">ยังไม่มีใครส่ง</small>`}</div>
      <div><h4 style="font-size:13px;margin-bottom:6px">⏳ ยังไม่เสร็จ (${pd.length})</h4>${pd.map(m => memberChip(m, false)).join("") || `<small class="muted">เสร็จครบทุกคนแล้ว 🎉</small>`}</div>
    </div></div>`;
}

function sharedQuestItem(q, i = 0) {
  const done = isQuestDone(q.id);
  const [cls, txt] = dueInfo(q.due, done), dif = DIFF[q.diff || "normal"], g = subjectOf(q.teacher);
  return `
<<<<<<< Updated upstream
    <div class="quest-card quest box pop ${done ? "done" : ""}" data-id="${esc(q.id)}" data-q="${esc((q.title + " " + q.teacher + " " + q.type + " " + (q.note || "")).toLowerCase())}" style="--i:${i}">
=======
    <div class="quest-card quest box pop ${done ? "done" : ""}" data-id="${q.id}" data-q="${esc((q.title + " " + q.teacher + " " + q.type + " " + (q.note || "")).toLowerCase())}" style="--i:${i}">
>>>>>>> Stashed changes
      <div class="qc-header">
        <div class="qc-avatar" style="background:color-mix(in srgb, ${g.color} 18%, var(--panel))">${g.icon}</div>
        <div class="qc-title-wrap">
          <b class="qc-subject">${esc(q.title)}</b>
          <span class="qc-time">👨‍🏫 ${esc(q.teacher)} · ${esc(g.name)} · ${esc(q.type)}</span>
        </div>
        <span class="qc-points">🪙 +${dif.xp} Poin</span>
      </div>
      <div class="qc-body">
        ${q.note ? `<div class="qc-note">📌 ${esc(q.note)}</div>` : ""}
        <div class="qc-tags">
          <span class="chip-tag ${cls}">📅 ${fmtShort(q.due)} · ${txt}</span>
          <span class="chip-tag" style="background:var(--yellow-light)">👑 หัวหน้าสั่ง</span>
        </div>
        ${progressBox(q)}
      </div>
      <div class="qc-footer">
<<<<<<< Updated upstream
        <button class="qc-btn-check ${done ? "checked" : ""}" data-act="toggle-shared" data-id="${esc(q.id)}">
          <span>${done ? "✔ เควสนี้สำเร็จแล้ว" : "＋ ทำเครื่องหมายว่าส่งแล้ว"}</span>
        </button>
        <button class="qc-btn-icon" data-act="sync-cal" data-title="${esc(q.title)}" data-due="${esc(q.due)}" data-note="${esc(q.note || "")}" title="ซิงค์ Google Calendar">🗓️</button>
        ${ROLE === "leader" ? `<button class="qc-btn-icon" data-act="edit-shared" data-id="${esc(q.id)}" title="แก้ไข">✏️</button><button class="qc-btn-icon del" data-act="del-shared" data-id="${esc(q.id)}" title="ลบ">✕</button>` : ""}
=======
        <button class="qc-btn-check ${done ? "checked" : ""}" data-act="toggle-shared" data-id="${q.id}">
          <span>${done ? "✔ เควสนี้สำเร็จแล้ว" : "＋ ทำเครื่องหมายว่าส่งแล้ว"}</span>
        </button>
        <button class="qc-btn-icon" data-act="sync-cal" data-title="${esc(q.title)}" data-due="${q.due}" data-note="${esc(q.note || "")}" title="ซิงค์ Google Calendar">🗓️</button>
        ${ROLE === "leader" ? `<button class="qc-btn-icon" data-act="edit-shared" data-id="${q.id}" title="แก้ไข">✏️</button><button class="qc-btn-icon del" data-act="del-shared" data-id="${q.id}" title="ลบ">✕</button>` : ""}
>>>>>>> Stashed changes
      </div>
    </div>`;
}

function urgentBar() {
  const p = pendingShared(), late = p.filter(q => daysLeft(q.due) < 0),
    td = p.filter(q => daysLeft(q.due) === 0), tm = p.filter(q => daysLeft(q.due) === 1);
  if (!late.length && !td.length && !tm.length) return "";
  const parts = [late.length && `🔴 เลยกำหนด ${late.length}`, td.length && `🟠 ส่งวันนี้ ${td.length}`, tm.length && `🟡 ส่งพรุ่งนี้ ${tm.length}`].filter(Boolean).join(" · ");
  const names = [...late, ...td, ...tm].slice(0, 3).map(q => esc(q.title)).join(" · ");
  return `<div class="quest-card box pop" style="background:var(--rose-light);display:flex;align-items:center;gap:14px;padding:16px 20px"><span style="font-size:28px">⏰</span><div><b>${parts}</b><div class="muted small">${names}</div></div></div>`;
}

const LB_TABS = [["day", "รายวัน"], ["week", "รายสัปดาห์"], ["month", "รายเดือน"], ["all", "ทั้งหมด"]];
function leaderboardHtml() {
  let rows = members.map(m => m.username === user ? { ...m, data: D, name: NAME } : m);
  if (!rows.some(m => m.username === user)) rows.push({ username: user, name: NAME, data: D });
  rows = rows.map(m => ({ ...m, pts: periodXP(m.data, lbPeriod) }))
    .sort((a, b) => b.pts - a.pts || (b.data?.xp || 0) - (a.data?.xp || 0));
  const tabs = LB_TABS.map(([k, t]) => `<button type="button" data-act="lb-period" data-p="${k}" class="pill-tab ${lbPeriod === k ? "active" : ""}">${t}</button>`).join("");
  const top = rows.slice(0, 3);
  const podiumSlot = (m, rk, badgeCls) => {
    if (!m) return `<div class="podium-slot rank-${rk}"></div>`;
    return `<div class="podium-slot rank-${rk}">
      <div class="podium-avatar-wrap">
        <div class="podium-avatar">${esc(m.data?.avatar || "🙂")}</div>
        <span class="podium-badge ${badgeCls}">${rk === 1 ? "👑" : rk}</span>
      </div>
      <div class="podium-name">${esc(m.name || m.username)}${m.username === user ? " (คุณ)" : ""}</div>
      <div class="podium-points">${m.pts} pt</div>
    </div>`;
  };
  const row = (m, i) => `<div class="rank-item ${m.username === user ? "is-me" : ""}">
    <span class="rank-num">${i + 1}</span>
    <div class="rank-avatar">${esc(m.data?.avatar || "🙂")}</div>
    <div class="rank-info">
      <b>${esc(m.name || m.username)}${isLeaderName(m.username) ? " 👑" : ""}${m.username === user ? " (คุณ)" : ""}</b>
      <small>@${esc(m.username)} · LV.${levelOf(m.data?.xp || 0)}</small>
    </div>
    <span class="rank-score">${m.pts} pt</span>
  </div>`;
  const myI = rows.findIndex(m => m.username === user);
  const rest = rows.slice(3, 10).map((m, i) => row(m, i + 3)).join("") + (myI >= 10 ? `<div style="text-align:center;color:var(--text-muted);padding:4px 0">⋯</div>${row(rows[myI], myI)}` : "");
  return `<div class="ranking-card box pop">
    <div class="rc-header">
      <h3 class="rc-title">🏆 Ranking Board · ${esc(ROOM)}</h3>
      <div class="filter-tabs">${tabs}</div>
    </div>
    <div class="podium-box">
      ${podiumSlot(top[1], 2, "badge-2")}
      ${podiumSlot(top[0], 1, "badge-1")}
      ${podiumSlot(top[2], 3, "badge-3")}
    </div>
    ${rest ? `<div class="rank-list">${rest}</div>` : ""}
  </div>`;
}

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); }
  catch {
    const ta = document.createElement("textarea"); ta.value = t; ta.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch { } ta.remove();
  }
  toast("📋 คัดลอกแล้ว วางในไลน์ได้เลย");
}
function summaryText() {
<<<<<<< Updated upstream
  const list = sharedQuests.filter(q => daysLeft(q.due) >= 0).sort(byDue);
=======
  const list = sharedQuests.filter(q => daysLeft(q.due) >= 0).sort((a, b) => a.due.localeCompare(b.due));
>>>>>>> Stashed changes
  if (!list.length) return `✅ ห้อง ${ROOM} ไม่มีงานค้างตอนนี้`;
  return `📚 งานห้อง ${ROOM} (อัปเดต ${fmtShort(iso(new Date()))})\n` +
    list.map((q, i) => `${i + 1}) ${q.title} (${q.teacher}) · ส่ง ${fmtShort(q.due)} ${dueInfo(q.due, false)[1]}`).join("\n");
}
function applySearch() {
  qsa("#page-quests .quest").forEach(c => c.classList.toggle("hidden", !!qSearch && !(c.dataset.q || "").includes(qSearch)));
}
const actEnd = a => (a.end_date && a.end_date > a.date) ? a.end_date : a.date;
const actRange = a => actEnd(a) !== a.date ? `${fmtShort(a.date)} – ${fmtShort(a.end_date)}` : fmtShort(a.date);
const actWhen = a => {
  const st = daysLeft(a.date), en = daysLeft(actEnd(a));
  if (en < 0) return "ผ่านไปแล้ว";
  if (st > 0) return st === 1 ? "เริ่มพรุ่งนี้" : `เริ่มอีก ${st} วัน`;
  if (en === 0) return st === 0 ? "วันนี้!" : "วันสุดท้าย!";
  return `กำลังจัดอยู่ · เหลือ ${en} วัน`;
};

async function enableNotify() {
  if (!("Notification" in window)) return toast("เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือน");
  const p = await Notification.requestPermission();
  if (p === "granted") { localStorage.setItem("ms_notify", "1"); toast("🔔 เปิดแจ้งเตือนงานใกล้ส่งแล้ว"); maybeNotify(true); }
  else toast("ไม่ได้รับอนุญาตให้แจ้งเตือน");
}
const VAPID_PUBLIC = "BHBFsqX6vpFkMdES_Fjz7PDTUlBQXsmMjU4IKGf8QsmvO8lCSQupJeErYHCkGNdaTG8hzvqBwU3oAVRbdWhqodo";
const b64u = v => { const r = atob((v + "=".repeat((4 - v.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function enablePush(silent = false) {
  const ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (silent && (!ok || Notification.permission !== "granted" || !localStorage.getItem("ms_push"))) return;
  if (!ok) return toast("เครื่องนี้ยังไม่รองรับ · iPhone ต้องกด แชร์ → เพิ่มลงหน้าจอโฮม แล้วเปิดจากไอคอน", 6000);
  if (!/^B[\w-]{60,}$/.test(VAPID_PUBLIC)) return toast("ยังไม่ได้ใส่ VAPID_PUBLIC ใน app.js", 4000);
  try {
    if (!silent && await Notification.requestPermission() !== "granted") return toast("ไม่ได้รับอนุญาตให้แจ้งเตือน");
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUBLIC) });
    const j = sub.toJSON();
    await sb("push_subscriptions", "POST", { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, username: user, room: ROOM });
    localStorage.setItem("ms_push", "1");
    if (!silent) toast("🔔 เปิดแจ้งเตือนเข้าโทรศัพท์แล้ว · จะเตือนทุกเช้า");
  } catch (err) { console.error(err); if (!silent) toast("⚠️ เปิดแจ้งเตือนไม่สำเร็จ: " + friendlyErr(err, "push_subscriptions"), 5000); }
}
function maybeNotify(force) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted" || !localStorage.getItem("ms_notify")) return;
    const today = iso(new Date());
    if (!force && localStorage.getItem("ms_notified") === today) return;
    const u = pendingShared().filter(q => daysLeft(q.due) <= 1);
    if (!u.length) return;
    localStorage.setItem("ms_notified", today);
    new Notification("School Quest ⏰", { body: `มี ${u.length} งานใกล้ส่ง: ${u.slice(0, 3).map(q => q.title).join(", ")}`, icon: "icon-192.png" });
  } catch { }
}

function nowCard() {
  const d = new Date().getDay(), arr = SCHEDULE[d], m = nowMin();
  if (!arr) return callout("🏖️", "วันนี้วันหยุด!", "พักผ่อนให้เต็มที่ แล้วค่อยมาลุยเควสห้องเรียน");
  const cur = PERIODS.findIndex(([a, b]) => m >= toMin(a) && m < toMin(b));
  if (cur === LUNCH) return callout("🍱", "พักกลางวัน", "เติมพลังให้เต็มหลอด!");
  if (cur >= 0 && arr[cur]) {
    const s = arr[cur], [a, b] = PERIODS[cur].map(toMin);
    return callout("📖", `กำลังเรียน: ${label(s)}`, `คาบ ${cur + 1} · ${metaOf(s)} · เหลือ ${b - m} นาที`, (m - a) / (b - a) * 100);
  }
  const nx = PERIODS.findIndex(([a], p) => toMin(a) > m && arr[p]);
  if (nx >= 0) {
    const s = arr[nx];
    return callout("⏭️", `คาบถัดไป: ${label(s)}`, `${PERIODS[nx][0]} น. · ${metaOf(s)} · อีก ${toMin(PERIODS[nx][0]) - m} นาที`);
  }
  return callout("🎉", "เลิกเรียนแล้ว!", "ได้เวลาไปเคลียร์เควสห้องเรียนกันแล้ว");
}

function renderSide() {
  $("#avatarDisplay").textContent = AVATAR;
  $("#sideName").textContent = NAME + (ROLE === 'leader' ? ' 👑' : '');
  $("#sideRoom").textContent = ROOM;
  if ($("#sideRoomDesktop")) $("#sideRoomDesktop").textContent = ROOM;
  const n = pendingShared().length || "";
  $("#badge").textContent = n;
  if ($("#mobileBadge")) $("#mobileBadge").textContent = n;
}

function renderUniform() {
  PUT.uniform = pageHead("👕", "ตารางใส่ชุดประจำสัปดาห์", `ห้อง ${ROOM} · เช็กชุดที่ต้องใส่แต่ละวัน`) + uniformWeek();
}

function renderAll() {
  renderSide();
  renderHome(); renderUniform(); renderTimetable(); renderQuests(); renderTasks();
  renderActivities(); renderCalendar(); renderMembers(); renderBooks();
}

function showPage(p) {
  page = p;
  document.querySelectorAll(".page").forEach(el => el.classList.toggle("active", el.id === "page-" + p));
  document.querySelectorAll(".nav button").forEach(b => b.classList.toggle("active", b.dataset.page === p));
  document.querySelectorAll(".mobile-nav-btn").forEach(b => b.classList.toggle("active", b.dataset.page === p));
  window.scrollTo({ top: 0 });
  if (p === "books") loadBooks().then(renderBooks);
}

function upcomingActs() {
  const l = classActivities.filter(a => daysLeft(actEnd(a)) >= 0 && daysLeft(a.date) <= 7)
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  if (!l.length) return "";
  return `<div class="section-title"><span>🎪</span> กิจกรรมห้องที่กำลังมา</div>` + l.map(a => callout("🎪", a.title, `${actRange(a)} · ${actWhen(a)}${a.assignee ? " · 👤 " + a.assignee : ""}`)).join("");
}

function renderHome() {
  const lv = levelOf(D.xp), prog = D.xp % 100, hr = new Date().getHours();
  const greet = hr < 12 ? "อรุณสวัสดิ์" : hr < 17 ? "สวัสดีตอนบ่าย" : "สวัสดีตอนเย็น";
  const quote = QUOTES[Math.floor(Math.abs(Math.sin(D.xp + D.coins)) * QUOTES.length)];
  const pend = pendingShared();
  const myOpen = personalTasks.filter(t => !t.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));

  PUT.home =
    pageHead(AVATAR, `${greet}, ${esc(NAME)}!`, `💬 "${quote}"`,
      `<button class="btn sm" data-act="open-task-modal">✏️ + เพิ่มงานเอง</button>
       <button class="icon-btn" data-act="notify" title="เปิดแจ้งเตือน">🔔</button>
       <button class="icon-btn" data-act="theme" title="สลับโหมด">🌓</button>
       <button class="icon-btn" data-act="logout" title="ออกจากระบบ">🚪</button>`) +
    uniformCard() +
    `<div class="hero-card box pop" style="--i:1">
      <div class="hero-avatar">${PETS[rank(lv)]}</div>
      <div class="hero-info">
        <div class="hero-level">
          <span class="level-badge">LV.${lv}</span>
          <span class="level-title">${TITLES[rank(lv)]}</span>
        </div>
        <div class="xp-track"><div class="xp-fill" style="width:${prog}%"></div></div>
        <div class="xp-label">${prog} / 100 XP ถึงเลเวลถัดไป ✨</div>
      </div>
      <div class="hero-stats">
        <div class="stat-pill"><span class="s-icon">🪙</span><b>${D.coins}</b><small>เหรียญ</small></div>
        <div class="stat-pill"><span class="s-icon">🔥</span><b>${D.streak}</b><small>วันติด</small></div>
        <div class="stat-pill"><span class="s-icon">⚔️</span><b>${D.done}</b><small>สำเร็จ</small></div>
      </div>
    </div>` +
    urgentBar() + nowCard() +
    `<div class="section-title"><span>⚔️</span> เควสห้องที่ต้องเคลียร์ (${pend.length})</div>` +
    (pend.length ? pend.slice(0, 3).map(sharedQuestItem).join("") : empty("✨", "ไม่มีเควสค้าง เยี่ยมมาก!")) +
    (pend.length > 3 ? `<button class="btn sm" data-act="page" data-page="quests" style="margin-bottom:14px">ดูเควสทั้งหมด (${pend.length}) ▶</button>` : "") +
    `<div class="section-title" style="justify-content:space-between">
       <div style="display:flex;align-items:center;gap:8px"><span>📝</span> งานของฉัน (${myOpen.length})</div>
       <button class="btn sm" data-act="open-task-modal">＋ เพิ่มงานเอง</button>
     </div>` +
    (myOpen.length ? myOpen.slice(0, 3).map(taskItem).join("") : empty("🎯", "ยังไม่มีงานส่วนตัว กด ＋ เพิ่มงานเอง ได้เลย")) +
    (myOpen.length > 3 ? `<button class="btn sm" data-act="page" data-page="tasks" style="margin-bottom:14px">ดูงานทั้งหมด (${myOpen.length}) ▶</button>` : "") +
    upcomingActs() +
    leaderboardHtml() +
    `<div class="section-title"><span>🏆</span> ความสำเร็จ (${D.badges.length}/${BADGES.length})</div>
     <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">
       ${BADGES.map((b, i) => `
         <div class="box pop" style="--i:${i};padding:14px;text-align:center;border-radius:var(--radius-md);${D.badges.includes(b.id) ? "background:var(--yellow-light)" : "opacity:0.45;border-style:dashed"}">
           <span style="font-size:32px;display:block;margin-bottom:4px">${b.icon}</span>
           <b style="font-size:13px;display:block">${b.name}</b>
           <small class="muted" style="font-size:11px">${b.desc}</small>
         </div>`).join("")}
     </div>`;
}

function renderTimetable() {
  const today = new Date().getDay(), m = nowMin();
  const arr = SCHEDULE[selectedTimetableDay] || [];

  const dayBtns = [1, 2, 3, 4, 5].map(d => `
    <button class="day-tab ${d === selectedTimetableDay ? "active" : ""}" data-act="tt-day" data-day="${d}">
      ${DAYS[d].slice(0, 3)} · ${UNIFORM[d]?.badge || ""}
    </button>`).join("");

  let listHtml = "";
  arr.forEach((s, p) => {
    if (!s && p !== LUNCH) return;
    const [st, en] = PERIODS[p];
    if (p === LUNCH) {
      listHtml += `<div class="quest-card box" style="text-align:center;font-weight:800;background:var(--yellow-light)">🍱 พักกลางวัน · ${st} - ${en} น.</div>`;
      return;
    }
    const isNow = (selectedTimetableDay === today && m >= toMin(st) && m < toMin(en));
    const isPast = (selectedTimetableDay === today && m >= toMin(en));
    const c = colorOf(s);

    listHtml += `
      <div class="tt-card ${isNow ? "now" : ""} ${isPast ? "past" : ""}" style="--c:${c}">
        <div class="tt-time-col"><span>คาบ ${p + 1}</span><small>${st}-${en}</small></div>
        <div class="tt-divider"></div>
        <div class="tt-info-col">
          <b>${esc(label(s))}</b>
          <small>${metaOf(s)}</small>
        </div>
        ${isNow ? `<span class="chip-tag" style="background:var(--yellow)">กำลังเรียน</span>` : ""}
      </div>`;
  });

  const curP = SCHEDULE[today] ? PERIODS.findIndex(([a, b]) => m >= toMin(a) && m < toMin(b)) : -1;
  const head = `<tr><th>วัน / คาบ</th>${PERIODS.map((p, i) =>
    `<th class="${today === selectedTimetableDay && i === curP ? "now-col" : ""}"><span>${i + 1}</span><br><small>${p[0]}-${p[1]}</small></th>`).join("")}</tr>`;

  const body = [1, 2, 3, 4, 5].map(d => `<tr class="${d === today ? "today" : ""}">
    <th class="day" style="--dc:${DAY_COLOR[d]}">${DAYS[d]}<br><small style="font-weight:700;font-size:11px;color:var(--text-muted)">${UNIFORM[d]?.icon || ""} ${UNIFORM[d]?.badge || ""}</small></th>
    ${SCHEDULE[d].map((s, p) => {
    if (p === LUNCH) return d === 1 ? `<td rowspan="5" class="lunch"><span>พัก<br>กลาง<br>วัน</span></td>` : "";
    if (!s) return `<td></td>`;
    return `<td class="cell" style="--c:${colorOf(s)}">
        <b>${esc(label(s))}</b>${s.teacher ? `<small>${esc(s.teacher)}</small>` : ""}${s.room ? `<small>📍${esc(s.room)}</small>` : ""}</td>`;
  }).join("")}</tr>`).join("");

  PUT.timetable =
    pageHead("📅", "ตารางเรียน", `${ROOM} · ภาคเรียนที่ 2/2569`,
      `<button class="btn sm" data-act="page" data-page="uniform">👕 ตารางใส่ชุด</button>`) +
    `<div class="mobile-tt-container">
       <div class="tt-days-bar">${dayBtns}</div>
       <div class="tt-list">${listHtml}</div>
     </div>
     <div class="desktop-tt-container">
       <div class="table-wrap pop"><table class="tt"><thead>${head}</thead><tbody>${body}</tbody></table></div>
     </div>
     <div class="legend pop">${Object.values(GROUPS).map(g => `<span style="--c:${g.color}">${g.name}</span>`).join("")}</div>`;
}

function renderQuests() {
  const list = qFilter === "todo" ? pendingShared()
    : qFilter === "done" ? sharedQuests.filter(q => isQuestDone(q.id))
<<<<<<< Updated upstream
      : [...sharedQuests].sort(byDue);
=======
      : [...sharedQuests].sort((a, b) => a.due.localeCompare(b.due));
>>>>>>> Stashed changes

  const segs = [["todo", "ค้างอยู่"], ["done", "สำเร็จแล้ว"], ["all", "ทั้งหมด"]]
    .map(([k, t]) => `<button type="button" data-act="filter" data-f="${k}" class="pill-tab ${qFilter === k ? "active" : ""}">${t}</button>`).join("");

  PUT.quests =
    pageHead("⚔️", "เควสห้องเรียน", `สมาชิกห้อง ${ROOM} เห็นงานชุดเดียวกันทั้งหมด`,
      `<button class="btn sm" data-act="open-task-modal">＋ เพิ่มงานของฉันเอง</button>`) +
    `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:18px" class="pop">
       <div class="filter-tabs">${segs}</div>
       <input class="search-pill" data-search placeholder="🔍 ค้นหางาน / ครู" value="${esc(qSearch)}">
       <span class="spacer"></span>
       ${ROLE === 'leader' ? `<button class="btn sm" data-act="copy-summary">📋 คัดลอกสรุปงาน</button><button class="btn btn-confirm sm" data-act="open-quest-modal">+ มอบหมายเควสให้ห้อง</button>` : ""}
     </div>` +
    (list.length ? list.map(sharedQuestItem).join("")
      : empty(qFilter === "done" ? "📭" : "🎯", "ไม่มีเควสในหมวดหมู่นี้ เยี่ยมมาก!"));
  applySearch();
}

function renderActivities() {
  PUT.activities =
    pageHead("🎪", "กิจกรรมห้องเรียน", `บอร์ดประกาศกิจกรรมและงานกลุ่มของห้อง ${ROOM}`,
      ROLE === 'leader' ? `<button class="btn btn-confirm sm" data-act="open-act-modal">+ เพิ่มกิจกรรมใหม่</button>` : "") +
    (actsErr ? `<div class="quest-card box pop" style="background:var(--rose-light)"><b>⚠️ โหลดกิจกรรมไม่ได้</b><div class="muted small">${esc(actsErr)}</div></div>` : "") +
<<<<<<< Updated upstream
    (!actsErr && classActivities.length ? [...classActivities].sort((a, b) => (daysLeft(actEnd(a)) < 0) - (daysLeft(actEnd(b)) < 0) || (a.date || "").localeCompare(b.date || "")).map((a, i) => `
=======
    (!actsErr && classActivities.length ? [...classActivities].sort((a, b) => (daysLeft(actEnd(a)) < 0) - (daysLeft(actEnd(b)) < 0) || a.date.localeCompare(b.date)).map((a, i) => `
>>>>>>> Stashed changes
      <div class="quest-card box pop" style="--i:${i};${daysLeft(actEnd(a)) < 0 ? "opacity:0.6" : ""}">
        <div class="qc-header">
          <div class="qc-avatar" style="background:var(--yellow-light)">🎪</div>
          <div class="qc-title-wrap">
            <b class="qc-subject">${esc(a.title)}</b>
            <span class="qc-time">📅 ${actRange(a)} · ${actWhen(a)}</span>
          </div>
          ${ROLE === 'leader' ? `<button class="qc-btn-icon" data-act="edit-act" data-id="${esc(a.id)}" title="แก้ไข">✏️</button><button class="qc-btn-icon del" data-act="del-act" data-id="${esc(a.id)}" title="ลบ">✕</button>` : ""}
        </div>
        ${a.description || a.assignee ? `<div class="qc-body">
          ${a.description ? `<div class="qc-note">${esc(a.description)}</div>` : ""}
          ${a.assignee ? `<div class="qc-tags"><span class="chip-tag">👤 ${esc(a.assignee)}</span></div>` : ""}
        </div>` : ""}
      </div>`).join("") : actsErr ? "" : empty("🎪", "ยังไม่มีประกาศกิจกรรมในห้องตอนนี้"));
}

function itemsOn(ds) {
  return [
    ...sharedQuests.filter(q => q.due === ds).map(q => ({
      kind: "shared", id: q.id, title: q.title, short: q.teacher,
      color: "#5856d6", done: isQuestDone(q.id), sub: `⚔️ เควสห้อง · ${q.teacher}`
    })),
    ...classActivities.filter(a => a.date <= ds && ds <= actEnd(a)).map(a => ({
      kind: "act", id: a.id, title: a.title,
      short: `🎪${a.title}`, color: "#f59e0b", sub: `🎪 กิจกรรมห้อง`
    }))
  ];
}

function renderCalendar() {
  const start = new Date(calY, calM, 1).getDay(), dim = new Date(calY, calM + 1, 0).getDate(), todayS = iso(new Date());
  let cells = "";
  for (let i = 0; i < start; i++) cells += `<div class="cal-cell blank"></div>`;
  for (let d = 1; d <= dim; d++) {
    const ds = iso(new Date(calY, calM, d)), items = itemsOn(ds), wd = (start + d - 1) % 7;
    cells += `<button class="cal-cell ${ds === todayS ? "today" : ""} ${ds === selDate ? "sel" : ""} ${wd === 0 || wd === 6 ? "weekend" : ""}"
      data-act="date" data-date="${ds}"><span class="num">${d}</span><div class="dots">
      ${items.slice(0, 3).map(it => `<i style="--c:${it.color}">${esc(it.short)}</i>`).join("")}
      ${items.length > 3 ? `<i class="more">+${items.length - 3}</i>` : ""}</div></button>`;
  }
  const sel = itemsOn(selDate), selWd = new Date(selDate + "T00:00").getDay();
  const selLabel = new Date(selDate + "T00:00").toLocaleDateString("th-TH", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const classes = SCHEDULE[selWd] ? SCHEDULE[selWd].filter(Boolean).length : 0;
  PUT.calendar =
    pageHead("🗓️", "ปฏิทินห้อง", `กำหนดการและกิจกรรมทั้งหมดของ ${ROOM}`) +
    `<div class="cal-head pop">
      <h2>${new Date(calY, calM).toLocaleDateString("th-TH", { month: "long", year: "numeric" })}</h2>
      <button class="icon-btn" data-act="cal" data-d="-1">◀</button>
      <button class="btn sm" data-act="cal" data-d="0">วันนี้</button>
      <button class="icon-btn" data-act="cal" data-d="1">▶</button>
    </div>
    <div class="cal box pop" style="--i:1">
      <div class="cal-week">${["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map(w => `<span>${w}</span>`).join("")}</div>
      <div class="cal-grid">${cells}</div>
    </div>
    <div class="day-panel box pop" style="--i:2">
      <div class="panel-head"><div style="display:block"><b>${selLabel}</b>
        <div class="muted small">${classes ? `📚 มีเรียน ${classes} คาบ` : "🏖️ ไม่มีเรียน"}</div></div></div>
      ${sel.length ? sel.map(it => `<div class="day-item ${it.done ? "done" : ""}" style="--c:${it.color}">
        <span class="sq"></span>
        <div class="t"><b>${esc(it.title)}</b><div class="muted small">${esc(it.sub)}</div></div></div>`).join("")
      : `<p class="muted" style="padding:10px 0">ไม่มีกำหนดการในวันนี้ 😴</p>`}
    </div>`;
}

// ===================== มุมหนังสือ =====================
async function loadBooks() {
  try { books = (await sb(`class_books?room=eq.${enc(ROOM)}&select=*`)) || []; bookErr = ""; }
  catch (err) { books = []; bookErr = String(err.message || err).slice(0, 160); console.error("โหลดหนังสือไม่สำเร็จ:", err); }
}

// งานส่วนตัวเก็บใน users.data.tasks (ของใครของมัน ไม่ต้องมีตารางใหม่)
function loadPersonalTasks() { if (D) { D.tasks = D.tasks || []; personalTasks = D.tasks; } personalErr = ""; }

async function savePersonalTask(title, extra = {}) {
  loadPersonalTasks();
  D.tasks.unshift({ id: uid(), title, subject: "", due: "", note: "", done: false, created_at: new Date().toISOString(), ...extra, title });
  loadPersonalTasks(); renderAll(); sfx(); toast("📝 เพิ่มงานแล้ว!");
  await persist();
}

async function togglePersonalTask(id, done) {
  const t = (D.tasks || []).find(x => x.id === id); if (!t) return;
  t.done = done;
  const dif = DIFF[t.diff || "normal"] || DIFF.easy;
  const btn = document.querySelector(`#page-${page} [data-act=toggle-task][data-id="${id}"]`);
  if (done && !t.rewarded) {
    t.rewarded = true;
    const xpGain = t.diff ? dif.xp : 10;
    const coinGain = Math.max(2, Math.floor(xpGain / 2));
    D.coins += coinGain;
    D.done = (D.done || 0) + 1;
    if (btn) { const r = btn.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2); }
    sfx("coin"); navigator.vibrate?.(15); toast(`🎯 ทำงานเสร็จ! +${xpGain} XP · +${coinGain} 🪙`); gainXP(xpGain);
  } else toast(done ? "✔ ทำเครื่องหมายเสร็จแล้ว" : "↩️ ยกเลิกการติ๊กแล้ว");
  persist();
  const card = btn?.closest(".quest-card"), hide = page === "home" ? done : (page === "tasks" && taskFilter !== "all");
  if (card && hide) { card.classList.add("leaving"); setTimeout(renderAll, 350); } else renderAll();
}

async function deletePersonalTask(id) {
  D.tasks = (D.tasks || []).filter(t => t.id !== id);
  loadPersonalTasks(); renderAll(); toast("🗑️ ลบงานแล้ว");
  await persist();
}

let rtChannel = null;
async function initRealtime() {
  try {
    if (rtChannel) { await sbClient.removeChannel(rtChannel); rtChannel = null; }
    rtChannel = sbClient.channel(`room:${ROOM}:${user}`);
    rtChannel.on("postgres_changes", { event: "*", schema: "public", table: "shared_quests", filter: `room=eq.${ROOM}` }, () => {
<<<<<<< Updated upstream
      loadClassData().then(renderAll);
    });
    rtChannel.on("postgres_changes", { event: "*", schema: "public", table: "class_activities", filter: `room_target=eq.${ROOM}` }, () => {
      loadClassData().then(renderAll);
=======
      loadClassData(); renderAll();
    });
    rtChannel.on("postgres_changes", { event: "*", schema: "public", table: "class_activities", filter: `room_target=eq.${ROOM}` }, () => {
      loadClassData(); renderAll();
>>>>>>> Stashed changes
    });
    rtChannel.on("postgres_changes", { event: "*", schema: "public", table: "personal_tasks", filter: `username=eq.${user}` }, () => {
      loadPersonalTasks(); renderAll();
    });
    await rtChannel.subscribe();
  } catch (err) {
    console.error("Realtime sync not available:", err);
    // Fall back to polling (refreshClass already runs every 15s)
  }
}
const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "#";
// ดึงปกอัตโนมัติจากไฟล์ Google Drive ที่แชร์เป็น "ทุกคนที่มีลิงก์"
function driveThumb(u) {
  if (!u || /\/folders\//.test(u)) return "";
  const m = u.match(/\/d\/([\w-]{15,})/) || u.match(/[?&]id=([\w-]{15,})/);
  return m ? `https://drive.google.com/thumbnail?id=${m[1]}&sz=w480` : "";
}
const hueOf = t => [...String(t)].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;

function fileToCover(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const W = 270, H = 360, c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d"), r = Math.max(W / img.width, H / img.height), w = img.width * r, h = img.height * r;
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("อ่านรูปไม่ได้")); };
    img.src = url;
  });
}
function setCoverPreview(src) {
  const p = $("#coverPrev");
  p.style.backgroundImage = src ? `url("${src}")` : ""; p.textContent = src ? "" : "📘";
}
function applyBookSearch() {
  qsa("#page-books .book").forEach(c => c.classList.toggle("hidden", !!bookSearch && !(c.dataset.q || "").includes(bookSearch)));
}

function renderBooks() {
  const subjects = [...new Set(books.map(b => b.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b, "th"));
  if (bookSubject !== "all" && !subjects.includes(bookSubject)) bookSubject = "all";
  const chips = ["all", ...subjects].map(s => `<button type="button" data-act="book-subject" data-s="${esc(s)}" class="pill-tab ${bookSubject === s ? "active" : ""}">${s === "all" ? "ทั้งหมด" : esc(s)}</button>`).join("");
  const list = books.filter(b => bookSubject === "all" || b.subject === bookSubject)
    .sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
  const cards = list.map((b, i) => {
    const src = b.cover || driveThumb(b.url), isNew = b.created_at && Date.now() - new Date(b.created_at) < 7 * 864e5;
    return `<article class="book-card box pop" data-id="${esc(b.id)}" data-q="${esc((b.title + " " + (b.subject || "") + " " + (b.author || "") + " " + (b.description || "")).toLowerCase())}" style="--i:${Math.min(i, 10)}">
      <div class="bc-cover" style="background:hsl(${hueOf(b.title)} 70% 88%)">
        <span style="font-size:40px">📘</span>
        ${src ? `<img class="book-img" loading="lazy" referrerpolicy="no-referrer" alt="" src="${esc(src)}">` : ""}
        ${isNew ? `<span class="chip-tag" style="position:absolute;top:8px;left:8px;background:var(--rose-accent);color:#fff">NEW</span>` : ""}
      </div>
      <div class="bc-info">
        <b class="bc-title">${esc(b.title)}</b>
        <div class="qc-tags" style="margin-top:2px">${b.subject ? `<span class="chip-tag">${esc(b.subject)}</span>` : ""}${b.author ? `<span class="chip-tag">✍️ ${esc(b.author)}</span>` : ""}</div>
        ${b.description ? `<div class="muted small">${esc(b.description)}</div>` : ""}
        <div style="margin-top:auto;padding-top:10px;display:flex;gap:6px;align-items:center">
          <a class="btn btn-confirm sm" style="flex:1;text-decoration:none" href="${esc(safeUrl(b.url))}" target="_blank" rel="noopener noreferrer">📖 เปิดอ่าน</a>
          ${ROLE === "leader" ? `<button class="qc-btn-icon" data-act="edit-book" data-id="${esc(b.id)}" title="แก้ไข">✏️</button><button class="qc-btn-icon del" data-act="del-book" data-id="${esc(b.id)}" title="ลบ">✕</button>` : ""}
        </div>
      </div></article>`;
  }).join("");
  PUT.books =
    pageHead("📚", "มุมหนังสือ", `หนังสือและเอกสารประกอบการเรียนของห้อง ${esc(ROOM)} · ${books.length} เล่ม`,
      ROLE === "leader" ? `<button class="btn btn-confirm sm" data-act="open-book-modal">+ เพิ่มหนังสือ</button>` : "") +
    `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:18px" class="pop">
       <div class="filter-tabs">${chips}</div>
       <input class="search-pill" data-bsearch placeholder="🔍 ค้นหาหนังสือ" value="${esc(bookSearch)}">
     </div>` +
    (bookErr ? `<div class="quest-card box pop" style="background:var(--rose-light)"><b>⚠️ โหลดมุมหนังสือไม่ได้</b><div class="muted small">${esc(bookErr)}</div></div>`
      : list.length ? `<div class="book-grid">${cards}</div>`
        : empty("📚", ROLE === "leader" ? "ยังไม่มีหนังสือ กด “+ เพิ่มหนังสือ” เพื่อแปะลิงก์จาก Google Drive" : "ยังไม่มีหนังสือในมุมนี้ รอหัวหน้าห้องมาเพิ่มนะ"));
  applyBookSearch();
}

const seenText = ds => {
  if (!ds) return ["off", "ยังไม่เคยเข้า"];
  const d = -daysLeft(ds);
  return d <= 0 ? ["on", "เข้าวันนี้"] : d === 1 ? ["", "เมื่อวาน"] : ["", `${d} วันก่อน`];
};

function renderMembers() {
  const rows = members.map(m => m.username === user ? { ...m, data: D, name: NAME } : m);
  if (!rows.some(m => m.username === user)) rows.push({ username: user, name: NAME, data: D });
  rows.sort((a, b) => (b.data?.lastDay || "").localeCompare(a.data?.lastDay || "") || (a.name || "").localeCompare(b.name || "", "th"));
  const today = iso(new Date()), onToday = rows.filter(m => m.data?.lastDay === today).length;
  const list = rows.map((m, i) => {
    const dt = m.data || {}, [cls, txt] = seenText(dt.lastDay), lead = isLeaderName(m.username);
    return `<div class="rank-item ${m.username === user ? "is-me" : ""}" style="padding:12px 14px">
      <div class="rank-avatar">${esc(dt.avatar || "🙂")}</div>
      <div class="rank-info">
        <b>${esc(m.name || m.username)}${lead ? " 👑" : ""}${m.username === user ? " (คุณ)" : ""}</b>
        <small>@${esc(m.username)} · LV.${levelOf(dt.xp || 0)} · สำเร็จ ${dt.done || 0} เควส</small>
      </div>
      <span class="chip-tag" style="${cls === "on" ? "background:var(--green-light);color:#065f46" : ""}">${txt}</span>
    </div>`;
  }).join("");
  PUT.members =
    pageHead("👥", "สมาชิกห้อง & อันดับ", `${ROOM} · ทั้งหมด ${rows.length} คน · เข้าใช้วันนี้ ${onToday} คน`) +
    leaderboardHtml() +
    (membersErr ? `<div class="quest-card box pop" style="background:var(--rose-light)"><b>⚠️ โหลดรายชื่อไม่ครบ</b><div class="muted small">${esc(membersErr)}</div></div>` : "") +
    `<div class="section-title"><span>📋</span> รายชื่อสมาชิกทั้งหมด</div>
     <div class="box pop" style="padding:10px 14px">${list}</div>`;
}

const fmtWhen = ts => {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleDateString("th-TH", { day: "numeric", month: "short" }) + " · " +
    d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) + " น.";
};

const CAT_ICONS = {
  "การบ้าน": "📚", "คณิตศาสตร์": "📐", "วิทยาศาสตร์": "🔬", "ภาษาไทย": "📖",
  "ภาษาอังกฤษ": "🔤", "สังคมศึกษา": "🌍", "สุขศึกษา/พละ": "🏃‍♂️", "งานกลุ่ม": "👥", "สอบย่อย": "🎯", "ส่วนตัว": "⭐"
};

function taskItem(t, i = 0) {
  const done = !!t.done;
  const cat = t.category || t.subject || "งานส่วนตัว";
  const icon = CAT_ICONS[cat] || "📝";
  const dif = DIFF[t.diff || "normal"] || { xp: 10 };
  const xpVal = t.diff ? dif.xp : 10;
  const [cls, txt] = t.due ? dueInfo(t.due, done) : ["", done ? "✔ สำเร็จ" : "ไม่มีกำหนดส่ง"];
  return `
    <div class="quest-card box pop ${done ? "done" : ""}" data-id="${esc(t.id)}" style="--i:${i}">
      <div class="qc-header">
        <div class="qc-avatar">${icon}</div>
        <div class="qc-title-wrap">
          <b class="qc-subject">${esc(t.title)}</b>
          <span class="qc-time">${esc(cat)}${t.created_at ? " · " + fmtWhen(t.created_at) : ""}</span>
        </div>
        <span class="qc-points">🪙 +${xpVal} Poin</span>
      </div>
      <div class="qc-body">
        ${t.note ? `<div class="qc-note">📝 ${esc(t.note)}</div>` : ""}
        <div class="qc-tags">
          <span class="chip-tag ${cls}">📅 ${t.due ? fmtShort(t.due) + " · " : ""}${txt}</span>
          <span class="chip-tag">👤 งานของฉันเอง</span>
        </div>
      </div>
      <div class="qc-footer">
        <button class="qc-btn-check ${done ? "checked" : ""}" data-act="toggle-task" data-id="${esc(t.id)}">
          <span>${done ? "✔ ทำงานนี้เสร็จแล้ว" : "＋ กดเมื่อทำเสร็จแล้ว"}</span>
        </button>
        <button class="qc-btn-icon" data-act="edit-task" data-id="${esc(t.id)}" title="แก้ไข">✏️</button>
        <button class="qc-btn-icon del" data-act="del-task" data-id="${esc(t.id)}" title="ลบ">✕</button>
      </div>
    </div>`;
}

function renderTasks() {
  const todo = personalTasks.filter(t => !t.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"));
  const done = personalTasks.filter(t => t.done), total = personalTasks.length;
  const pct = total ? Math.round(done.length / total * 100) : 0;
  const list = taskFilter === "todo" ? todo : taskFilter === "done" ? done : [...todo, ...done];
  const chips = [["todo", `ค้างอยู่ (${todo.length})`], ["done", `เสร็จแล้ว (${done.length})`], ["all", "ทั้งหมด"]]
    .map(([k, t]) => `<button type="button" data-act="task-filter" data-f="${k}" class="pill-tab ${taskFilter === k ? "active" : ""}">${t}</button>`).join("");
  PUT.tasks =
    pageHead("📝", "งานของฉัน", "เพิ่มงานเองได้ · เห็นแค่คุณคนเดียว · ทำเสร็จได้ XP!",
      `<button class="btn btn-confirm sm" data-act="open-task-modal">＋ เพิ่มงานละเอียด</button>`) +
    `<div class="box pop" style="display:flex;gap:8px;align-items:center;padding:12px 14px;margin-bottom:16px;flex-wrap:wrap">
      <input id="newTaskInput" type="text" maxlength="100" placeholder="พิมพ์ชื่องานด่วนแล้วกด Enter เช่น อ่านหนังสือบทที่ 5" style="flex:1;min-width:200px">
      <button class="btn btn-confirm sm" data-act="add-task">＋ เพิ่มด่วน</button>
    </div>` +
    (total ? `<div class="box pop" style="--i:1;padding:16px 20px;margin-bottom:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>ความคืบหน้า</b><b>${done.length}/${total} · ${pct}%</b></div>
      <div class="xp-track"><div class="xp-fill" style="width:${pct}%"></div></div></div>` : "") +
    `<div style="margin-bottom:16px" class="pop"><div class="filter-tabs">${chips}</div></div>` +
    (list.length ? list.map(taskItem).join("")
      : empty(taskFilter === "done" ? "🎯" : "📭", taskFilter === "done" ? "ยังไม่มีงานที่ทำเสร็จ" : "ไม่มีงานค้าง ชิลได้เลย! หรือกด '+ เพิ่มงานละเอียด'"));
}

// ===================== 5) Modal ฟอร์ม =====================
function fillTeachers() {
  const teachers = [...new Set(Object.values(SCHEDULE).flat().filter(s => s && s.teacher).map(s => s.teacher))].sort();
  if ($("#teacherSelect")) $("#teacherSelect").innerHTML = teachers.map(t => `<option>${t}</option>`).join("") + `<option>คุณครูท่านอื่น</option>`;
  if ($("#taskSubject")) $("#taskSubject").innerHTML = `<option value="">— ไม่ระบุวิชา —</option>` +
    Object.values(GROUPS).map(g => `<option>${g.name}</option>`).join("") + `<option>อื่นๆ</option>`;
}

function openModal(kind, item) {
  if (kind !== "task" && ROLE !== "leader") return;   // งานส่วนตัวทุกคนเปิดได้
  const m = $("#modal"); m.dataset.form = kind;
  if (kind === "task") {
    const f = $("#taskForm").elements, editing = !!item;
    $("#taskFormTitle").textContent = editing ? "แก้ไขงานของฉัน" : "เพิ่มงานของฉันเอง";
    $("#taskSubmit").textContent = editing ? "บันทึกการแก้ไข ✨" : "บันทึกงาน ✨";
    f["id"].value = item?.id || "";
    f["title"].value = item?.title || ($("#newTaskInput")?.value.trim() || "");
    if (f["category"]) f["category"].value = item?.category || item?.subject || "การบ้าน";
    if (f["diff"]) f["diff"].value = item?.diff || "normal";
    f["due"].value = item?.due || iso(new Date());
    f["note"].value = item?.note || "";
  } else if (kind === "quest") {
    const f = $("#questForm").elements, editing = !!item;
    $("#questFormTitle").textContent = editing ? "✏️ แก้ไขเควส" : "⚔️ มอบหมายเควสให้ห้อง";
    $("#questSubmit").textContent = editing ? "บันทึกการแก้ไข" : "ประกาศให้ทั้งห้อง";
    f["id"].value = item?.id || "";
    if (editing) {
      if (![...f["teacher"].options].some(o => o.value === item.teacher)) f["teacher"].add(new Option(item.teacher, item.teacher));
      f["title"].value = item.title; f["teacher"].value = item.teacher; f["type"].value = item.type;
      f["due"].value = item.due; f["diff"].value = item.diff || "normal"; f["note"].value = item.note || "";
    } else if (!f["due"].value) f["due"].value = iso(new Date());
  } else if (kind === "book") {
    const f = $("#bookForm").elements, editing = !!item;
    $("#bookFormTitle").textContent = editing ? "✏️ แก้ไขหนังสือ" : "📚 เพิ่มหนังสือเข้ามุมหนังสือ";
    $("#bookSubmit").textContent = editing ? "บันทึกการแก้ไข" : "เพิ่มหนังสือ";
    f["id"].value = item?.id || "";
    f["title"].value = item?.title || ""; f["subject"].value = item?.subject || ""; f["author"].value = item?.author || "";
    f["url"].value = item?.url || ""; f["description"].value = item?.description || "";
    bookCover = item?.cover || null; setCoverPreview(bookCover);
  } else {
    const f = $("#actForm").elements, editing = !!item;
    $("#actFormTitle").textContent = editing ? "✏️ แก้ไขกิจกรรม" : "🎪 เพิ่มกิจกรรมห้องเรียน";
    $("#actSubmit").textContent = editing ? "บันทึกการแก้ไข" : "บันทึกกิจกรรม";
    f["id"].value = item?.id || "";
    if (editing) {
      f["title"].value = item.title || ""; f["date"].value = item.date || ""; f["end_date"].value = item.end_date || "";
      f["assignee"].value = item.assignee || ""; f["description"].value = item.description || "";
    }
    if (!f["date"].value) f["date"].value = iso(new Date());
    f["end_date"].min = f["date"].value;
  }
  m.classList.add("open");
  setTimeout(() => $(`#${kind}Form [name=title]`)?.focus(), 80);
}

function closeModal() {
  $("#modal").classList.remove("open");
  ["questForm", "actForm", "bookForm", "taskForm"].forEach(id => { const f = $("#" + id); f.reset(); f.elements["id"].value = ""; });
  bookCover = null; setCoverPreview(null);
}

// บันทึกกิจกรรม: ถ้าฐานข้อมูลไม่มีคอลัมน์ไหน / id ไม่ใช่ text ระบบจะตัดฟิลด์นั้นแล้วลองใหม่เอง
async function writeAct(editId, data) {
  const dropped = [];
  for (let i = 0; i < 5; i++) {
    try {
      if (editId) await sb(`class_activities?id=eq.${enc(editId)}`, "PATCH", data);
      else await sb("class_activities", "POST", data);
      return dropped;
    } catch (err) {
      const e = errInfo(err), m = e.msg;
      const col = (m.match(/'(\w+)' column/) || m.match(/column "?(\w+)"?[^]*does not exist/) || [])[1];
      if (col && col in data && !["title", "date", "room_target"].includes(col)) { delete data[col]; dropped.push(col); continue; }
      if (!editId && "id" in data && e.code === "22P02") { delete data.id; dropped.push("id"); continue; }
      throw err;
    }
  }
  throw new Error("ลองบันทึกหลายครั้งแล้วไม่สำเร็จ");
}

$("#actForm").onsubmit = async e => {
  e.preventDefault();
  if (saving || ROLE !== "leader") return;
  const f = e.target.elements, editId = f["id"].value;
  const data = {
    title: f["title"].value.trim(), description: f["description"].value.trim(),
    date: f["date"].value, room: ROOM, room_target: ROOM, assignee: f["assignee"].value.trim()
  };
  const end = f["end_date"].value;
  if (!data.title) return toast("⚠️ ใส่ชื่อกิจกรรมก่อน");
  if (!data.date) return toast("⚠️ เลือกวันที่เริ่มก่อน");
  if (end && end < data.date) return toast("⚠️ วันสิ้นสุดต้องไม่ก่อนวันเริ่ม");
  if (editId) data.end_date = end && end > data.date ? end : null;
  else { data.id = uid(); if (end && end > data.date) data.end_date = end; }
  const btn = e.target.querySelector("[type=submit]"); saving = true; btn.disabled = true;
  try {
    const dropped = await writeAct(editId, data);
    closeModal(); sfx();
    toast(editId ? "✏️ แก้ไขกิจกรรมแล้ว" : "🎪 เพิ่มกิจกรรมห้องสำเร็จ!");
    if (dropped.includes("end_date")) setTimeout(() => toast("ℹ️ ตารางยังไม่มีคอลัมน์ end_date (บันทึกวันสิ้นสุดไม่ได้) · รัน schema.sql", 5000), 2400);
    commit();
  } catch (err) { console.error(err); toast("⚠️ บันทึกไม่สำเร็จ: " + friendlyErr(err, "class_activities"), 5000); }
  finally { saving = false; btn.disabled = false; }
};

$("#bookForm").onsubmit = async e => {
  e.preventDefault();
  if (saving || ROLE !== "leader") return;
  const f = e.target.elements, editId = f["id"].value;
  let url = f["url"].value.trim();
  if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
  if (!/^https?:\/\/[^\s]+\.[^\s]+/i.test(url)) return toast("⚠️ ใส่ลิงก์ให้ถูกต้อง เช่น https://drive.google.com/...");
  const data = {
    title: f["title"].value.trim(), subject: f["subject"].value.trim(), author: f["author"].value.trim(),
    description: f["description"].value.trim(), url, cover: bookCover
  };
  if (!data.title) return;
  const btn = e.target.querySelector("[type=submit]"); saving = true; btn.disabled = true;
  try {
    if (editId) await sb(`class_books?id=eq.${enc(editId)}`, "PATCH", data);
    else await sb("class_books", "POST", { id: uid(), ...data, room: ROOM, created_by: user });
    closeModal(); sfx(); toast(editId ? "✏️ แก้ไขหนังสือแล้ว" : "📚 เพิ่มหนังสือเข้ามุมหนังสือแล้ว!");
    commit();
  } catch (err) { console.error(err); toast("⚠️ บันทึกไม่สำเร็จ (รูปปกใหญ่เกินไปหรือยังไม่ได้รัน schema.sql?)"); }
  finally { saving = false; btn.disabled = false; }
};
$("#coverFile").addEventListener("change", async e => {
  const file = e.target.files[0]; if (!file) return;
  try { bookCover = await fileToCover(file); setCoverPreview(bookCover); }
  catch { toast("⚠️ อ่านรูปไม่ได้ ลองรูปอื่น"); }
  e.target.value = "";
});
$("#coverClear").onclick = () => { bookCover = null; setCoverPreview(null); };
// รูปปกที่โหลดไม่ได้ → ซ่อนรูป เหลือปกสีที่มีชื่อหนังสือ
document.addEventListener("error", e => { if (e.target.matches?.("img.book-img")) e.target.remove(); }, true);

$("#taskForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target.elements, editId = f["id"].value;
  const data = {
    title: f["title"].value.trim(),
    category: f["category"] ? f["category"].value : "",
    subject: f["category"] ? f["category"].value : (f["subject"]?.value || ""),
    diff: f["diff"] ? f["diff"].value : "normal",
    due: f["due"].value,
    note: f["note"].value.trim()
  };
  if (!data.title) return toast("⚠️ ใส่ชื่องานก่อน");
  closeModal();
  if (editId) {
    const t = (D.tasks || []).find(x => x.id === editId);
    if (t) Object.assign(t, data);
    renderAll(); toast("✏️ แก้ไขงานแล้ว"); await persist();
  } else {
    const q = $("#newTaskInput"); if (q) q.value = "";
    await savePersonalTask(data.title, data);
  }
};

// บันทึกเควสห้อง (shared_quests): ถ้าฐานข้อมูลไม่มีคอลัมน์ไหน / id ไม่ใช่ text ระบบจะตัดฟิลด์นั้นแล้วลองใหม่เอง
async function writeQuest(editId, data) {
  const dropped = [];
  for (let i = 0; i < 5; i++) {
    try {
      if (editId) await sb(`shared_quests?id=eq.${enc(editId)}`, "PATCH", data);
      else await sb("shared_quests", "POST", data);
      return dropped;
    } catch (err) {
      const e = errInfo(err), m = e.msg;
      const col = (m.match(/'(\w+)' column/) || m.match(/column "?(\w+)"?[^]*does not exist/) || [])[1];
      if (col && col in data && !["title", "room", "due"].includes(col)) { delete data[col]; dropped.push(col); continue; }
      if (!editId && "id" in data && e.code === "22P02") { delete data.id; dropped.push("id"); continue; }
<<<<<<< Updated upstream
      // คอลัมน์ที่ห้ามว่าง (NOT NULL) แต่เรายังไม่ได้ส่ง → เติมค่าที่เดาได้แล้วลองใหม่
      const nn = e.code === "23502" ? (m.match(/column "(\w+)"/) || [])[1] : null;
      const guess = { created_by: user, creator: user, author: user, owner: user, username: user, user_name: user, created_by_name: NAME, author_name: NAME, room_target: ROOM };
      if (nn && !(nn in data) && nn in guess) { data[nn] = guess[nn]; continue; }
=======
>>>>>>> Stashed changes
      throw err;
    }
  }
  throw new Error("ลองบันทึกหลายครั้งแล้วไม่สำเร็จ");
}

$("#questForm").onsubmit = async e => {
  e.preventDefault();                      // กันหน้าเว็บรีโหลดกลับหน้าแรก
  if (saving) return;
  if (ROLE !== "leader") return toast("⚠️ เฉพาะหัวหน้าห้องเท่านั้นที่มอบหมายเควสได้");
  const f = e.target.elements, editId = f["id"].value;
  const data = {
    title: f["title"].value.trim(), teacher: f["teacher"].value, type: f["type"].value,
    due: f["due"].value, diff: f["diff"].value, note: f["note"].value.trim(), room: ROOM
  };
  if (!data.title) return toast("⚠️ ใส่ชื่อเควสก่อน");
  if (!data.due) return toast("⚠️ เลือกวันกำหนดส่งก่อน");
<<<<<<< Updated upstream
  if (!editId) { data.id = uid(); data.created_by = user; }   // ตารางกำหนดให้ created_by ห้ามว่าง
=======
  if (!editId) data.id = uid();
>>>>>>> Stashed changes
  const btn = e.target.querySelector("[type=submit]"); saving = true; btn.disabled = true;
  try {
    const dropped = await writeQuest(editId, data);
    closeModal(); sfx();
    toast(editId ? "✏️ แก้ไขเควสแล้ว" : "⚔️ ประกาศเควสให้ห้องแล้ว!");
    if (dropped.length) setTimeout(() => toast("ℹ️ ตาราง shared_quests ยังไม่มีคอลัมน์: " + dropped.join(", ") + " · รัน schema.sql", 5000), 400);
    await commit();
  } catch (err) { console.error(err); toast("⚠️ บันทึกไม่สำเร็จ: " + friendlyErr(err, "shared_quests"), 5000); }
  finally { saving = false; btn.disabled = false; }
};

// ===================== 6) Event Listeners =====================
document.addEventListener("click", async e => {
  const t = e.target.closest("[data-act]"); if (!t) return;
  const act = t.dataset.act, id = t.dataset.id;
  switch (act) {
    case "open-task-modal": openModal("task"); break;
    case "edit-task": { const x = personalTasks.find(k => k.id === id); if (x) openModal("task", x); break; }
    case "task-filter": taskFilter = t.dataset.f; sfx(); renderTasks(); break;
    case "lb-period": lbPeriod = t.dataset.p; sfx(); renderHome(); renderMembers(); break;
    case "copy-uniform": copyText(`👕 ตารางใส่ชุดห้อง ${ROOM}\n` + [1, 2, 3, 4, 5].map(d => `• ${UNIFORM[d].day}: ${UNIFORM[d].icon} ${UNIFORM[d].name}`).join("\n")); break;
    case "page": sfx(); showPage(t.dataset.page); break;
    case "theme": toggleTheme(); break;
    case "logout": if (confirm("ต้องการออกจากระบบใช่ไหม?")) logout(); break;
    case "open-quest-modal": openModal("quest"); break;
    case "open-act-modal": openModal("act"); break;
    case "edit-act": { const a = classActivities.find(x => String(x.id) === id); if (a) openModal("act", a); break; }
    case "close": closeModal(); break;
    case "filter": qFilter = t.dataset.f; sfx(); renderQuests(); break;
    case "toggle-shared": toggleSharedQuest(id || t.closest("[data-id]")?.dataset.id, t); break;
    case "open-book-modal": openModal("book"); break;
    case "edit-book": { const b = books.find(x => x.id === id); if (b) openModal("book", b); break; }
    case "pick-cover": $("#coverFile").click(); break;
    case "book-subject": bookSubject = t.dataset.s; sfx(); renderBooks(); break;
    case "del-book":
      if (confirm("ลบหนังสือเล่มนี้ออกจากมุมหนังสือใช่ไหม? (ไฟล์ใน Drive ไม่ถูกลบ)")) {
        try { await sb(`class_books?id=eq.${enc(id)}`, "DELETE"); toast("🗑️ ลบหนังสือแล้ว"); commit(); }
        catch { toast("⚠️ ลบไม่สำเร็จ ลองใหม่อีกครั้ง"); }
      }
      break;
    case "edit-shared": { const q = sharedQuests.find(x => x.id === id); if (q) openModal("quest", q); break; }
    case "copy-summary": copyText(summaryText()); break;
    case "copy-pending": {
      const q = sharedQuests.find(x => x.id === id); if (!q) break;
      const pd = members.filter(m => !memberDone(m, id));
      copyText(`⏳ ยังไม่ส่ง «${q.title}» (${pd.length} คน)\n` + (pd.map(m => m.name || m.username).join(", ") || "ส่งครบแล้ว 🎉"));
      break;
    }
    case "notify": enablePush(); break;
    case "who": {
      const box = t.closest(".progress"); if (!box) break;
      const open = box.classList.toggle("open");
<<<<<<< Updated upstream
      const who = box.querySelector(".who"); if (who) who.style.display = open ? "grid" : "none";
=======
>>>>>>> Stashed changes
      open ? openQuests.add(id) : openQuests.delete(id);
      t.textContent = open ? "ซ่อนรายชื่อ" : "ดูรายชื่อ"; sfx(); break;
    }
    case "sync-cal": syncToGoogleCalendar(t.dataset.title, t.dataset.due, t.dataset.note); break;
    case "tt-day": selectedTimetableDay = +t.dataset.day; sfx(); renderTimetable(); break;
    case "del-shared":
      if (confirm("ลบเควสนี้ออกจากห้องใช่ไหม?")) {
        try { await sb(`shared_quests?id=eq.${enc(id)}`, "DELETE"); toast("🗑️ ลบเควสแล้ว"); commit(); }
        catch { toast("⚠️ ลบไม่สำเร็จ ลองใหม่อีกครั้ง"); }
      }
      break;
    case "del-act":
      if (confirm("ลบกิจกรรมนี้ใช่ไหม?")) {
        try { await sb(`class_activities?id=eq.${enc(id)}`, "DELETE"); toast("🗑️ ลบกิจกรรมแล้ว"); commit(); }
        catch { toast("⚠️ ลบไม่สำเร็จ ลองใหม่อีกครั้ง"); }
      }
      break;
    case "add-task": {
      const input = $("#newTaskInput"); const title = input.value.trim();
      if (!title) return;
      input.disabled = true;
      savePersonalTask(title).finally(() => { input.disabled = false; input.value = ""; });
      break;
    }
    case "toggle-task": {
      const t = personalTasks.find(x => x.id === id);
      if (t) togglePersonalTask(id, !t.done);
      break;
    }
    case "del-task":
      if (confirm("ลบงานนี้ออกจากรายการใช่ไหม?")) {
        try { await deletePersonalTask(id); } catch { toast("⚠️ ลบไม่สำเร็จ ลองใหม่อีกครั้ง"); }
      }
      break;
    case "date": selDate = t.dataset.date; sfx(); renderCalendar(); break;
    case "cal": {
      const d = +t.dataset.d;
      if (d === 0) { const n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); selDate = iso(n); }
      else { const n = new Date(calY, calM + d, 1); calY = n.getFullYear(); calM = n.getMonth(); }
      sfx(); renderCalendar(); break;
    }
  }
});

document.addEventListener("input", e => {
  if (e.target.matches("#actForm [name=date]")) $("#actForm [name=end_date]").min = e.target.value;
  if (e.target.matches("[data-bsearch]")) { bookSearch = e.target.value.trim().toLowerCase(); applyBookSearch(); }
  if (e.target.matches("[data-search]")) { qSearch = e.target.value.trim().toLowerCase(); applySearch(); }
});
document.addEventListener("keydown", e => {
  if (e.target.matches("#newTaskInput") && e.key === "Enter") {
    e.preventDefault();
    const btn = document.querySelector("[data-act=add-task]"); if (btn) btn.click();
  }
});

function toggleTheme() {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  localStorage.setItem("ms_theme", t);
  sfx();
}

// ===================== 7) Init =====================
document.documentElement.dataset.theme = localStorage.getItem("ms_theme")
  || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const n0 = new Date(); calY = n0.getFullYear(); calM = n0.getMonth();
fillTeachers();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
$("#subjectList").innerHTML = Object.values(GROUPS).map(g => `<option value="${g.name}">`).join("");
const session = localStorage.getItem("ms_session");
session ? startApp(session) : showAuth();
const classSig = () => JSON.stringify([sharedQuests, classActivities, membersErr, actsErr,
  members.map(m => [m.username, (m.data?.hw || []).filter(h => h.done).length, m.data?.xp || 0])]);
async function refreshClass() {
  if (!user || document.hidden || $("#modal").classList.contains("open")) return;
  const before = classSig();
  await loadClassData();
  await loadPersonalTasks();
  if (classSig() !== before) renderAll(); else { renderHome(); renderTimetable(); }
  if (page === "books") { await loadBooks(); renderBooks(); }
  if (page === "tasks") { renderTasks(); }
}
setInterval(refreshClass, 15000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshClass(); });
<<<<<<< Updated upstream
=======

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
>>>>>>> Stashed changes
