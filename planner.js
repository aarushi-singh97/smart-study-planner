"use strict";
// StudyNest - my study planner
// everything is saved in localStorage so no backend needed

const $ = s => document.querySelector(s);
const KEY = "studynest.v1";

// my subjects + colours (change these if your sem changes)
const SUBJ = {DSA:"#E4572E", DBMS:"#2F7D6B", OS:"#8E5BD6", Networks:"#C99700", AI:"#3B82C4"};
const PCOL = {High:"#E4572E", Medium:"#E0A800", Low:"#2F7D6B"};
const PRANK = {High:0, Medium:1, Low:2};
const H = 36e5, D = 24 * H;
const now = () => Date.now();

// date -> "2026-12-20", used as the key for the daily log
const dk = d => {
  d = new Date(d);
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
};
// stops people (me) from breaking the page with < > in a title
const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let S, editId = null, metric = "h", sel = 6;
let fil = {st:"all", su:"all", pr:"all", q:""};

// sample data so it doesn't look empty the first time
function seed() {
  const n = now();
  const t = (h, o) => ({id: Math.random().toString(36).slice(2), done:false, due:new Date(n + h*H).toISOString().slice(0,16), ...o});
  const log = {}, mins = [40,0,95,60,120,75], dn = [2,0,3,2,4,3];
  for (let i = 6; i >= 1; i--) log[dk(n - i*D)] = {min:mins[6-i], done:dn[6-i]};
  return {theme:null, goal:100, log, tasks:[
    t(-5, {title:"Solve 10 problems on binary trees", subject:"DSA", priority:"High"}),
    t(6,  {title:"Normalize the library schema to 3NF", subject:"DBMS", priority:"High"}),
    t(20, {title:"Revise CPU scheduling algorithms", subject:"OS", priority:"Medium"}),
    t(30, {title:"Subnetting practice", subject:"Networks", priority:"High"}),
    t(72, {title:"Read about neural network basics", subject:"AI", priority:"Low"}),
    t(3,  {title:"SQL joins flashcards", subject:"DBMS", priority:"Low"})
  ]};
}
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
S = S || seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const day = k => S.log[k] || (S.log[k] = {min:0, done:0});

// ---------- theme ----------
function theme() {
  // if i never picked one, follow the system setting
  const dark = S.theme ? S.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#th").textContent = dark ? "☀ Light" : "☾ Dark";
}
$("#th").onclick = () => {
  S.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  save(); theme();
};

// ---------- tasks ----------
const opts = Object.keys(SUBJ).map(s => `<option>${s}</option>`).join("");
$("#su").innerHTML = opts;
$("#fs").innerHTML = '<option value="all">All subjects</option>' + opts;

// turns a deadline into "2d 4h left" / "Overdue 3h"
function cd(due) {
  const ms = new Date(due) - now(), a = Math.abs(ms);
  const d = Math.floor(a/D), h = Math.floor(a%D/H), m = Math.floor(a%H/6e4);
  const txt = d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
  return ms < 0 ? {c:"over", t:"Overdue " + txt} : {c: ms < 12*H ? "soon" : "", t: txt + " left"};
}
// pending tasks, most important first (priority, then earliest deadline)
function sorted() {
  return S.tasks.filter(t => !t.done).sort((a,b) => PRANK[a.priority]-PRANK[b.priority] || new Date(a.due)-new Date(b.due));
}
function renderList() {
  const L = S.tasks.filter(t =>
    (fil.st === "all" || (fil.st === "done") === t.done) &&
    (fil.su === "all" || t.subject === fil.su) &&
    (fil.pr === "all" || t.priority === fil.pr) &&
    t.title.toLowerCase().includes(fil.q)
  ).sort((a,b) => a.done-b.done || PRANK[a.priority]-PRANK[b.priority] || new Date(a.due)-new Date(b.due));

  $("#cnt").textContent = `${S.tasks.filter(t => t.done).length} of ${S.tasks.length} tasks done`;
  $("#list").innerHTML = L.length ? L.map(t => {
    const c = cd(t.due);
    return `<div class="task ${t.done ? "done" : ""}" data-id="${t.id}">
      <button class="chk" data-a="tg" aria-label="Complete"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg></button>
      <div class="tt"><b>${esc(t.title)}</b><span class="pill" style="background:${SUBJ[t.subject]}">${t.subject}</span><span class="pr" style="--p:${PCOL[t.priority]}">${t.priority}</span></div>
      ${t.done ? "" : `<span class="cd ${c.c}">${c.t}</span>`}
      <button class="ic" data-a="ed" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button>
      <button class="ic" data-a="rm" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>
    </div>`;
  }).join("") : '<div class="empty">Nothing here yet. Add a task!</div>';
}

