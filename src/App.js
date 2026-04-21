import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

/* ═══════════════════════════════════════════════════════════════════════════
   DATOS
═══════════════════════════════════════════════════════════════════════════ */
const STOIC_QUOTES = [
  { text: "La felicidad de tu vida depende de la calidad de tus pensamientos.", author: "Marco Aurelio" },
  { text: "Primero dite a ti mismo lo que quieres ser, y luego haz lo que tienes que hacer.", author: "Epicteto" },
  { text: "No está ocupado el que hace mucho, sino el que hace poco que valga la pena.", author: "Séneca" },
  { text: "No busques que las cosas sucedan como tú quieres, sino desea que sean como son.", author: "Epicteto" },
  { text: "El hombre sabio no se queja de los vientos contrarios, sino que aprende a navegar.", author: "Epicteto" },
  { text: "La vida, si saben usarla, es larga.", author: "Séneca" },
  { text: "Si no está en tu control, no te preocupes. Si está en tu control, actúa.", author: "Marco Aurelio" },
  { text: "La mejor venganza es no ser como tu enemigo.", author: "Marco Aurelio" },
  { text: "Sé tolerante con los demás y exigente contigo mismo.", author: "Marco Aurelio" },
  { text: "No hay viento favorable para el que no sabe a qué puerto va.", author: "Séneca" },
  { text: "Mientras enseñamos, aprendemos.", author: "Séneca" },
  { text: "Ocupa tu mente con buenos pensamientos, o la mente la ocupará con los malos.", author: "Epicteto" },
  { text: "Pierde el día que no hayas reído.", author: "Séneca" },
  { text: "El alma se colorea con el color de sus pensamientos.", author: "Marco Aurelio" },
  { text: "Rehúsa tus miedos y no serán tus males.", author: "Séneca" },
  { text: "La dificultad es lo que despierta el genio.", author: "Epicteto" },
  { text: "No te quejes de nada, solo mejora.", author: "Marco Aurelio" },
  { text: "Cuando te levantes por la mañana, piensa en qué privilegio es estar vivo.", author: "Marco Aurelio" },
  { text: "El tiempo cura todo lo que la razón no puede.", author: "Séneca" },
  { text: "Eres más poderoso de lo que piensas. Actúa en consecuencia.", author: "Marco Aurelio" },
];

const REFLECTION_QUESTIONS = [
  "¿Qué aprendiste hoy de ti mismo?",
  "¿En qué momento del día te sentiste más vivo y presente?",
  "¿Qué harías diferente si pudieras repetir este día?",
  "¿A quién impactaste positivamente hoy?",
  "¿Qué obstáculo superaste hoy y cómo lo lograste?",
  "¿Cómo te acercaste hoy a tu mejor versión?",
  "¿Qué te sorprendió gratamente hoy?",
  "¿Actuaste conforme a tus valores más importantes?",
  "¿Qué momento del día quisieras guardar en tu memoria?",
  "¿En qué área de tu vida pusiste más energía hoy?",
  "¿Cómo contribuiste al bienestar de alguien más?",
  "¿Qué pensamiento recurrente tuviste hoy y qué te dice de ti?",
];

const DEFAULT_HABITS = [
  { id:1, name:"Ejercicio",         icon:"🏃", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"07:00" } },
  { id:2, name:"Lectura",           icon:"📚", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"21:00" } },
  { id:3, name:"Meditación",        icon:"🧘", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"06:30" } },
  { id:4, name:"Hidratación",       icon:"💧", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"08:00" } },
  { id:5, name:"Alimentación sana", icon:"🥗", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"12:00" } },
  { id:6, name:"Gratitud",          icon:"🙏", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"22:00" } },
  { id:7, name:"Aprendizaje",       icon:"🎯", frequency:"Diaria",  active:true, reminder:{ enabled:false, time:"19:00" } },
];

const ICONS       = ["🏃","📚","🧘","💧","🥗","🙏","🎯","💪","✍️","🌿","🎵","🎨","😴","🚶","❤️","🌱","💡","🏋️","🧠","☀️","🌊","📖","🍎","🤝","🔥"];
const FREQUENCIES = ["Diaria", "Lun-Vie"];
const LUN_VIE     = [0, 1, 2, 3, 4]; // 0=lun … 4=vie (índice local)

/* ═══════════════════════════════════════════════════════════════════════════
   UTILIDADES DE FECHA — siempre hora LOCAL del dispositivo, nunca UTC
═══════════════════════════════════════════════════════════════════════════ */
const localDateStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const localDayIdx = (d = new Date()) => (d.getDay() === 0 ? 6 : d.getDay() - 1);

const parseDateStr = (ds) => {
  const [y, m, day] = ds.split("-").map(Number);
  return new Date(y, m - 1, day);
};

const dayShort = (ds) =>
  ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][parseDateStr(ds).getDay()];

const dayOfYear = (d = new Date()) =>
  Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);

const formatFullDate = (d = new Date()) => {
  const days   = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
  const months = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto",
                  "septiembre","octubre","noviembre","diciembre"];
  return `${days[d.getDay()]}, ${d.getDate()} de ${months[d.getMonth()]}`;
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "¡Buenos días";
  if (h < 19) return "¡Buenas tardes";
  return "¡Buenas noches";
};

const isScheduledOn = (habit, date = new Date()) => {
  if (habit.frequency === "Diaria")   return true;
  if (habit.frequency === "Lun-Vie")  return LUN_VIE.includes(localDayIdx(date));
  return true;
};

const lastNDays = (n) => {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(localDateStr(d));
  }
  return days;
};

const daysOfCurrentMonth = () => {
  const now   = new Date();
  const year  = now.getFullYear();
  const month = now.getMonth();
  const total = new Date(year, month + 1, 0).getDate();
  const days  = [];
  for (let i = 1; i <= total; i++) days.push(localDateStr(new Date(year, month, i)));
  return days;
};

