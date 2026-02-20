import { useState, useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────
   FONT INJECTION
───────────────────────────────────────────────────────────── */
const injectFont = () => {
  if (document.getElementById("rcs-font")) return;
  const l = document.createElement("link");
  l.id = "rcs-font";
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap";
  document.head.appendChild(l);
};

/* ─────────────────────────────────────────────────────────────
   GLOBAL CSS
───────────────────────────────────────────────────────────── */
const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { height: 100%; }
  body {
    font-family: 'Plus Jakarta Sans', sans-serif;
    background: #f5f2ed;
    color: #2c2a27;
    -webkit-font-smoothing: antialiased;
  }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: #ede9e3; }
  ::-webkit-scrollbar-thumb { background: #d5cfc6; border-radius: 10px; }
  button { font-family: 'Plus Jakarta Sans', sans-serif; cursor: pointer; }

  @keyframes up {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes breathe {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: .55; transform: scale(.88); }
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(-6px); }
    to   { opacity: 1; transform: translateX(0); }
  }
`;

/* ─────────────────────────────────────────────────────────────
   TOKENS  — warm, airy, pleasant
───────────────────────────────────────────────────────────── */
const C = {
  bg:      "#f5f2ed",
  surface: "#fdfcfa",
  card:    "#ffffff",
  nav:     "#ffffff",
  navBd:   "#ede9e3",
  ink:     "#2c2a27",
  ink2:    "#5c5852",
  ink3:    "#9c968e",
  ink4:    "#bdb7ae",
  bd:      "#e8e3dc",
  bd2:     "#d8d2c8",
  clay:    "#c4714a",
  clayBg:  "#fdf0ea",
  clayBd:  "#f0d0be",
  clayMid: "#e8a882",
  sage:    "#4a8c6e",
  sageBg:  "#edf6f1",
  sageBd:  "#b8deca",
  sky:     "#3d7ab5",
  skyBg:   "#eaf2fb",
  skyBd:   "#b3d1ed",
  rose:    "#b85050",
  roseBg:  "#fdf0f0",
  roseBd:  "#edbbbb",
  wheat:   "#9a7c2e",
  wheatBg: "#fdf7e8",
  wheatBd: "#e8d89a",
  mono:    "'DM Mono', monospace",
  shadow:  "0 1px 3px rgba(44,42,39,.06), 0 4px 16px rgba(44,42,39,.06)",
  shadowSm:"0 1px 2px rgba(44,42,39,.05), 0 2px 8px rgba(44,42,39,.04)",
  shadowLg:"0 2px 8px rgba(44,42,39,.06), 0 8px 32px rgba(44,42,39,.08)",
};

/* ─────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────── */
const JOBS = [
  { id:1234, name:"Smith Residence",    addr:"456 Oak Ave, Fort Atkinson",  service:"Residential", rev:950,  approved:"Jun 10", constraint:"deadline", note:"Graduation party — must finish by Jun 15", loc:"Fort Atkinson" },
  { id:3789, name:"ABC Corp Parking",   addr:"100 Commerce Dr, Janesville", service:"Commercial",  rev:8500, approved:"Jun 5",  constraint:"deadline", note:"Hard deadline Jun 8",                        loc:"Janesville"   },
  { id:9012, name:"Davis Residence",    addr:"321 Pine St, Fort Atkinson",  service:"Residential", rev:1100, approved:"Jun 9",  constraint:"flexible", note:"Anytime works fine",                         loc:"Fort Atkinson"},
  { id:5678, name:"Jones Residence",    addr:"789 Elm Dr, Fort Atkinson",   service:"Residential", rev:850,  approved:"Jun 11", constraint:"preferred",note:"Vacation window Jun 6–10",                   loc:"Fort Atkinson"},
  { id:2456, name:"Wilson Residence",   addr:"654 Maple Ave, Janesville",   service:"Residential", rev:850,  approved:"Jun 12", constraint:"flexible", note:"Anytime works fine",                         loc:"Janesville"   },
  { id:5555, name:"Small Plaza",        addr:"200 Main St, Janesville",     service:"Commercial",  rev:1200, approved:"Jun 6",  constraint:"flexible", note:"Anytime works fine",                         loc:"Janesville"   },
  { id:6666, name:"Medical Office",     addr:"300 Health Blvd, Janesville", service:"Commercial",  rev:800,  approved:"Jun 7",  constraint:"preferred",note:"Weekends strongly preferred",                 loc:"Janesville"   },
  { id:4012, name:"Brown Residence",    addr:"987 Cedar Ln, Milton",        service:"Residential", rev:780,  approved:"Jun 13", constraint:"flexible", note:"Anytime works fine",                         loc:"Milton"       },
];

const SCHEDULE = {
  "Thu Jun 6": {
    mode:"Residential · 3-Truck Chase", area:"Fort Atkinson", rev:7200, target:[6000,8000],
    drive:"35 min", work:"6.5 hrs",
    jobs:[
      {n:"Smith Residence",  a:"456 Oak Ave",   w:"8:00–10:00am",  r:950,  s:"confirmed"},
      {n:"Jones Residence",  a:"789 Elm Dr",    w:"8:30–10:30am",  r:850,  s:"pending"},
      {n:"Davis Residence",  a:"321 Pine St",   w:"9:00–11:00am",  r:1100, s:"confirmed"},
      {n:"Brown Residence",  a:"987 Cedar Ln",  w:"9:30–11:30am",  r:780,  s:"declined"},
      {n:"Taylor Residence", a:"112 Birch Rd",  w:"10:00–12:00pm", r:920,  s:"confirmed"},
      {n:"Miller Residence", a:"445 Walnut Ave",w:"11:00–1:00pm",  r:870,  s:"confirmed"},
      {n:"Clark Residence",  a:"678 Spruce Ct", w:"12:00–2:00pm",  r:980,  s:"confirmed"},
      {n:"Lewis Residence",  a:"230 Ash Blvd",  w:"1:00–3:00pm",   r:750,  s:"confirmed"},
    ]
  },
  "Fri Jun 7": {
    mode:"Commercial · All Trucks Together", area:"Janesville", rev:10500, target:[9000,11000],
    drive:"15 min", work:"7 hrs",
    jobs:[
      {n:"ABC Corp Lot",   a:"100 Commerce Dr",w:"8:00am start", r:8500, s:"confirmed"},
      {n:"Small Plaza",    a:"200 Main St",    w:"After ABC",    r:1200, s:"confirmed"},
      {n:"Medical Office", a:"300 Health Blvd",w:"After Plaza",  r:800,  s:"confirmed"},
    ]
  },
  "Mon Jun 10": {
    mode:"Residential · 3-Truck Chase", area:"Fort Atkinson", rev:7800, target:[6000,8000],
    drive:"42 min", work:"7 hrs",
    jobs:[
      {n:"Anderson Residence",a:"555 Elm St",  w:"8:00–10:00am",  r:890, s:"confirmed"},
      {n:"Thomas Residence",  a:"667 Oak Ave", w:"8:30–10:30am",  r:1050,s:"confirmed"},
      {n:"Jackson Residence", a:"778 Pine Rd", w:"9:00–11:00am",  r:820, s:"confirmed"},
      {n:"White Residence",   a:"889 Cedar Ln",w:"9:30–11:30am",  r:960, s:"pending"},
      {n:"Harris Residence",  a:"112 Maple Dr",w:"10:00–12:00pm", r:840, s:"confirmed"},
    ]
  },
  "Tue Jun 11": {
    mode:"Mixed 2+1 · Infrared + Sealcoat", area:"Milton / Fort Atkinson", rev:6800, target:[6000,8000],
    drive:"50 min", work:"6 hrs",
    jobs:[
      {n:"Wilson Residence (sealcoat)",a:"100 Main St, Milton",      w:"8:00–10:00am",  r:870, s:"confirmed"},
      {n:"Moore Residence (sealcoat)", a:"234 Oak Ln, Milton",        w:"9:00–11:00am",  r:910, s:"pending"},
      {n:"Garcia Property (infrared)", a:"456 River Rd, Ft Atkinson", w:"8:00–10:00am",  r:1200,s:"confirmed"},
      {n:"Lee Driveway (infrared)",    a:"789 Hill St, Ft Atkinson",  w:"10:00–12:00pm", r:950, s:"confirmed"},
    ]
  }
};

const WEATHER = [
  { day:"Thu", date:"Jun 6",  rain:10, temp:72, ok:true  },
  { day:"Fri", date:"Jun 7",  rain:15, temp:68, ok:true  },
  { day:"Sat", date:"Jun 8",  rain:60, temp:58, ok:false },
  { day:"Sun", date:"Jun 9",  rain:45, temp:61, ok:false },
  { day:"Mon", date:"Jun 10", rain:5,  temp:75, ok:true  },
  { day:"Tue", date:"Jun 11", rain:20, temp:71, ok:true  },
  { day:"Wed", date:"Jun 12", rain:38, temp:65, ok:false },
];

const TRUCKS = [
  { id:"t1", label:"Cleaning Crew",   color:C.clay, speed:"28 mph", eta:"8 min",  job:"456 Oak Ave", status:"en-route" },
  { id:"t2", label:"Crack Fill Crew", color:C.sky,  speed:"22 mph", eta:"22 min", job:"456 Oak Ave", status:"en-route" },
  { id:"t3", label:"Sealcoat Crew",   color:C.sage, speed:"0 mph",  eta:"On Site",job:"321 Pine St", status:"on-site"  },
];

const CALLS = [
  { time:"9:42am",  dur:"3:24", caller:"Sarah Mitchell", phone:"(608) 555-0183", outcome:"lead",     summary:"Residential driveway ~2,400 sq ft, flexible scheduling", ref:"OP-4421" },
  { time:"10:15am", dur:"0:48", caller:"Unknown Caller",  phone:"(608) 555-0291", outcome:"transfer", summary:"Large commercial lot — complex pricing, transferred to Bob", ref:null },
  { time:"11:03am", dur:"2:11", caller:"Dave Kowalski",   phone:"(608) 555-0044", outcome:"lead",     summary:"Crack fill only, ~800 sq ft, needs done before July 4th", ref:"OP-4422" },
  { time:"12:34pm", dur:"4:02", caller:"Priya Nair",      phone:"(608) 555-0167", outcome:"lead",     summary:"Commercial lot 15K sq ft, weekends preferred, asked about line striping", ref:"OP-4423" },
];

const MESSAGES = [
  { time:"Wed 5pm", trigger:"Day Before Reminder",    to:"8 customers · SMS + Email", status:"sent"      },
  { time:"7:00am",  trigger:"Morning of — GPS Link",  to:"8 customers · SMS",         status:"sent"      },
  { time:"7:48am",  trigger:"30 Min Warning",         to:"Smith Residence",           status:"sent"      },
  { time:"8:15am",  trigger:"Crew On Site",           to:"Smith Residence",           status:"sent"      },
  { time:"9:40am",  trigger:"Job Complete + Invoice", to:"Smith Residence",           status:"sent"      },
  { time:"Pending", trigger:"Review Request (3-day)", to:"8 customers · SMS",         status:"scheduled" },
];

const TRIGGERS = [
  { icon:"📅", name:"Date Confirmation",   desc:"Sent when a schedule date is proposed" },
  { icon:"🌅", name:"Day Before Reminder", desc:"5:00pm the evening before the job" },
  { icon:"🌤️", name:"Morning of Update",   desc:"7:00am with live GPS tracking link" },
  { icon:"📍", name:"30 Min Warning",      desc:"Triggered automatically by GPS proximity" },
  { icon:"🏠", name:"Crew On Site",        desc:"When the truck arrives at the address" },
  { icon:"✅", name:"Job Complete",         desc:"Crew marks done — invoice auto-sent" },
  { icon:"⭐", name:"Review Request",      desc:"3 days post-completion · Google Reviews" },
];

/* ─────────────────────────────────────────────────────────────
   SHARED PRIMITIVES
───────────────────────────────────────────────────────────── */
const Pill = ({ type }) => {
  const map = {
    deadline:  { bg:C.roseBg,  bd:C.roseBd,  color:C.rose,  label:"Deadline"    },
    preferred: { bg:C.wheatBg, bd:C.wheatBd, color:C.wheat, label:"Preferred"   },
    flexible:  { bg:C.sageBg,  bd:C.sageBd,  color:C.sage,  label:"Flexible"    },
    confirmed: { bg:C.sageBg,  bd:C.sageBd,  color:C.sage,  label:"Confirmed"   },
    pending:   { bg:C.wheatBg, bd:C.wheatBd, color:C.wheat, label:"Pending"     },
    declined:  { bg:C.roseBg,  bd:C.roseBd,  color:C.rose,  label:"Declined"    },
    sent:      { bg:C.sageBg,  bd:C.sageBd,  color:C.sage,  label:"Sent"        },
    scheduled: { bg:C.skyBg,   bd:C.skyBd,   color:C.sky,   label:"Scheduled"   },
    lead:      { bg:C.sageBg,  bd:C.sageBd,  color:C.sage,  label:"Lead"        },
    transfer:  { bg:C.skyBg,   bd:C.skyBd,   color:C.sky,   label:"Transferred" },
    active:    { bg:C.sageBg,  bd:C.sageBd,  color:C.sage,  label:"Active"      },
  };
  const s = map[type] || map.flexible;
  return (
    <span style={{
      display:"inline-flex", alignItems:"center",
      background:s.bg, border:`1px solid ${s.bd}`, color:s.color,
      fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:20,
      whiteSpace:"nowrap",
    }}>{s.label}</span>
  );
};

const KPI = ({ label, value, sub, color, delay=0 }) => (
  <div style={{
    background:C.card, borderRadius:16, padding:"20px 22px",
    boxShadow:C.shadowSm, flex:1, minWidth:130,
    border:`1px solid ${C.bd}`,
    animation:`up .45s ease ${delay}ms both`,
  }}>
    <div style={{fontSize:10,fontWeight:600,color:C.ink3,letterSpacing:".09em",textTransform:"uppercase",marginBottom:10}}>{label}</div>
    <div style={{fontSize:32,fontWeight:800,color:color||C.clay,lineHeight:1,fontFamily:C.mono}}>{value}</div>
    {sub && <div style={{fontSize:12,color:C.ink3,marginTop:6,fontWeight:500}}>{sub}</div>}
  </div>
);

const Heading = ({ title, count, right }) => (
  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:16}}>
    <span style={{fontSize:15,fontWeight:700,color:C.ink}}>{title}</span>
    {count !== undefined && (
      <span style={{background:C.clayBg,color:C.clayMid,fontSize:11,fontWeight:700,padding:"2px 9px",borderRadius:20,fontFamily:C.mono}}>{count}</span>
    )}
    {right && <div style={{marginLeft:"auto"}}>{right}</div>}
  </div>
);

const Btn = ({ children, onClick, variant="primary", sm }) => {
  const v = {
    primary: {bg:C.clay,    color:"#fff",  bd:C.clay   },
    ghost:   {bg:"transparent",color:C.ink2,bd:C.bd2   },
    soft:    {bg:C.clayBg,  color:C.clay,  bd:C.clayBd },
  }[variant];
  return (
    <button onClick={onClick} style={{
      background:v.bg, color:v.color, border:`1px solid ${v.bd}`,
      padding:sm?"5px 13px":"9px 20px",
      borderRadius:10, fontSize:sm?12:13, fontWeight:700,
      transition:"opacity .15s",
      display:"inline-flex", alignItems:"center", gap:6,
    }}
    onMouseEnter={e=>e.currentTarget.style.opacity=".8"}
    onMouseLeave={e=>e.currentTarget.style.opacity="1"}
    >{children}</button>
  );
};

/* ─────────────────────────────────────────────────────────────
   VIEW: JOB QUEUE
───────────────────────────────────────────────────────────── */
function QueueView() {
  const [sel, setSel] = useState(new Set());
  const [expanded, setExpanded] = useState(null);

  const toggle = (id) => {
    setSel(prev => { const n = new Set(prev); n.has(id)?n.delete(id):n.add(id); return n; });
  };
  const selRev = JOBS.filter(j=>sel.has(j.id)).reduce((a,j)=>a+j.rev,0);

  return (
    <div style={{animation:"up .3s ease both"}}>
      <div style={{display:"flex",gap:14,marginBottom:28,flexWrap:"wrap"}}>
        <KPI label="In Queue"   value={JOBS.length}                                          color={C.clay}  delay={0}   sub="Ready to schedule" />
        <KPI label="Total Value" value={`$${JOBS.reduce((a,j)=>a+j.rev,0).toLocaleString()}`} color={C.sage} delay={60}  sub="Awaiting routing" />
        <KPI label="Deadlines"  value={JOBS.filter(j=>j.constraint==="deadline").length}     color={C.rose}  delay={120} sub="Need priority" />
        <KPI label="Flexible"   value={JOBS.filter(j=>j.constraint==="flexible").length}     color={C.ink3}  delay={180} sub="Any date works" />
      </div>

      <Heading title="Job Queue" count={JOBS.length}
        right={<span style={{color:C.ink3,fontSize:12}}>Deadlines first · then approval date</span>}
      />

      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {JOBS.map((job,i) => {
          const isSel = sel.has(job.id);
          const isExp = expanded===job.id;
          return (
            <div key={job.id}
              onClick={()=>setExpanded(isExp?null:job.id)}
              style={{
                background: isSel ? C.clayBg : C.card,
                border:`1px solid ${isSel ? C.clayBd : C.bd}`,
                borderRadius:14, padding:"15px 18px",
                boxShadow: isSel?"none":C.shadowSm,
                transition:"all .2s", cursor:"pointer",
                animation:`up .4s ease ${i*35}ms both`,
              }}
            >
              <div style={{display:"flex",alignItems:"center",gap:14,flexWrap:"wrap"}}>
                <div
                  onClick={e=>{e.stopPropagation();toggle(job.id);}}
                  style={{
                    width:20,height:20,borderRadius:6,flexShrink:0,
                    border:`2px solid ${isSel?C.clay:C.bd2}`,
                    background:isSel?C.clay:"transparent",
                    display:"flex",alignItems:"center",justifyContent:"center",
                    transition:"all .15s",
                  }}
                >
                  {isSel && <span style={{color:"#fff",fontSize:11,fontWeight:900}}>✓</span>}
                </div>

                <span style={{fontFamily:C.mono,color:C.ink4,fontSize:11,minWidth:40}}>#{job.id}</span>

                <div style={{flex:1,minWidth:160}}>
                  <div style={{fontWeight:700,fontSize:14,color:C.ink}}>{job.name}</div>
                  <div style={{color:C.ink3,fontSize:12,marginTop:2}}>{job.addr}</div>
                </div>

                <span style={{color:C.ink3,fontSize:12,minWidth:90}}>{job.service}</span>
                <span style={{fontFamily:C.mono,color:C.sage,fontWeight:700,fontSize:14}}>${job.rev.toLocaleString()}</span>
                <span style={{color:C.ink4,fontSize:11}}>Apr. {job.approved}</span>
                <Pill type={job.constraint} />
                <span style={{color:C.ink3,fontSize:14,transition:"transform .2s",display:"inline-block",transform:isExp?"rotate(90deg)":"rotate(0deg)"}}>›</span>
              </div>

              {isExp && (
                <div style={{
                  marginTop:12,paddingTop:12,borderTop:`1px solid ${C.bd}`,
                  display:"flex",gap:24,flexWrap:"wrap",alignItems:"center",
                  animation:"slideIn .2s ease both",
                }}>
                  <div>
                    <div style={{fontSize:10,color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".08em",marginBottom:3}}>Location</div>
                    <div style={{fontSize:13,color:C.ink2,fontWeight:500}}>📍 {job.loc}</div>
                  </div>
                  <div>
                    <div style={{fontSize:10,color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".08em",marginBottom:3}}>Note</div>
                    <div style={{fontSize:13,color:C.ink2,fontWeight:500}}>{job.note}</div>
                  </div>
                  <div style={{marginLeft:"auto"}}>
                    <Btn sm variant="soft">Add to Schedule</Btn>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {sel.size > 0 && (
        <div style={{
          marginTop:16,padding:"14px 20px",
          background:C.card,border:`1px solid ${C.clayBd}`,
          borderRadius:14,boxShadow:C.shadow,
          display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12,
          animation:"up .2s ease both",
        }}>
          <div>
            <span style={{fontWeight:700,fontSize:14,color:C.ink}}>{sel.size} job{sel.size>1?"s":""} selected</span>
            <span style={{color:C.ink3,fontSize:13,marginLeft:10}}>${selRev.toLocaleString()} combined value</span>
          </div>
          <div style={{display:"flex",gap:8}}>
            <Btn sm variant="ghost" onClick={()=>setSel(new Set())}>Clear</Btn>
            <Btn sm onClick={()=>alert("Routing engine running — optimized schedule generating…")}>Auto-Schedule →</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   VIEW: SCHEDULE
───────────────────────────────────────────────────────────── */
function ScheduleView() {
  const days = Object.keys(SCHEDULE);
  const [active, setActive] = useState(days[0]);
  const day = SCHEDULE[active];
  const confirmed = day.jobs.filter(j=>j.s==="confirmed").length;
  const pct = Math.round(confirmed/day.jobs.length*100);
  const inTarget = day.rev>=day.target[0] && day.rev<=day.target[1];
  const pctColor = pct>=80?C.sage:pct>=50?C.wheat:C.rose;

  return (
    <div style={{animation:"up .3s ease both"}}>
      {/* Weather strip */}
      <div style={{display:"flex",gap:8,marginBottom:24,overflowX:"auto",paddingBottom:2}}>
        {WEATHER.map((w,i) => {
          const schedulable = days.some(d=>d.startsWith(w.day));
          const isActive = active.startsWith(w.day);
          return (
            <div key={w.day}
              onClick={()=>{if(schedulable) setActive(days.find(d=>d.startsWith(w.day)));}}
              style={{
                flex:"1 0 78px",
                background: isActive ? C.clay : (w.ok ? C.card : C.bg),
                border:`1px solid ${isActive ? C.clay : C.bd}`,
                borderRadius:14, padding:"12px 8px", textAlign:"center",
                cursor:schedulable?"pointer":"default",
                boxShadow: isActive ? `0 4px 16px ${C.clay}30` : w.ok ? C.shadowSm : "none",
                opacity: !schedulable && !w.ok ? .4 : 1,
                transition:"all .2s",
                animation:`up .4s ease ${i*30}ms both`,
              }}
            >
              <div style={{fontSize:10,fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:isActive?"rgba(255,255,255,.7)":C.ink3}}>{w.day}</div>
              <div style={{fontSize:12,fontWeight:700,marginTop:2,color:isActive?"#fff":C.ink}}>{w.date}</div>
              <div style={{fontSize:22,margin:"8px 0"}}>{w.ok?(w.rain<15?"☀️":"⛅"):w.rain>50?"🌧️":"⛅"}</div>
              <div style={{fontFamily:C.mono,fontSize:11,fontWeight:700,color:isActive?"rgba(255,255,255,.9)":(w.rain>30?C.rose:w.rain>20?C.wheat:C.sage)}}>{w.rain}%</div>
              <div style={{fontSize:11,marginTop:2,color:isActive?"rgba(255,255,255,.6)":C.ink4}}>{w.temp}°</div>
              {!w.ok && !isActive && <div style={{marginTop:6,fontSize:9,fontWeight:700,color:C.rose,letterSpacing:".06em"}}>SKIP</div>}
            </div>
          );
        })}
      </div>

      {/* Day tabs */}
      <div style={{display:"flex",gap:6,marginBottom:20,flexWrap:"wrap"}}>
        {days.map(d => (
          <button key={d} onClick={()=>setActive(d)} style={{
            background:active===d?C.clay:C.card,
            color:active===d?"#fff":C.ink2,
            border:`1px solid ${active===d?C.clay:C.bd}`,
            borderRadius:10,padding:"7px 16px",fontSize:13,fontWeight:700,
            transition:"all .15s",
            boxShadow:active===d?`0 3px 10px ${C.clay}40`:C.shadowSm,
          }}>{d}</button>
        ))}
      </div>

      {/* Day summary */}
      <div style={{background:C.card,border:`1px solid ${C.bd}`,borderRadius:18,padding:"22px 24px",marginBottom:16,boxShadow:C.shadow}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:16}}>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:C.clay,marginBottom:4}}>{day.mode}</div>
            <div style={{color:C.ink3,fontSize:13}}>📍 {day.area} · ⏱ {day.drive} drive · 🔨 {day.work}</div>
          </div>
          <div style={{display:"flex",gap:28,alignItems:"flex-end"}}>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:C.mono,fontSize:30,fontWeight:700,color:inTarget?C.sage:C.wheat,lineHeight:1}}>${day.rev.toLocaleString()}</div>
              <div style={{color:C.ink3,fontSize:11,marginTop:3}}>Target ${day.target[0].toLocaleString()}–${day.target[1].toLocaleString()}</div>
            </div>
            <div style={{textAlign:"center"}}>
              <div style={{fontFamily:C.mono,fontSize:30,fontWeight:700,color:pctColor,lineHeight:1}}>{pct}%</div>
              <div style={{color:C.ink3,fontSize:11,marginTop:3}}>Confirmed</div>
            </div>
          </div>
        </div>
        <div style={{marginTop:20,height:6,background:C.bg,borderRadius:99,overflow:"hidden"}}>
          <div style={{height:"100%",borderRadius:99,transition:"width .6s ease",width:`${pct}%`,background:pctColor}} />
        </div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:8,alignItems:"center"}}>
          <span style={{color:C.ink3,fontSize:12}}>
            {confirmed} confirmed · {day.jobs.filter(j=>j.s==="declined").length} declined · {day.jobs.filter(j=>j.s==="pending").length} pending
          </span>
          {day.jobs.some(j=>j.s!=="confirmed") && (
            <Btn sm variant="soft" onClick={()=>alert("Searching nearby queue for backfill candidates…\n\n→ Johnson Residence · 0.4mi · $880\n→ Park Residence · 0.7mi · $920")}>
              Find Backfills
            </Btn>
          )}
        </div>
      </div>

      {/* Job rows */}
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {day.jobs.map((j,i) => (
          <div key={i} style={{
            background:j.s==="declined"?C.roseBg:C.card,
            border:`1px solid ${j.s==="confirmed"?C.sageBd:j.s==="declined"?C.roseBd:C.bd}`,
            borderRadius:12,padding:"14px 18px",
            display:"flex",alignItems:"center",gap:14,flexWrap:"wrap",
            opacity:j.s==="declined"?.55:1,
            boxShadow:j.s==="declined"?"none":C.shadowSm,
            animation:`up .4s ease ${i*45}ms both`,
          }}>
            <div style={{width:26,height:26,borderRadius:8,background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:C.mono,fontSize:11,color:C.ink4,fontWeight:700,flexShrink:0}}>{i+1}</div>
            <div style={{flex:1,minWidth:150}}>
              <div style={{fontWeight:600,fontSize:14,color:C.ink}}>{j.n}</div>
              <div style={{color:C.ink3,fontSize:12,marginTop:1}}>{j.a}</div>
            </div>
            <span style={{color:C.ink3,fontSize:12,minWidth:110}}>🕐 {j.w}</span>
            <span style={{fontFamily:C.mono,color:C.sage,fontWeight:700,fontSize:13}}>${j.r.toLocaleString()}</span>
            <Pill type={j.s} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   VIEW: GPS TRACKING
───────────────────────────────────────────────────────────── */
function GPSView() {
  const t1=useRef(null), t2=useRef(null), t3=useRef(null);
  const [sec,setSec]=useState(0);
  const raf=useRef(null);

  useEffect(()=>{
    let start=null;
    const animate=(ts)=>{
      if(!start) start=ts;
      const t=(ts-start)/1000;
      setSec(Math.floor(t));
      const p=[
        {x:150+Math.sin(t*.32)*65+Math.cos(t*.21)*25, y:108+Math.cos(t*.27)*44+Math.sin(t*.17)*18},
        {x:295+Math.sin(t*.26+2.0)*72+Math.cos(t*.18)*20, y:182+Math.cos(t*.21+2.0)*40+Math.sin(t*.24)*16},
        {x:415+Math.sin(t*.30+4.2)*50+Math.cos(t*.22)*18, y:142+Math.cos(t*.25+4.2)*36+Math.sin(t*.19)*20},
      ];
      [t1,t2,t3].forEach((ref,i)=>ref.current?.setAttribute("transform",`translate(${p[i].x},${p[i].y})`));
      raf.current=requestAnimationFrame(animate);
    };
    raf.current=requestAnimationFrame(animate);
    return ()=>cancelAnimationFrame(raf.current);
  },[]);

  return (
    <div style={{animation:"up .3s ease both"}}>
      <div style={{display:"flex",gap:14,marginBottom:24,flexWrap:"wrap"}}>
        {TRUCKS.map((t,i)=>(
          <div key={t.id} style={{
            flex:1,minWidth:180,background:C.card,border:`1px solid ${C.bd}`,
            borderRadius:16,padding:"18px 20px",boxShadow:C.shadowSm,
            animation:`up .4s ease ${i*70}ms both`,
          }}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:t.color,animation:t.status==="on-site"?"none":"breathe 2s infinite"}} />
              <span style={{fontSize:12,fontWeight:700,color:t.color}}>{t.label}</span>
            </div>
            <div style={{fontFamily:C.mono,fontSize:26,fontWeight:700,color:C.ink,lineHeight:1}}>
              {t.status==="on-site"?"On Site":`ETA ${t.eta}`}
            </div>
            <div style={{color:C.ink3,fontSize:12,marginTop:6}}>
              {t.status==="on-site"?"🔨 Working at ":"→ En route to "}{t.job}
            </div>
            <div style={{color:C.ink4,fontSize:11,marginTop:3}}>🚛 {t.speed}</div>
          </div>
        ))}
      </div>

      {/* Map — warm sky blue daylight palette */}
      <div style={{background:"#e8f0f8",border:`1px solid ${C.bd}`,borderRadius:20,overflow:"hidden",position:"relative",height:360,boxShadow:C.shadowLg,animation:"up .5s ease 180ms both"}}>
        <svg width="100%" height="360" viewBox="0 0 600 360" style={{display:"block"}}>
          <defs>
            <radialGradient id="sky" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#eef5ff"/>
              <stop offset="100%" stopColor="#d8e8f5"/>
            </radialGradient>
          </defs>
          <rect width="600" height="360" fill="url(#sky)"/>
          {[60,120,180,240,300].map(y=><line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#ccd8e8" strokeWidth=".7"/>)}
          {[100,200,300,400,500].map(x=><line key={x} x1={x} y1="0" x2={x} y2="360" stroke="#ccd8e8" strokeWidth=".7"/>)}
          {/* Green patches */}
          <rect x="28"  y="28"  width="85" height="62" rx="10" fill="#c8e0cc" opacity=".65"/>
          <rect x="330" y="38"  width="105" height="72" rx="10" fill="#c8e0cc" opacity=".65"/>
          <rect x="458" y="218" width="95"  height="82" rx="10" fill="#c8e0cc" opacity=".55"/>
          <rect x="48"  y="238" width="85"  height="65" rx="10" fill="#c8e0cc" opacity=".55"/>
          {/* Roads */}
          <line x1="0" y1="185" x2="600" y2="185" stroke="#c2d0e0" strokeWidth="10"/>
          <line x1="300" y1="0" x2="300" y2="360" stroke="#c2d0e0" strokeWidth="7"/>
          <line x1="0" y1="270" x2="600" y2="230" stroke="#c8d5e3" strokeWidth="5"/>
          <line x1="130" y1="0" x2="470" y2="360" stroke="#ccd5e5" strokeWidth="3"/>
          <line x1="0" y1="185" x2="600" y2="185" stroke="#adbfd5" strokeWidth="1.5" strokeDasharray="18 10"/>
          <line x1="300" y1="0" x2="300" y2="360" stroke="#adbfd5" strokeWidth="1" strokeDasharray="12 8"/>
          {/* Job sites */}
          {[{x:120,y:108,l:"J1"},{x:200,y:242,l:"J2"},{x:380,y:138,l:"J3"},{x:460,y:278,l:"J4"},{x:78,y:212,l:"J5"}].map(p=>(
            <g key={p.l}>
              <circle cx={p.x} cy={p.y} r="18" fill="rgba(74,140,110,.15)" stroke={C.sage} strokeWidth="1.5"/>
              <circle cx={p.x} cy={p.y} r="5"  fill={C.sage}/>
              <text x={p.x} y={p.y-24} textAnchor="middle" fill={C.sage} fontSize="10" fontFamily="DM Mono,monospace" fontWeight="700">{p.l}</text>
            </g>
          ))}
          {/* Route */}
          <polyline points="300,185 120,108 78,212 200,242 300,185 380,138 460,278 300,185" fill="none" stroke={C.clay} strokeWidth="1.5" strokeOpacity=".18" strokeDasharray="7 5"/>
          {/* Shop */}
          <rect x="272" y="158" width="56" height="54" rx="10" fill="rgba(196,113,74,.1)" stroke={C.clay} strokeWidth="1.5" strokeOpacity=".45"/>
          <text x="300" y="180" textAnchor="middle" fill={C.clay} fontSize="9" fontFamily="Plus Jakarta Sans,sans-serif" fontWeight="800" opacity=".8">SHOP</text>
          <text x="300" y="196" textAnchor="middle" fill={C.clay} fontSize="7.5" fontFamily="Plus Jakarta Sans,sans-serif" opacity=".45">Rock County</text>
          {/* Trucks */}
          <g ref={t1} transform="translate(150,108)">
            <circle r="18" fill={`${C.clay}20`}/>
            <circle r="11" fill={C.clay} opacity=".9"/>
            <text textAnchor="middle" dy="4" fontSize="10">🚛</text>
          </g>
          <g ref={t2} transform="translate(295,182)">
            <circle r="18" fill={`${C.sky}20`}/>
            <circle r="11" fill={C.sky} opacity=".9"/>
            <text textAnchor="middle" dy="4" fontSize="10">🚛</text>
          </g>
          <g ref={t3} transform="translate(415,142)">
            <circle r="18" fill={`${C.sage}20`}/>
            <circle r="11" fill={C.sage} opacity=".9"/>
            <text textAnchor="middle" dy="4" fontSize="10">🚛</text>
          </g>
        </svg>

        {/* Live badge */}
        <div style={{position:"absolute",top:14,left:14,background:"rgba(255,255,255,.88)",backdropFilter:"blur(6px)",border:`1px solid ${C.sageBd}`,borderRadius:20,padding:"6px 14px",display:"flex",alignItems:"center",gap:7}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:C.sage,animation:"breathe 1.8s infinite"}}/>
          <span style={{color:C.sage,fontSize:11,fontWeight:700}}>Live</span>
          <span style={{color:C.ink3,fontSize:11}}>· {sec}s ago</span>
        </div>

        {/* Legend */}
        <div style={{position:"absolute",bottom:14,right:14,background:"rgba(255,255,255,.88)",backdropFilter:"blur(6px)",border:`1px solid ${C.bd}`,borderRadius:12,padding:"12px 16px"}}>
          {TRUCKS.map((t,i)=>(
            <div key={t.id} style={{display:"flex",alignItems:"center",gap:8,marginBottom:i<TRUCKS.length-1?7:0,fontSize:12}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:t.color,flexShrink:0}}/>
              <span style={{color:C.ink2,fontWeight:500}}>{t.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   VIEW: AI PHONE
───────────────────────────────────────────────────────────── */
function PhoneView() {
  return (
    <div style={{animation:"up .3s ease both"}}>
      <div style={{display:"flex",gap:14,marginBottom:28,flexWrap:"wrap"}}>
        <KPI label="Calls Today"    value="4"   color={C.clay}  delay={0}   sub="Since 8:00am"/>
        <KPI label="Leads Created"  value="3"   color={C.sage}  delay={60}  sub="Synced to Bitumio"/>
        <KPI label="Transferred"    value="1"   color={C.sky}   delay={120} sub="To Bob directly"/>
        <KPI label="AI Handle Rate" value="75%" color={C.clay}  delay={180} sub="No human needed"/>
      </div>

      <Heading title="Call Log — Today" count={4}/>

      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {CALLS.map((c,i)=>(
          <div key={i} style={{background:C.card,border:`1px solid ${C.bd}`,borderRadius:14,padding:"16px 20px",boxShadow:C.shadowSm,display:"flex",gap:18,alignItems:"flex-start",flexWrap:"wrap",animation:`up .4s ease ${i*55}ms both`}}>
            <div style={{flexShrink:0,minWidth:60}}>
              <div style={{fontFamily:C.mono,color:C.ink2,fontSize:12,fontWeight:500}}>{c.time}</div>
              <div style={{fontFamily:C.mono,color:C.ink4,fontSize:11,marginTop:3}}>{c.dur}</div>
            </div>
            <div style={{flex:1}}>
              <div style={{fontWeight:700,fontSize:14,color:C.ink}}>{c.caller}</div>
              <div style={{color:C.ink3,fontSize:12,marginTop:2}}>{c.phone}</div>
              <div style={{color:C.ink2,fontSize:13,marginTop:8,fontStyle:"italic",lineHeight:1.5}}>"{c.summary}"</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <Pill type={c.outcome}/>
              {c.ref && <div style={{fontFamily:C.mono,color:C.clay,fontSize:11,marginTop:7,fontWeight:600}}>→ {c.ref}</div>}
            </div>
          </div>
        ))}
      </div>

      <div style={{marginTop:20,background:C.sageBg,border:`1px solid ${C.sageBd}`,borderRadius:16,padding:"18px 22px",display:"flex",alignItems:"center",gap:16,animation:"up .5s ease 260ms both"}}>
        <div style={{width:40,height:40,borderRadius:12,background:C.sage,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>📞</div>
        <div>
          <div style={{fontWeight:800,fontSize:14,color:C.sage}}>AI Agent Active — Ready to Answer</div>
          <div style={{color:C.ink3,fontSize:12,marginTop:3}}>Claude API · Deepgram STT · ElevenLabs Voice · Twilio · Bitumio Direct Sync</div>
        </div>
        <div style={{marginLeft:"auto",width:8,height:8,borderRadius:"50%",background:C.sage,animation:"breathe 2s infinite"}}/>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   VIEW: COMMUNICATIONS
───────────────────────────────────────────────────────────── */
function CommsView() {
  return (
    <div style={{animation:"up .3s ease both"}}>
      <div style={{display:"flex",gap:14,marginBottom:28,flexWrap:"wrap"}}>
        <KPI label="Sent Today"      value="5"   color={C.sage}  delay={0}   sub="SMS + Email"/>
        <KPI label="Scheduled"       value="1"   color={C.sky}   delay={60}  sub="Review trigger pending"/>
        <KPI label="GPS Link Clicks" value="6/8" color={C.clay}  delay={120} sub="Customers tracking live"/>
        <KPI label="Response Rate"   value="94%" color={C.sage}  delay={180} sub="YES / NO replies"/>
      </div>

      <Heading title="Message Log — Thu Jun 6" count={6}/>
      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:32}}>
        {MESSAGES.map((m,i)=>(
          <div key={i} style={{background:C.card,border:`1px solid ${C.bd}`,borderRadius:12,padding:"13px 18px",boxShadow:C.shadowSm,display:"flex",gap:16,alignItems:"center",flexWrap:"wrap",animation:`up .4s ease ${i*45}ms both`}}>
            <div style={{fontFamily:C.mono,color:C.ink3,fontSize:11,minWidth:68}}>{m.time}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:13,color:C.ink}}>{m.trigger}</div>
              <div style={{color:C.ink3,fontSize:12,marginTop:2}}>→ {m.to}</div>
            </div>
            <Pill type={m.status}/>
          </div>
        ))}
      </div>

      <Heading title="7 Automated Triggers"/>
      <div style={{background:C.card,border:`1px solid ${C.bd}`,borderRadius:16,overflow:"hidden",boxShadow:C.shadowSm}}>
        {TRIGGERS.map((t,i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:14,padding:"15px 20px",borderBottom:i<TRIGGERS.length-1?`1px solid ${C.bd}`:"none",animation:`up .4s ease ${i*35}ms both`}}>
            <div style={{width:38,height:38,borderRadius:10,background:C.clayBg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{t.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:13,color:C.ink}}>{t.name}</div>
              <div style={{color:C.ink3,fontSize:12,marginTop:1}}>{t.desc}</div>
            </div>
            <Pill type="active"/>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   ROOT APP
───────────────────────────────────────────────────────────── */
const TABS = [
  {id:"queue",    label:"Job Queue"},
  {id:"schedule", label:"Schedule"},
  {id:"gps",      label:"GPS Tracking"},
  {id:"phone",    label:"AI Phone"},
  {id:"comms",    label:"Communications"},
];

export default function App() {
  const [tab, setTab] = useState("queue");

  useEffect(()=>{
    injectFont();
    if (!document.getElementById("rcs-css")) {
      const s = document.createElement("style");
      s.id = "rcs-css";
      s.textContent = CSS;
      document.head.appendChild(s);
    }
  },[]);

  return (
    <div style={{minHeight:"100vh",background:C.bg}}>
      {/* Header */}
      <header style={{background:C.nav,borderBottom:`1px solid ${C.navBd}`,padding:"0 28px",height:62,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50,boxShadow:"0 1px 0 rgba(0,0,0,.04),0 2px 12px rgba(0,0,0,.04)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:38,height:38,borderRadius:10,background:C.clayBg,border:`1px solid ${C.clayBd}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🛣️</div>
          <div>
            <div style={{fontWeight:800,fontSize:15,color:C.ink,letterSpacing:"-.01em"}}>Rock County Sealcoat</div>
            <div style={{fontSize:10,fontWeight:600,color:C.ink3,letterSpacing:".1em",textTransform:"uppercase"}}>Prototype by Adept Tech SOlutions</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:7,background:C.sageBg,border:`1px solid ${C.sageBd}`,borderRadius:20,padding:"5px 13px"}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:C.sage,animation:"breathe 2.5s infinite"}}/>
            <span style={{fontSize:12,fontWeight:700,color:C.sage}}>AI Agent Active</span>
          </div>
          <div style={{background:C.bg,border:`1px solid ${C.bd}`,borderRadius:20,padding:"5px 14px",color:C.ink3,fontSize:12,fontWeight:600}}>Week 7 of 28</div>
        </div>
      </header>

      {/* Nav */}
      <nav style={{background:C.nav,borderBottom:`1px solid ${C.navBd}`,padding:"0 24px",display:"flex",gap:0,overflowX:"auto",justifyContent:"center"}}>
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{
            background:"transparent",color:tab===t.id?C.clay:C.ink3,border:"none",
            borderBottom:`2px solid ${tab===t.id?C.clay:"transparent"}`,
            padding:"14px 20px",fontSize:13,fontWeight:600,transition:"all .18s",
            whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:7,
          }}>
            <span style={{fontSize:15}}>{t.emoji}</span>{t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main style={{maxWidth:1060,margin:"0 auto",padding:"32px 24px"}}>
        {tab==="queue"    && <QueueView    key="queue"/>}
        {tab==="schedule" && <ScheduleView key="schedule"/>}
        {tab==="gps"      && <GPSView      key="gps"/>}
        {tab==="phone"    && <PhoneView    key="phone"/>}
        {tab==="comms"    && <CommsView    key="comms"/>}
      </main>
    </div>
  );
}