// one click handler for check / edit / delete buttons
$("#list").onclick = e => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  const row = b.closest(".task"), t = S.tasks.find(x => x.id === row.dataset.id);
  if (b.dataset.a === "rm") { S.tasks = S.tasks.filter(x => x !== t); save(); renderAll(); }
  if (b.dataset.a === "ed") {
    editId = t.id;
    $("#ti").value = t.title; $("#su").value = t.subject; $("#pr").value = t.priority; $("#du").value = t.due;
    $("#add").textContent = "Save"; $("#fh").textContent = "Edit task"; $("#ti").focus();
  }
  if (b.dataset.a === "tg") {
    // count the completion on the day it was done (so un-ticking removes it from that day)
    const k = dk(t.done ? t.doneAt : now());
    t.done = !t.done;
    t.doneAt = t.done ? now() : null;
    day(k).done = Math.max(0, day(k).done + (t.done ? 1 : -1));
    save();
    if (t.done && fil.st !== "done") { row.classList.add("done", "completing"); setTimeout(renderAll, 520); }
    else renderAll();
  }
};
$("#add").onclick = () => {
  const title = $("#ti").value.trim();
  if (!title) { $("#ti").focus(); return; }
  const v = {title, subject:$("#su").value, priority:$("#pr").value, due:$("#du").value || new Date(now()+D).toISOString().slice(0,16)};
  if (editId) Object.assign(S.tasks.find(x => x.id === editId), v);
  else S.tasks.push({id:Math.random().toString(36).slice(2), done:false, ...v});
  editId = null; $("#ti").value = ""; $("#add").textContent = "Add"; $("#fh").textContent = "New task";
  save(); renderAll();
};
$("#ti").onkeydown = e => { if (e.key === "Enter") $("#add").click(); };

// filters + search
$("#stf").onclick = e => {
  if (!e.target.dataset.v) return;
  fil.st = e.target.dataset.v;
  [...$("#stf").children].forEach(b => b.classList.toggle("on", b === e.target));
  renderList();
};
$("#fs").onchange = e => { fil.su = e.target.value; renderList(); };
$("#fp").onchange = e => { fil.pr = e.target.value; renderList(); };
$("#q").oninput = e => { fil.q = e.target.value.toLowerCase(); renderList(); };
$("#clr").onclick = () => {
  if (!S.tasks.some(t => t.done)) return;
  if (confirm("Delete all completed tasks?")) { S.tasks = S.tasks.filter(t => !t.done); save(); renderAll(); }
};

// ---------- pomodoro ----------
let mode = 25, left = 25*60, end = 0, tick = null;
const C = 603.2; // circle length for r=96

function drawTimer() {
  const m = String(Math.floor(left/60)).padStart(2,"0"), s = String(left%60).padStart(2,"0");
  $("#tm").textContent = m + ":" + s;
  $("#bar").style.strokeDashoffset = C * (1 - left/(mode*60));
  $("#bar").style.stroke = mode === 5 ? "var(--ok)" : "var(--acc)";
  $("#tl").textContent = mode === 5 ? "Break" : "Focus";
  document.title = (tick ? m + ":" + s + " | " : "") + "StudyNest";
}
// little chime made with the Web Audio API, no mp3 needed
function chime() {
  try {
    const a = new (window.AudioContext || window.webkitAudioContext)();
    [660, 880, 1320].forEach((f, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i*.18;
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t+.02); g.gain.exponentialRampToValueAtTime(.001, t+.6);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t+.65);
    });
  } catch (e) {}
}
function finish() {
  clearInterval(tick); tick = null; $("#go").textContent = "Start"; chime();
  if (mode === 25) { day(dk(now())).min += 25; save(); renderStats(); } // only focus time counts
  try {
    if ("Notification" in window && Notification.permission === "granted")
      new Notification(mode === 25 ? "Focus session done!" : "Break over", {body: mode === 25 ? "25 min logged. Take a break." : "Ready for another round?"});
  } catch (e) {}
  setMode(mode === 25 ? 5 : 25);
}
function setMode(m) {
  clearInterval(tick); tick = null; mode = m; left = m*60;
  $("#go").textContent = "Start";
  [...$("#modes").children].forEach(b => b.classList.toggle("on", +b.dataset.m === m));
  drawTimer();
}
$("#go").onclick = () => {
  if (tick) { clearInterval(tick); tick = null; $("#go").textContent = "Resume"; drawTimer(); return; }
  try { if ("Notification" in window && Notification.permission === "default") Notification.requestPermission(); } catch (e) {}
  end = now() + left*1000; // using an end time so it stays correct even if the tab sleeps
  $("#go").textContent = "Pause";
  tick = setInterval(() => { left = Math.max(0, Math.round((end-now())/1000)); drawTimer(); if (!left) finish(); }, 250);
};
$("#rs").onclick = () => setMode(mode);
$("#modes").onclick = e => { if (e.target.dataset.m) setMode(+e.target.dataset.m); };

// daily goal (minutes of focus per day)
$("#goal").value = S.goal || 100;
$("#goal").onchange = e => { S.goal = Math.max(10, +e.target.value || 100); save(); renderStats(); };