const daysOfCurrentYear = () => {
  const now  = new Date();
  const year = now.getFullYear();
  const days = [];
  const d    = new Date(year, 0, 1);
  while (d <= now) {
    days.push(localDateStr(new Date(d)));
    d.setDate(d.getDate() + 1);
  }
  return days;
};

/* ═══════════════════════════════════════════════════════════════════════════
   LOCAL STORAGE
═══════════════════════════════════════════════════════════════════════════ */
const lsGet = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
};
const lsSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

/* ═══════════════════════════════════════════════════════════════════════════
   MIGRACIÓN de versiones anteriores
═══════════════════════════════════════════════════════════════════════════ */
const migrateHabits = (stored) =>
  stored.map((h) => ({
    ...h,
    frequency: h.frequency === "Semanal" ? "Diaria" : (h.frequency || "Diaria"),
    reminder:  h.reminder
      ? { enabled: h.reminder.enabled ?? false, time: h.reminder.time ?? "08:00" }
      : { enabled: false, time: "08:00" },
  }));

/* ═══════════════════════════════════════════════════════════════════════════
   TEMA
═══════════════════════════════════════════════════════════════════════════ */
const C = {
  bg: "#F5EDE0", card: "#FDFAF4", primary: "#7B3A1C",
  primaryMid: "#9C4D2A", accent: "#3E7258", accentLight: "#5A9476",
  dark: "#271610", mid: "#6B4F3A", muted: "#A08872",
  border: "#E4D5BE", highlight: "#F5EDD8", gold: "#C9943A",
};