// ---------- stats ----------
const Q = [
  ["Gentle nudge", "Just open one task. Starting is the hardest part."],
  ["Momentum", "Nice, you're moving. One more and the day is yours."],
  ["Almost there", "So close. Finish strong."],
  ["Victory lap", "All done for today. Go rest, you earned it!"]
];
function renderStats() {
  const n = now(), k = dk(n), endDay = new Date();
  endDay.setHours(23,59,59,999);

  // today's plan = tasks due today (or overdue) + stuff I already finished today
  const rel = S.tasks.filter(t => t.done ? dk(t.doneAt) === k : new Date(t.due) <= endDay);
  const dn = rel.filter(t => t.done).length;
  const p = rel.length ? Math.round(dn/rel.length*100) : 0;
  $("#pc").textContent = p + "%";
  $("#pv").style.strokeDashoffset = 226.2 * (1 - p/100);
  const q = Q[p >= 100 && rel.length ? 3 : p >= 75 ? 2 : p >= 40 ? 1 : 0];
  $("#qt").innerHTML = q[1] + `<i>${q[0]}</i>`;

  // streak = how many days in a row I did something (today can still be empty)
  const act = i => { const d = S.log[dk(n - i*D)]; return d && (d.min > 0 || d.done > 0); };
  let s = 0, i = act(0) ? 0 : 1;
  while (act(i)) { s++; i++; }
  $("#sk").textContent = s;
  $("#dots").innerHTML = [6,5,4,3,2,1,0].map(i => `<i class="${act(i) ? "on" : ""} ${i === 0 ? "today" : ""}"></i>`).join("");

  // goal bar
  const mins = day(k).min, g = S.goal || 100;
  $("#gb").style.width = Math.min(100, mins/g*100) + "%";
  $("#gt").textContent = mins >= g ? `${mins}/${g} min - goal hit!` : `${mins}/${g} min`;

  // weekly chart (last 7 days)
  const days = [6,5,4,3,2,1,0].map(i => {
    const d = new Date(n - i*D), l = S.log[dk(d)] || {min:0, done:0};
    return {n:"SMTWTFS"[d.getDay()], h:l.min/60, t:l.done, m:l.min};
  });
  const mx = Math.max(...days.map(d => metric === "h" ? d.h : d.t), metric === "h" ? 2 : 4);
  $("#ch").innerHTML = days.map((d, i) => {
    const v = metric === "h" ? d.h : d.t, h = Math.max(3, v/mx*105), x = 12 + i*44;
    return `<rect data-i="${i}" class="${i === sel ? "sel" : ""}" x="${x}" y="${120-h}" width="30" height="${h}" rx="7" style="animation-delay:${i*50}ms"/><text x="${x+15}" y="140">${d.n}</text>`;
  }).join("");
  const d = days[sel];
  $("#tp").textContent = `${(d.m/60).toFixed(1)}h focus, ${d.t} tasks`;

  const top = sorted()[0];
  $("#pt").textContent = top ? top.title : "Nothing pending, enjoy the quiet.";
  window._days = days;
}
$("#ch").onclick = e => { if (e.target.dataset.i) { sel = +e.target.dataset.i; renderStats(); } };
$("#ch").onmouseover = e => {
  if (e.target.dataset.i) { const d = window._days[e.target.dataset.i]; $("#tp").textContent = `${(d.m/60).toFixed(1)}h focus, ${d.t} tasks`; }
};
$("#mt").onclick = e => {
  if (!e.target.dataset.v) return;
  metric = e.target.dataset.v;
  [...$("#mt").children].forEach(b => b.classList.toggle("on", b === e.target));
  renderStats();
};

// ---------- focus mode ----------
function zen() {
  const on = !document.body.classList.contains("zen-pre");
  if (on) {
    document.body.classList.add("zen-pre");
    setTimeout(() => document.body.classList.add("zen"), 450); // wait for the fade
    $("#zen").textContent = "Exit Focus";
  } else {
    document.body.classList.remove("zen");
    requestAnimationFrame(() => document.body.classList.remove("zen-pre"));
    $("#zen").textContent = "Focus Mode (F)";
  }
}
$("#zen").onclick = zen;

// keyboard shortcuts: F = focus mode, N = new task, Esc = leave focus, Space = start/pause in focus
addEventListener("keydown", e => {
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return;
  const inZen = document.body.classList.contains("zen-pre");
  const k = e.key.toLowerCase();
  if (k === "f") zen();
  if (k === "n" && !inZen) { e.preventDefault(); $("#ti").focus(); }
  if (e.key === "Escape" && inZen) zen();
  if (e.key === " " && inZen) { e.preventDefault(); $("#go").click(); }
});

function renderAll() { renderList(); renderStats(); }
theme(); renderAll(); drawTimer();
setInterval(renderList, 3e4); // refresh countdowns every 30s