const s = {
  wrap:    { fontFamily:"'Josefin Sans',sans-serif", background:C.bg, minHeight:"100vh", maxWidth:430, margin:"0 auto", display:"flex", flexDirection:"column" },
  header:  { background:`linear-gradient(160deg,${C.primary} 0%,${C.primaryMid} 100%)`, paddingTop:"max(22px,env(safe-area-inset-top))", paddingBottom:18, paddingLeft:24, paddingRight:24, color:"white" },
  htop:    { display:"flex", justifyContent:"space-between", alignItems:"flex-start" },
  appName: { fontFamily:"'Cormorant Garamond',serif", fontSize:28, fontWeight:600, letterSpacing:1, margin:0, lineHeight:1.1 },
  greeting:{ fontSize:12, opacity:.7, marginTop:3, letterSpacing:1 },
  streak:  { background:"rgba(255,255,255,.15)", borderRadius:20, padding:"4px 12px", fontSize:13, display:"flex", alignItems:"center", gap:4 },
  content: { flex:1, overflowY:"auto", padding:"18px 14px 96px", WebkitOverflowScrolling:"touch" },
  card:    { background:C.card, borderRadius:18, padding:18, marginBottom:14, boxShadow:"0 3px 14px rgba(44,24,16,.09)", border:`1px solid ${C.border}` },
  cardDark:{ background:`linear-gradient(145deg,${C.primary} 0%,${C.primaryMid} 100%)`, borderRadius:18, padding:"20px 18px", marginBottom:14, boxShadow:"0 4px 18px rgba(123,58,28,.3)" },
  cardAcc: { background:`linear-gradient(145deg,${C.accent} 0%,${C.accentLight} 100%)`, borderRadius:18, padding:"20px 18px", marginBottom:14, boxShadow:"0 4px 18px rgba(62,114,88,.3)" },
  sec:     { fontSize:11, color:C.muted, letterSpacing:2, textTransform:"uppercase", fontWeight:600, marginBottom:10, display:"flex", alignItems:"center", gap:6 },
  qText:   { fontFamily:"'Cormorant Garamond',serif", fontSize:20, fontStyle:"italic", color:"white", lineHeight:1.65, marginBottom:10 },
  qAuth:   { fontSize:11, color:"rgba(255,255,255,.6)", letterSpacing:2, textTransform:"uppercase" },
  hRow:    { display:"flex", alignItems:"center", padding:"11px 0", borderBottom:`1px solid ${C.border}`, gap:12 },
  hIcon:   { fontSize:22, width:32, textAlign:"center", flexShrink:0 },
  hName:   { flex:1, fontSize:15, color:C.dark },
  hFreq:   { fontSize:11, color:C.accent, fontWeight:600, letterSpacing:.5 },
  chk:     { width:28, height:28, borderRadius:"50%", border:`2px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"center", transition:"all .2s", flexShrink:0, background:"transparent", cursor:"pointer" },
  chkDone: { background:C.accent, borderColor:C.accent },
  btn:     { background:C.primary, color:"white", border:"none", borderRadius:12, padding:"13px 20px", fontSize:13, fontFamily:"'Josefin Sans',sans-serif", letterSpacing:1.5, cursor:"pointer", width:"100%", textTransform:"uppercase", fontWeight:600, marginTop:8 },
  btnAcc:  { background:C.accent, color:"white", border:"none", borderRadius:12, padding:"13px 20px", fontSize:13, fontFamily:"'Josefin Sans',sans-serif", letterSpacing:1.5, cursor:"pointer", width:"100%", textTransform:"uppercase", fontWeight:600, marginTop:8 },
  btnOut:  { background:"transparent", color:C.primary, border:`2px solid ${C.primary}`, borderRadius:12, padding:"11px 20px", fontSize:13, fontFamily:"'Josefin Sans',sans-serif", letterSpacing:1.5, cursor:"pointer", textTransform:"uppercase", fontWeight:600 },
  btnXs:   { background:"transparent", color:C.muted, border:`1px solid ${C.border}`, borderRadius:8, padding:"5px 10px", fontSize:11, fontFamily:"'Josefin Sans',sans-serif", letterSpacing:1, cursor:"pointer", textTransform:"uppercase", fontWeight:600 },
  ta:      { width:"100%", background:C.highlight, border:`1px solid ${C.border}`, borderRadius:12, padding:"13px 14px", fontSize:16, fontFamily:"'Josefin Sans',sans-serif", color:C.dark, resize:"vertical", minHeight:96, boxSizing:"border-box", outline:"none", WebkitAppearance:"none" },
  inp:     { width:"100%", background:C.highlight, border:`1px solid ${C.border}`, borderRadius:12, padding:"12px 14px", fontSize:16, fontFamily:"'Josefin Sans',sans-serif", color:C.dark, boxSizing:"border-box", outline:"none", WebkitAppearance:"none" },
  tInp:    { background:C.highlight, border:`1px solid ${C.border}`, borderRadius:8, padding:"6px 10px", fontSize:14, fontFamily:"'Josefin Sans',sans-serif", color:C.dark, outline:"none" },
  lbl:     { fontSize:11, color:C.muted, letterSpacing:1.5, textTransform:"uppercase", fontWeight:600, marginBottom:6, display:"block" },
  pill:    (a) => ({ padding:"7px 14px", borderRadius:20, border:`2px solid ${a ? C.primary : C.border}`, background:a ? C.primary : "transparent", color:a ? "white" : C.dark, cursor:"pointer", fontSize:13, fontFamily:"'Josefin Sans',sans-serif", fontWeight:600, transition:"all .2s" }),
  tabBar:  { position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:430, background:C.card, borderTop:`1px solid ${C.border}`, display:"flex", padding:"8px 0", paddingBottom:"max(10px,env(safe-area-inset-bottom))", boxShadow:"0 -4px 20px rgba(44,24,16,.12)", zIndex:100 },
  tabItem: (a) => ({ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:2, cursor:"pointer", padding:"4px 0", color:a ? C.primary : C.muted }),
  tabDot:  { width:5, height:5, borderRadius:"50%", background:C.primary, marginTop:2 },
  badge:   { display:"inline-flex", alignItems:"center", gap:4, background:C.accent, color:"white", padding:"5px 12px", borderRadius:20, fontSize:12, fontWeight:600, letterSpacing:1, marginTop:8 },
  rBox:    { background:C.highlight, borderRadius:12, padding:14, marginTop:8, border:`1px solid ${C.border}` },
  row:     { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 },
};

/* ═══════════════════════════════════════════════════════════════════════════
   SUB-COMPONENTES
═══════════════════════════════════════════════════════════════════════════ */
const ProgressRing = ({ percent, size = 88, stroke = 9 }) => {
  const r    = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const off  = circ - (percent / 100) * circ;
  return (
    <svg width={size} height={size} style={{ flexShrink:0 }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.border} strokeWidth={stroke}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.accent} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition:"stroke-dashoffset .6s ease" }}/>
      <text x={size/2} y={size/2 - 6}  textAnchor="middle" fill={C.dark}  fontSize="18" fontWeight="700">{percent}%</text>
      <text x={size/2} y={size/2 + 10} textAnchor="middle" fill={C.muted} fontSize="10">hoy</text>
    </svg>
  );
};

const Toggle = ({ on, onToggle }) => (
  <div onClick={onToggle} style={{ width:42, height:24, borderRadius:12, background:on ? C.accent : C.border, display:"flex", alignItems:"center", cursor:"pointer", padding:"0 3px", transition:"background .25s", flexShrink:0 }}>
    <div style={{ width:18, height:18, borderRadius:"50%", background:"white", boxShadow:"0 1px 4px rgba(0,0,0,.25)", transition:"transform .25s", transform:on ? "translateX(18px)" : "translateX(0)" }}/>
  </div>
);

const Toast = ({ msg, onClose }) => (
  <div style={{ position:"fixed", top:14, left:"50%", transform:"translateX(-50%)", zIndex:9999, background:C.dark, color:"white", padding:"11px 20px", borderRadius:14, fontSize:13, fontFamily:"'Josefin Sans',sans-serif", boxShadow:"0 6px 24px rgba(0,0,0,.25)", display:"flex", alignItems:"center", gap:10, maxWidth:380, width:"calc(100% - 28px)" }}>
    <span style={{ flex:1 }}>{msg}</span>
    <button onClick={onClose} style={{ background:"none", border:"none", color:"rgba(255,255,255,.6)", cursor:"pointer", fontSize:16, lineHeight:1 }}>✕</button>
  </div>
);

const ReminderBanner = ({ habits, onDismiss, onCheckIn }) => {
  if (!habits || habits.length === 0) return null;
  return (
    <div style={{ position:"fixed", top:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:430, zIndex:500, background:`linear-gradient(135deg,${C.gold} 0%,#A8732A 100%)`, boxShadow:"0 4px 20px rgba(0,0,0,.25)", padding:"14px 18px", paddingTop:"max(14px,env(safe-area-inset-top))" }}>
      <div style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
        <span style={{ fontSize:28, lineHeight:1, flexShrink:0 }}>⏰</span>
        <div style={{ flex:1 }}>
          <div style={{ color:"white", fontWeight:700, fontSize:14, marginBottom:4 }}>
            {habits.length === 1
              ? `¡Hora de: ${habits[0].icon} ${habits[0].name}!`
              : `¡Tienes ${habits.length} hábitos pendientes!`}
          </div>
          {habits.length > 1 && (
            <div style={{ color:"rgba(255,255,255,.85)", fontSize:12, marginBottom:6 }}>
              {habits.map((h) => `${h.icon} ${h.name}`).join("  ·  ")}
            </div>
          )}
          <div style={{ display:"flex", gap:8, marginTop:8 }}>
            <button onClick={onCheckIn} style={{ background:"white", color:C.gold, border:"none", borderRadius:10, padding:"7px 14px", fontSize:12, fontFamily:"'Josefin Sans',sans-serif", fontWeight:700, cursor:"pointer", letterSpacing:.5, textTransform:"uppercase" }}>
              Ir al check-in
            </button>
            <button onClick={onDismiss} style={{ background:"rgba(255,255,255,.2)", color:"white", border:"none", borderRadius:10, padding:"7px 14px", fontSize:12, fontFamily:"'Josefin Sans',sans-serif", fontWeight:600, cursor:"pointer" }}>
              Ahora no
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PANTALLA: BIENVENIDA
═══════════════════════════════════════════════════════════════════════════ */
const NameSetup = ({ onSave }) => {
  const [name, setName] = useState("");
  return (
    <div style={{ ...s.wrap, justifyContent:"center", alignItems:"center", padding:32, minHeight:"100vh", background:`linear-gradient(160deg,${C.primary} 0%,${C.primaryMid} 60%,${C.bg} 100%)` }}>
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ fontSize:64, marginBottom:12 }}>🌿</div>
        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:36, fontWeight:600, color:"white", marginBottom:8 }}>Hábito Diario</div>
        <div style={{ fontSize:14, color:"rgba(255,255,255,.65)", letterSpacing:1 }}>Tu compañero de crecimiento personal</div>
      </div>
      <div style={{ background:C.card, borderRadius:20, padding:28, width:"100%", boxShadow:"0 8px 32px rgba(0,0,0,.2)" }}>
        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:22, color:C.dark, marginBottom:6 }}>¿Cómo te llamas?</div>
        <div style={{ fontSize:13, color:C.muted, marginBottom:20, lineHeight:1.5 }}>Así te saludaremos cada día.</div>
        <input style={{ ...s.inp, marginBottom:16, fontSize:18 }} placeholder="Tu nombre o apodo..."
          value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && name.trim() && onSave(name.trim())} autoFocus/>
        <button style={{ ...s.btn, marginTop:0, opacity:name.trim() ? 1 : .5 }}
          onClick={() => name.trim() && onSave(name.trim())}>Comenzar →</button>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PANTALLA: INICIO
═══════════════════════════════════════════════════════════════════════════ */
const Inicio = ({ habits, checkins, toggleCheckin, quote, userName, today }) => {
  const active    = habits.filter((h) => h.active);
  const scheduled = active.filter((h) => isScheduledOn(h));
  const doneToday = (checkins[today] || []).filter((id) => scheduled.find((h) => h.id === id));
  const pct       = scheduled.length > 0 ? Math.round((doneToday.length / scheduled.length) * 100) : 0;
  const intention = lsGet("hd-intentions", {})[today];

  return (
    <div>
      <div style={s.cardDark}>
        <div style={{ ...s.sec, color:"rgba(255,255,255,.5)" }}>✦ FRASE DEL DÍA</div>
        <div style={s.qText}>"{quote.text}"</div>
        <div style={s.qAuth}>— {quote.author}</div>
      </div>

      <div style={s.card}>
        <div style={s.sec}>☀️ Progreso de hoy</div>
        <div style={{ display:"flex", alignItems:"center", gap:18 }}>
          <ProgressRing percent={pct}/>
          <div>
            <div style={{ fontSize:28, fontWeight:700, color:C.dark, lineHeight:1 }}>
              {doneToday.length}<span style={{ fontSize:16, color:C.muted, fontWeight:400 }}>/{scheduled.length}</span>
            </div>
            <div style={{ fontSize:13, color:C.muted, marginTop:4 }}>hábitos de hoy</div>
            {pct === 100 && scheduled.length > 0 && (
              <div style={{ marginTop:8, fontSize:14, color:C.accent, fontWeight:700 }}>🎉 ¡Día perfecto, {userName}!</div>
            )}
            {pct >= 60 && pct < 100 && (
              <div style={{ marginTop:8, fontSize:13, color:C.gold }}>💪 ¡Vas muy bien!</div>
            )}
          </div>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.sec}>✅ Check-in de hoy</div>
        {scheduled.length === 0
          ? <div style={{ color:C.muted, textAlign:"center", padding:"24px 0", fontSize:14 }}>Ve a "Hábitos" para configurar los tuyos</div>
          : scheduled.map((h) => {
              const done = (checkins[today] || []).includes(h.id);
              return (
                <div key={h.id} style={{ ...s.hRow, cursor:"pointer" }} onClick={() => toggleCheckin(h.id)}>
                  <span style={s.hIcon}>{h.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ ...s.hName, textDecoration:done ? "line-through" : "none" }}>{h.name}</div>
                    <div style={s.hFreq}>{h.frequency}</div>
                  </div>
                  <div style={{ ...s.chk, ...(done ? s.chkDone : {}) }}>
                    {done && <span style={{ color:"white", fontSize:15, lineHeight:1 }}>✓</span>}
                  </div>
                </div>
              );
            })}
      </div>

      {intention && (
        <div style={{ ...s.card, borderLeft:`4px solid ${C.accent}` }}>
          <div style={s.sec}>🌅 Mi intención de hoy</div>
          <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:19, color:C.dark, fontStyle:"italic", lineHeight:1.55 }}>
            "{intention}"
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PANTALLA: HÁBITOS
═══════════════════════════════════════════════════════════════════════════ */
const Habitos = ({ habits, setHabits }) => {
  const [showAdd,   setShowAdd]   = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newHabit,  setNewHabit]  = useState({ name:"", icon:"⭐", frequency:"Diaria", reminder:{ enabled:false, time:"08:00" } });

  const active = habits.filter((h) => h.active);

  const removeHabit    = (id) => setHabits((p) => p.map((h) => h.id === id ? { ...h, active:false } : h));
  const updateFreq     = (id, freq) => setHabits((p) => p.map((h) => h.id === id ? { ...h, frequency:freq } : h));
  const updateReminder = (id, field, val) => setHabits((p) => p.map((h) => h.id === id ? { ...h, reminder:{ ...h.reminder, [field]:val } } : h));

  const addHabit = () => {
    if (!newHabit.name.trim() || active.length >= 7) return;
    setHabits((p) => [...p, { id:Date.now(), ...newHabit, active:true }]);
    setNewHabit({ name:"", icon:"⭐", frequency:"Diaria", reminder:{ enabled:false, time:"08:00" } });
    setShowAdd(false);
  };

  return (
    <div>
      <div style={{ background:`${C.gold}18`, border:`1px solid ${C.gold}40`, borderRadius:14, padding:"14px 16px", marginBottom:14, display:"flex", gap:12, alignItems:"flex-start" }}>
        <span style={{ fontSize:22, flexShrink:0 }}>⏰</span>
        <div>
          <div style={{ fontSize:13, fontWeight:700, color:C.gold, marginBottom:3 }}>Cómo funcionan los recordatorios</div>
          <div style={{ fontSize:12, color:C.muted, lineHeight:1.6 }}>
            Cuando abras la app cerca de la hora configurada, aparecerá un aviso en pantalla. Funciona en iPhone y Android.
          </div>
        </div>
      </div>

      <div style={s.card}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
          <div style={s.sec}>✅ Mis 7 hábitos</div>
          <div style={{ fontSize:13, color:active.length >= 7 ? C.accent : C.gold, fontWeight:600 }}>{active.length}/7</div>
        </div>

        {active.length === 0 && (
          <div style={{ color:C.muted, padding:"16px 0", fontSize:14, textAlign:"center" }}>Aún no tienes hábitos activos.</div>
        )}

        {active.map((h) => {
          const isE = editingId === h.id;
          return (
            <div key={h.id} style={{ borderBottom:`1px solid ${C.border}`, paddingBottom:10, marginBottom:6 }}>
              <div style={{ ...s.hRow, borderBottom:"none", paddingBottom:0 }}>
                <span style={s.hIcon}>{h.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={s.hName}>{h.name}</div>
                  <div style={s.hFreq}>
                    {h.frequency}
                    {h.reminder?.enabled && <span style={{ color:C.gold }}> · ⏰ {h.reminder.time}</span>}
                  </div>
                </div>
                <div style={{ display:"flex", gap:6 }}>
                  <button style={s.btnXs} onClick={() => setEditingId(isE ? null : h.id)}>{isE ? "cerrar" : "editar"}</button>
                  <button onClick={() => removeHabit(h.id)} style={{ background:"none", border:"none", color:C.muted, cursor:"pointer", fontSize:18, padding:4, lineHeight:1 }}>✕</button>
                </div>
              </div>

              {isE && (
                <div style={s.rBox}>
                  <div style={{ marginBottom:14 }}>
                    <label style={s.lbl}>Frecuencia</label>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                      {FREQUENCIES.map((f) => (
                        <button key={f} style={s.pill(h.frequency === f)} onClick={() => updateFreq(h.id, f)}>{f}</button>
                      ))}
                    </div>
                  </div>
                  <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:12 }}>
                    <div style={s.row}>
                      <div>
                        <div style={{ fontSize:14, color:C.dark }}>⏰ Recordatorio en app</div>
                        <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>Aviso cuando abras la app</div>
                      </div>
                      <Toggle on={h.reminder?.enabled} onToggle={() => updateReminder(h.id, "enabled", !h.reminder?.enabled)}/>
                    </div>
                    {h.reminder?.enabled && (
                      <div style={s.row}>
                        <span style={{ fontSize:14, color:C.dark }}>Hora del aviso</span>
                        <input type="time" style={s.tInp} value={h.reminder?.time || "08:00"}
                          onChange={(e) => updateReminder(h.id, "time", e.target.value)}/>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {active.length < 7 && !showAdd && (
          <button style={s.btn} onClick={() => setShowAdd(true)}>+ Agregar hábito</button>
        )}

        {showAdd && (
          <div style={{ marginTop:16, padding:16, background:C.highlight, borderRadius:14, border:`1px solid ${C.border}` }}>
            <div style={{ marginBottom:12 }}>
              <label style={s.lbl}>Nombre del hábito</label>
              <input style={s.inp} value={newHabit.name}
                onChange={(e) => setNewHabit((p) => ({ ...p, name:e.target.value }))}
                placeholder="Ej: Ejercicio, Lectura..."/>
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={s.lbl}>Icono</label>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {ICONS.map((ic) => (
                  <button key={ic} onClick={() => setNewHabit((p) => ({ ...p, icon:ic }))}
                    style={{ fontSize:20, padding:6, border:`2px solid ${newHabit.icon === ic ? C.primary : "transparent"}`, borderRadius:8, background:newHabit.icon === ic ? C.border : "none", cursor:"pointer" }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={s.lbl}>Frecuencia</label>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                {FREQUENCIES.map((f) => (
                  <button key={f} style={s.pill(newHabit.frequency === f)}
                    onClick={() => setNewHabit((p) => ({ ...p, frequency:f }))}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom:16, padding:"12px 14px", background:C.card, borderRadius:12, border:`1px solid ${C.border}` }}>
              <div style={s.row}>
                <div>
                  <div style={{ fontSize:14, color:C.dark, fontWeight:600 }}>⏰ Recordatorio en app</div>
                  <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>Aviso cuando abras la app</div>
                </div>
                <Toggle on={newHabit.reminder.enabled}
                  onToggle={() => setNewHabit((p) => ({ ...p, reminder:{ ...p.reminder, enabled:!p.reminder.enabled } }))}/>
              </div>
              {newHabit.reminder.enabled && (
                <div style={s.row}>
                  <span style={{ fontSize:13, color:C.muted }}>Hora del aviso</span>
                  <input type="time" style={s.tInp} value={newHabit.reminder.time}
                    onChange={(e) => setNewHabit((p) => ({ ...p, reminder:{ ...p.reminder, time:e.target.value } }))}/>
                </div>
              )}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button style={{ ...s.btnOut, flex:1 }} onClick={() => setShowAdd(false)}>Cancelar</button>
              <button style={{ ...s.btn, flex:2, marginTop:0, opacity:newHabit.name.trim() ? 1 : .5 }}
                onClick={addHabit}>Guardar</button>
            </div>
          </div>
        )}
      </div>

      <div style={s.card}>
        <div style={s.sec}>💡 Sugerencias</div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
          {[["🏃","Ejercicio"],["📚","Lectura"],["🧘","Meditación"],["💧","Hidratación"],
            ["😴","Dormir 8h"],["✍️","Journaling"],["🌿","Naturaleza"],["🎵","Música"],
            ["🧠","Idioma"],["❤️","Conexión"]].map(([ic, nm]) => (
            <button key={nm} onClick={() => {
              if (active.length >= 7 || active.find((h) => h.name === nm)) return;
              setNewHabit({ name:nm, icon:ic, frequency:"Diaria", reminder:{ enabled:false, time:"08:00" } });
              setShowAdd(true);
            }} style={{ padding:"7px 12px", borderRadius:20, border:`1px solid ${C.border}`, background:C.highlight, cursor:"pointer", fontSize:13, fontFamily:"'Josefin Sans',sans-serif", color:C.dark }}>
              {ic} {nm}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PANTALLA: PROGRESO
═══════════════════════════════════════════════════════════════════════════ */
const Progreso = ({ habits, checkins, today }) => {
  const [vista,    setVista]    = useState("semana");
  const [noteText, setNoteText] = useState("");
  const [notes,    setNotes]    = useState(() => lsGet("hd-notes", []));
  const [saved,    setSaved]    = useState(false);

  const pctForDay = (ds) => {
    const date      = parseDateStr(ds);
    const scheduled = habits.filter((h) => h.active && isScheduledOn(h, date));
    if (scheduled.length === 0) return null;
    const done = (checkins[ds] || []).filter((id) => scheduled.find((h) => h.id === id)).length;
    return Math.round((done / scheduled.length) * 100);
  };

  const buildData = (days) =>
    days.map((ds) => ({
      day:     dayShort(ds),
      date:    ds,
      pct:     pctForDay(ds) ?? 0,
      isToday: ds === today,
    }));

  const data = vista === "semana" ? buildData(lastNDays(7))
             : vista === "mes"    ? buildData(daysOfCurrentMonth())
             :                      buildData(daysOfCurrentYear());

  const daysWithData = data.filter((d) => pctForDay(d.date) !== null);
  const perfectDays  = daysWithData.filter((d) => d.pct === 100).length;
  const avgPct       = daysWithData.length > 0
    ? Math.round(daysWithData.reduce((sum, d) => sum + d.pct, 0) / daysWithData.length)
    : 0;

  const saveNote = () => {
    if (!noteText.trim()) return;
    const updated = [{ id:Date.now(), date:today, text:noteText.trim() }, ...notes];
    setNotes(updated); lsSet("hd-notes", updated);
    setNoteText(""); setSaved(true); setTimeout(() => setSaved(false), 2200);
  };

  const VISTAS = [
    { key:"semana", label:"7 días" },
    { key:"mes",    label:"Este mes" },
    { key:"año",    label:"Este año" },
  ];

  return (
    <div>
      <div style={s.card}>
        <div style={{ display:"flex", gap:8, marginBottom:16 }}>
          {VISTAS.map((v) => (
            <button key={v.key} style={{ ...s.pill(vista === v.key), flex:1, textAlign:"center", padding:"8px 4px", fontSize:12 }}
              onClick={() => setVista(v.key)}>{v.label}</button>
          ))}
        </div>

        <div style={s.sec}>
          📊 {vista === "semana" ? "Últimos 7 días" : vista === "mes" ? "Mes actual" : "Año en curso"}
        </div>

        <ResponsiveContainer width="100%" height={vista === "año" ? 140 : 200}>
          <BarChart data={data} margin={{ top:5, right:5, left:-22, bottom:5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border}/>
            {vista !== "año" && (
              <XAxis dataKey="day" tick={{ fontSize:12, fill:C.muted, fontFamily:"'Josefin Sans',sans-serif" }}/>
            )}
            <YAxis domain={[0, 100]} tick={{ fontSize:11, fill:C.muted }} unit="%"/>
            <Tooltip
              formatter={(v) => [`${v}%`, "Completado"]}
              labelFormatter={(_, p) => p?.[0]?.payload?.date || ""}
              contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:10, fontFamily:"'Josefin Sans',sans-serif", fontSize:13 }}/>
            <Bar dataKey="pct" radius={[4, 4, 0, 0]} maxBarSize={vista === "año" ? 6 : 40}>
              {data.map((e, i) => (
                <Cell key={i} fill={e.isToday ? C.primary : C.accent} fillOpacity={e.isToday ? 1 : .75}/>
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div style={{ display:"flex", gap:16, marginTop:12 }}>
          <div style={{ flex:1, textAlign:"center", padding:"10px 0", background:C.highlight, borderRadius:10 }}>
            <div style={{ fontSize:20, fontWeight:700, color:C.dark }}>{perfectDays}</div>
            <div style={{ fontSize:11, color:C.muted, letterSpacing:1, textTransform:"uppercase" }}>Días perfectos</div>
          </div>
          <div style={{ flex:1, textAlign:"center", padding:"10px 0", background:C.highlight, borderRadius:10 }}>
            <div style={{ fontSize:20, fontWeight:700, color:C.dark }}>{avgPct}%</div>
            <div style={{ fontSize:11, color:C.muted, letterSpacing:1, textTransform:"uppercase" }}>Promedio</div>
          </div>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.sec}>📝 Reflexiones de progreso</div>
        <textarea style={s.ta} value={noteText} onChange={(e) => setNoteText(e.target.value)}
          placeholder="Anota una reflexión sobre tu avance..."/>
        {saved && <div style={s.badge}>✓ Guardado</div>}
        <button style={s.btn} onClick={saveNote}>Guardar reflexión</button>
        {notes.length > 0 && (
          <div style={{ marginTop:16 }}>
            {notes.slice(0, 6).map((n) => (
              <div key={n.id} style={{ padding:"11px 0", borderBottom:`1px solid ${C.border}` }}>
                <div style={{ fontSize:11, color:C.muted, marginBottom:4 }}>{n.date}</div>
                <div style={{ fontSize:14, color:C.dark, lineHeight:1.6 }}>{n.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PANTALLA: GRATITUD
═══════════════════════════════════════════════════════════════════════════ */
const Gratitud = ({ reflQ, today }) => {
  const [all,     setAll]     = useState(() => lsGet("hd-gratitude", {}));
  const [items,   setItems]   = useState(() => lsGet("hd-gratitude", {})[today]?.items      || ["", "", ""]);
  const [reflect, setReflect] = useState(() => lsGet("hd-gratitude", {})[today]?.reflection || "");
  const [saved,   setSaved]   = useState(false);

  const save = () => {
    const updated = { ...all, [today]:{ items, reflection:reflect } };
    setAll(updated); lsSet("hd-gratitude", updated);
    setSaved(true); setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div>
      <div style={s.cardDark}>
        <div style={{ ...s.sec, color:"rgba(255,255,255,.5)" }}>🌙 REFLEXIÓN NOCTURNA</div>
        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:21, color:"white", fontStyle:"italic", lineHeight:1.6 }}>{reflQ}</div>
      </div>

      <div style={s.card}>
        <div style={s.sec}>🙏 Tres gracias de hoy</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ marginBottom:12 }}>
            <label style={s.lbl}>{["Primera", "Segunda", "Tercera"][i]} gratitud</label>
            <input style={s.inp} value={items[i]}
              onChange={(e) => { const a = [...items]; a[i] = e.target.value; setItems(a); }}
              placeholder="Estoy agradecido por..."/>
          </div>
        ))}
        <div style={{ marginBottom:8 }}>
          <label style={s.lbl}>Mi reflexión del día</label>
          <textarea style={{ ...s.ta, minHeight:80 }} value={reflect}
            onChange={(e) => setReflect(e.target.value)} placeholder="Escribe tu reflexión..."/>
        </div>
        {saved && <div style={s.badge}>✓ Guardado</div>}
        <button style={s.btnAcc} onClick={save}>Guardar mi gratitud</button>
      </div>

      {Object.entries(all)
        .filter(([d]) => d !== today && all[d]?.items?.some((x) => x))
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 4)
        .map(([d, e]) => (
          <div key={d} style={{ ...s.card, opacity:.85 }}>
            <div style={{ fontSize:11, color:C.muted, marginBottom:8 }}>{d}</div>
            {e.items?.filter((x) => x).map((item, i) => (
              <div key={i} style={{ fontSize:14, color:C.dark, marginBottom:5, display:"flex", gap:8 }}>
                <span>🙏</span><span style={{ lineHeight:1.5 }}>{item}</span>
              </div>
            ))}
            {e.reflection && (
              <div style={{ marginTop:8, paddingTop:8, borderTop:`1px solid ${C.border}`, fontSize:13, color:C.mid, fontStyle:"italic", lineHeight:1.5 }}>
                {e.reflection}
              </div>
            )}
          </div>
        ))}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PANTALLA: INTENCIÓN
═══════════════════════════════════════════════════════════════════════════ */
const Intencion = ({ userName, today }) => {
  const [all,    setAll]    = useState(() => lsGet("hd-intentions", {}));
  const [intent, setIntent] = useState(() => lsGet("hd-intentions", {})[today] || "");
  const [saved,  setSaved]  = useState(false);

  const save = () => {
    const updated = { ...all, [today]:intent };
    setAll(updated); lsSet("hd-intentions", updated);
    setSaved(true); setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div>
      <div style={s.cardAcc}>
        <div style={{ textAlign:"center", padding:"8px 0" }}>
          <div style={{ fontSize:42, marginBottom:6 }}>🌅</div>
          <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:26, color:"white", fontWeight:600 }}>Intención Matutina</div>
          <div style={{ fontSize:12, color:"rgba(255,255,255,.7)", marginTop:4, letterSpacing:2, textTransform:"uppercase" }}>{formatFullDate()}</div>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.sec}>✍️ Mi propósito de hoy</div>
        <div style={{ fontSize:14, color:C.muted, marginBottom:14, lineHeight:1.6 }}>
          {userName ? `${userName}, ¿c` : "¿C"}uál es tu intención más importante hoy?
        </div>
        <textarea style={{ ...s.ta, minHeight:130 }} value={intent}
          onChange={(e) => setIntent(e.target.value)} placeholder="Hoy mi intención es..."/>
        {saved && <div style={s.badge}>✓ Intención establecida</div>}
        <button style={s.btnAcc} onClick={save}>Establecer mi intención</button>
      </div>

      {Object.entries(all)
        .filter(([d]) => d !== today && all[d])
        .sort(([a], [b]) => b.localeCompare(a))
        .slice(0, 5)
        .map(([d, t]) => (
          <div key={d} style={{ ...s.card, opacity:.8 }}>
            <div style={{ fontSize:11, color:C.muted, marginBottom:6 }}>{d}</div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:18, color:C.dark, fontStyle:"italic", lineHeight:1.55 }}>"{t}"</div>
          </div>
        ))}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   APP PRINCIPAL
═══════════════════════════════════════════════════════════════════════════ */
export default function App() {
  const [userName,  setUserName]  = useState(() => lsGet("hd-username", null));
  const [editName,  setEditName]  = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [tab,       setTab]       = useState("inicio");
  const [toast,     setToast]     = useState(null);

  // Hábitos: carga y migra desde la versión anterior si es necesario
  const [habits, setHabits] = useState(() => {
    const current = lsGet("hd-habits", null);
    if (current) return migrateHabits(current);
    // Intentar migrar del prefijo anterior "h-"
    const legacy = lsGet("h-habits", null);
    if (legacy) return migrateHabits(legacy);
    return DEFAULT_HABITS;
  });

  // Check-ins: migrar del prefijo anterior si es necesario
  const [checkins, setCheckins] = useState(() => {
    const current = lsGet("hd-checkins", null);
    if (current) return current;
    return lsGet("h-checkins", {});
  });

  // ── FECHA ACTUAL COMO ESTADO ─────────────────────────────────────────────
  // Usando hora local del dispositivo. Al cambiar de día, React re-renderiza
  // todos los componentes con key={today}, garantizando datos correctos.
  const [today, setToday] = useState(() => localDateStr());
  const dayCheckRef = useRef(null);

  useEffect(() => {
    const check = () => {
      const newDay = localDateStr();
      setToday((prev) => prev !== newDay ? newDay : prev);
    };
    dayCheckRef.current = setInterval(check, 30000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
    return () => {
      clearInterval(dayCheckRef.current);
      window.removeEventListener("focus", check);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── PERSISTENCIA ─────────────────────────────────────────────────────────
  useEffect(() => lsSet("hd-habits",   habits),   [habits]);
  useEffect(() => lsSet("hd-checkins", checkins),  [checkins]);
  useEffect(() => { if (userName) lsSet("hd-username", userName); }, [userName]);

  // ── RECORDATORIOS EN-APP ─────────────────────────────────────────────────
  const [pending,   setPending]   = useState([]);
  const [dismissed, setDismissed] = useState(false);
  const reminderRef = useRef(null);

  useEffect(() => {
    const check = () => {
      const now     = new Date();
      const nowMins = now.getHours() * 60 + now.getMinutes();
      const todayDone = checkins[localDateStr()] || [];
      const found = habits.filter((h) => {
        if (!h.active || !h.reminder?.enabled) return false;
        if (!isScheduledOn(h)) return false;
        if (todayDone.includes(h.id)) return false;
        const [hh, mm] = (h.reminder.time || "00:00").split(":").map(Number);
        const remMins  = hh * 60 + mm;
        return nowMins >= remMins && nowMins <= remMins + 240;
      });
      setPending(found);
      if (found.length > 0) setDismissed(false);
    };
    check();
    reminderRef.current = setInterval(check, 60000);
    return () => clearInterval(reminderRef.current);
  }, [habits, checkins]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── ACCIONES ─────────────────────────────────────────────────────────────
  const toggleCheckin = (id) => setCheckins((p) => {
    const day     = p[today] || [];
    const updated = day.includes(id) ? day.filter((x) => x !== id) : [...day, id];
    return { ...p, [today]:updated };
  });

  const handleSaveName    = (name) => setUserName(name);
  const handleConfirmName = () => { if (nameInput.trim()) setUserName(nameInput.trim()); setEditName(false); };

  // ── DATOS DERIVADOS ───────────────────────────────────────────────────────
  const quote      = STOIC_QUOTES[dayOfYear() % STOIC_QUOTES.length];
  const reflQ      = REFLECTION_QUESTIONS[dayOfYear() % REFLECTION_QUESTIONS.length];
  const streakDays = Object.keys(checkins).filter((d) => (checkins[d] || []).length > 0).length;
  const showBanner = pending.length > 0 && !dismissed;

  if (!userName) return <NameSetup onSave={handleSaveName}/>;

  const TABS = [
    { key:"inicio",    emoji:"☀️", label:"Inicio" },
    { key:"habitos",   emoji:"✅", label:"Hábitos" },
    { key:"progreso",  emoji:"📊", label:"Progreso" },
    { key:"gratitud",  emoji:"🙏", label:"Gratitud" },
    { key:"intencion", emoji:"🌅", label:"Intención" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Josefin+Sans:wght@300;400;600&display=swap');
        *,*::before,*::after { box-sizing:border-box; margin:0; padding:0; }
        html,body,#root { height:100%; }
        body { background:#DDD0BC; overscroll-behavior:none; }
        ::-webkit-scrollbar { width:0; }
        input,textarea { font-size:16px !important; }
        button:active { transform:scale(.97); }
        input[type="time"] { color-scheme:light; }
      `}</style>

      {toast && <Toast msg={toast} onClose={() => setToast(null)}/>}

      {showBanner && (
        <ReminderBanner
          habits={pending}
          onDismiss={() => setDismissed(true)}
          onCheckIn={() => { setTab("inicio"); setDismissed(true); }}
        />
      )}

      {editName && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div style={{ background:C.card, borderRadius:20, padding:24, width:"100%", maxWidth:340 }}>
            <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:22, color:C.dark, marginBottom:16 }}>¿Cómo quieres que te llame?</div>
            <input style={{ ...s.inp, marginBottom:16 }} value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleConfirmName()} autoFocus placeholder="Tu nombre o apodo..."/>
            <div style={{ display:"flex", gap:8 }}>
              <button style={{ ...s.btnOut, flex:1 }} onClick={() => setEditName(false)}>Cancelar</button>
              <button style={{ ...s.btn, flex:2, marginTop:0 }} onClick={handleConfirmName}>Guardar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ ...s.wrap, paddingTop:showBanner ? "120px" : "0" }}>
        <div style={s.header}>
          <div style={s.htop}>
            <div>
              <div style={s.greeting}>{getGreeting()}, {userName} 👋
                <button onClick={() => { setNameInput(userName); setEditName(true); }}
                  style={{ background:"none", border:"none", color:"rgba(255,255,255,.5)", cursor:"pointer", fontSize:11, marginLeft:6, fontFamily:"'Josefin Sans',sans-serif" }}>
                  ✏️ editar
                </button>
              </div>
              <h1 style={s.appName}>Hábito Diario</h1>
            </div>
            <div style={s.streak}>🔥 {streakDays}d</div>
          </div>
        </div>

        <div style={s.content}>
          {tab === "inicio"    && <Inicio    key={today} habits={habits} checkins={checkins} toggleCheckin={toggleCheckin} quote={quote} userName={userName} today={today}/>}
          {tab === "habitos"   && <Habitos   habits={habits} setHabits={setHabits}/>}
          {tab === "progreso"  && <Progreso  key={today} habits={habits} checkins={checkins} today={today}/>}
          {tab === "gratitud"  && <Gratitud  key={today} reflQ={reflQ} today={today}/>}
          {tab === "intencion" && <Intencion key={today} userName={userName} today={today}/>}
        </div>

        <div style={s.tabBar}>
          {TABS.map(({ key, emoji, label }) => (
            <div key={key} style={s.tabItem(tab === key)} onClick={() => setTab(key)}>
              <span style={{ fontSize:20, filter:tab === key ? "none" : "grayscale(80%)" }}>{emoji}</span>
              <span style={{ fontSize:10, letterSpacing:.5, textTransform:"uppercase", fontWeight:600 }}>{label}</span>
              {tab === key && <div style={s.tabDot}/>}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
