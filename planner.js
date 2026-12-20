"use strict";
/* ===== Helpers & state ===== */
const $=s=>document.querySelector(s),KEY="ssp.v2";
const SUBJ={DSA:"#E4572E",DBMS:"#2F7D6B",OS:"#8E5BD6",Networks:"#C99700",AI:"#3B82C4"};
const PCOL={High:"#E4572E",Medium:"#E0A800",Low:"#2F7D6B"},PRANK={High:0,Medium:1,Low:2};
const dk=d=>{d=new Date(d);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const H=36e5,D=24*H,now=()=>Date.now();
let S,editId=null,fil={st:"all",su:"all",pr:"all"},metric="h",sel=6;
function seed(){const n=now(),t=(h,o)=>({id:Math.random().toString(36).slice(2),done:false,due:new Date(n+h*H).toISOString().slice(0,16),...o});
 const log={},m=[40,0,95,60,120,75],dn=[2,0,3,2,4,3];for(let i=6;i>=1;i--)log[dk(n-i*D)]={min:m[6-i],done:dn[6-i]};
 return{theme:null,log,tasks:[t(-5,{title:"Solve 10 problems on binary trees",subject:"DSA",priority:"High"}),t(6,{title:"Normalize the library schema to 3NF",subject:"DBMS",priority:"High"}),
 t(20,{title:"Revise CPU scheduling algorithms",subject:"OS",priority:"Medium"}),t(30,{title:"Subnetting practice: IP addressing",subject:"Networks",priority:"High"}),
 t(72,{title:"Read about neural network basics",subject:"AI",priority:"Low"}),t(3,{title:"Review SQL joins flashcards",subject:"DBMS",priority:"Low"})]}}
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||seed();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const day=k=>S.log[k]||(S.log[k]={min:0,done:0});

/* ===== Theme ===== */
function theme(){const dark=S.theme?S.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;
 document.documentElement.dataset.theme=dark?"dark":"light";$("#thl").textContent=dark?"Midnight Focus":"Warm Paper"}
$("#th").onclick=()=>{S.theme=document.documentElement.dataset.theme==="dark"?"light":"dark";save();theme()};

/* ===== Tasks ===== */
$("#su").innerHTML=Object.keys(SUBJ).map(s=>`<option>${s}</option>`).join("");
$("#fs").innerHTML='<option value="all">All subjects</option>'+Object.keys(SUBJ).map(s=>`<option>${s}</option>`).join("");
function cd(due){const ms=new Date(due)-now(),a=Math.abs(ms),d=Math.floor(a/D),h=Math.floor(a%D/H),m=Math.floor(a%H/6e4);
 const s=d?`${d}d ${h}h`:h?`${h}h ${m}m`:`${m}m`;return ms<0?{c:"over",t:"Overdue "+s}:{c:ms<12*H?"soon":"",t:s+" left"}}
function sorted(){return S.tasks.filter(t=>!t.done).sort((a,b)=>PRANK[a.priority]-PRANK[b.priority]||new Date(a.due)-new Date(b.due))}
function renderList(){const L=S.tasks.filter(t=>(fil.st==="all"||(fil.st==="done")===t.done)&&(fil.su==="all"||t.subject===fil.su)&&(fil.pr==="all"||t.priority===fil.pr))
 .sort((a,b)=>a.done-b.done||PRANK[a.priority]-PRANK[b.priority]||new Date(a.due)-new Date(b.due));
 $("#list").innerHTML=L.length?L.map(t=>{const c=cd(t.due);return`<div class="task ${t.done?"done":""}" data-id="${t.id}"><button class="chk" data-a="tg" aria-label="Complete"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5"/></svg></button>
 <div class="tt"><b>${esc(t.title)}</b><span class="pill" style="background:${SUBJ[t.subject]}">${t.subject}</span><span class="pr" style="--p:${PCOL[t.priority]}">${t.priority}</span></div>
 ${t.done?"":`<span class="cd ${c.c}">${c.t}</span>`}
 <button class="ic" data-a="ed" aria-label="Edit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button>
 <button class="ic" data-a="rm" aria-label="Delete"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button></div>`}).join(""):'<div class="empty">No tasks match. Time for a fresh page ✎</div>'}
$("#list").onclick=e=>{const b=e.target.closest("[data-a]");if(!b)return;const row=b.closest(".task"),t=S.tasks.find(x=>x.id===row.dataset.id);
 if(b.dataset.a==="rm"){S.tasks=S.tasks.filter(x=>x!==t);save();renderAll()}
 if(b.dataset.a==="ed"){editId=t.id;$("#ti").value=t.title;$("#su").value=t.subject;$("#pr").value=t.priority;$("#du").value=t.due;$("#add").textContent="Save";$("#fh").textContent="Edit task";$("#ti").focus()}
 if(b.dataset.a==="tg"){const k=dk(t.done?t.doneAt:now());t.done=!t.done;t.doneAt=t.done?now():null;day(k).done=Math.max(0,day(k).done+(t.done?1:-1));save();
  if(t.done&&fil.st!=="done"){row.classList.add("done","completing");setTimeout(renderAll,520)}else renderAll()}};
$("#add").onclick=()=>{const title=$("#ti").value.trim();if(!title){$("#ti").focus();return}
 const v={title,subject:$("#su").value,priority:$("#pr").value,due:$("#du").value||new Date(now()+D).toISOString().slice(0,16)};
 if(editId)Object.assign(S.tasks.find(x=>x.id===editId),v);else S.tasks.push({id:Math.random().toString(36).slice(2),done:false,...v});
 editId=null;$("#ti").value="";$("#add").textContent="Add";$("#fh").textContent="New task";save();renderAll()};
$("#ti").onkeydown=e=>{if(e.key==="Enter")$("#add").click()};
$("#stf").onclick=e=>{if(!e.target.dataset.v)return;fil.st=e.target.dataset.v;[...$("#stf").children].forEach(b=>b.classList.toggle("on",b===e.target));renderList()};
$("#fs").onchange=e=>{fil.su=e.target.value;renderList()};$("#fp").onchange=e=>{fil.pr=e.target.value;renderList()};

/*  Pomodoro */
let mode=25,left=25*60,end=0,tick=null;const C=603.2;
function drawTimer(){const m=String(Math.floor(left/60)).padStart(2,"0"),s=String(left%60).padStart(2,"0");$("#tm").textContent=m+":"+s;
 $("#bar").style.strokeDashoffset=C*(1-left/(mode*60));$("#bar").style.stroke=mode===5?"var(--ok)":"var(--acc)";$("#tl").textContent=mode===5?"Break":"Focus";
 document.title=(tick?m+":"+s+" · ":"")+"Smart Study Planner"}
function chime(){try{const a=new(window.AudioContext||window.webkitAudioContext)();[660,880,1320].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.18;
 o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.connect(g).connect(a.destination);o.start(t);o.stop(t+.65)})}catch(e){}}
function finish(){clearInterval(tick);tick=null;$("#go").textContent="Start";chime();
 if(mode===25){day(dk(now())).min+=25;save();renderStats()}
 try{if("Notification"in window&&Notification.permission==="granted")new Notification(mode===25?"Focus session complete 🎉":"Break over",{body:mode===25?"25 minutes logged. Take 5.":"Ready for another round?"})}catch(e){}
 setMode(mode===25?5:25)}
function setMode(m){clearInterval(tick);tick=null;mode=m;left=m*60;$("#go").textContent="Start";[...$("#modes").children].forEach(b=>b.classList.toggle("on",+b.dataset.m===m));drawTimer()}
$("#go").onclick=()=>{if(tick){clearInterval(tick);tick=null;$("#go").textContent="Resume";drawTimer();return}
 try{if("Notification"in window&&Notification.permission==="default")Notification.requestPermission()}catch(e){}
 end=now()+left*1000;$("#go").textContent="Pause";tick=setInterval(()=>{left=Math.max(0,Math.round((end-now())/1000));drawTimer();if(!left)finish()},250)};
$("#rs").onclick=()=>setMode(mode);$("#modes").onclick=e=>{if(e.target.dataset.m)setMode(+e.target.dataset.m)};

/* ===== Stats: streak, ring, quote, chart ===== */
const Q=[["Gentle nudge","A single page is still a start. Pick the smallest task and open it."],["Momentum builder","You’re rolling now. One more task and the day tips in your favour."],["Almost there","The finish line is in sight. Keep the pace steady."],["Victory lap","Everything done. Rest well, you earned it. 🎉"]];
function renderStats(){const n=now(),k=dk(n),end=new Date();end.setHours(23,59,59,999);
 const rel=S.tasks.filter(t=>t.done?dk(t.doneAt)===k:new Date(t.due)<=end),dn=rel.filter(t=>t.done).length,p=rel.length?Math.round(dn/rel.length*100):0;
 $("#pc").textContent=p+"%";$("#pv").style.strokeDashoffset=226.2*(1-p/100);const q=Q[p>=100&&rel.length?3:p>=75?2:p>=40?1:0];
 $("#qt").innerHTML=q[1]+`<i>${q[0]}</i>`;
 const act=i=>{const d=S.log[dk(n-i*D)];return d&&(d.min>0||d.done>0)};let s=0,i=act(0)?0:1;while(act(i)){s++;i++}
 $("#sk").textContent=s;$("#dots").innerHTML=[6,5,4,3,2,1,0].map(i=>`<i class="${act(i)?"on":""} ${i===0?"today":""}"></i>`).join("");
 $("#fm").textContent=`Focus today: ${day(k).min} min · ${day(k).done} tasks done`;
 const days=[6,5,4,3,2,1,0].map(i=>{const d=new Date(n-i*D),l=S.log[dk(d)]||{min:0,done:0};return{n:"SMTWTFS"[d.getDay()],h:l.min/60,t:l.done,m:l.min}});
 const mx=Math.max(...days.map(d=>metric==="h"?d.h:d.t),metric==="h"?2:4);
 $("#ch").innerHTML=days.map((d,i)=>{const v=metric==="h"?d.h:d.t,h=Math.max(3,v/mx*105),x=12+i*44;
  return`<rect data-i="${i}" class="${i===sel?"sel":""}" x="${x}" y="${120-h}" width="30" height="${h}" rx="7" style="animation-delay:${i*50}ms"/><text x="${x+15}" y="140">${d.n}</text>`}).join("");
 const d=days[sel];$("#tp").textContent=`${d.n==="S"?"Weekend":"Day"} · ${(d.m/60).toFixed(1)}h focus · ${d.t} tasks`;
 const top=sorted()[0];$("#pt").textContent=top?top.title:"Nothing pending. Enjoy the quiet.";window._days=days}
$("#ch").onclick=e=>{if(e.target.dataset.i){sel=+e.target.dataset.i;renderStats()}};
$("#ch").onmouseover=e=>{if(e.target.dataset.i){const d=window._days[e.target.dataset.i];$("#tp").textContent=`${(d.m/60).toFixed(1)}h focus · ${d.t} tasks`}};
$("#mt").onclick=e=>{if(!e.target.dataset.v)return;metric=e.target.dataset.v;[...$("#mt").children].forEach(b=>b.classList.toggle("on",b===e.target));renderStats()};

/* ===== Focus Zen Mode ===== */
function zen(){const on=!document.body.classList.contains("zen-pre");
 if(on){document.body.classList.add("zen-pre");setTimeout(()=>document.body.classList.add("zen"),450);$("#zen").textContent="Exit Focus Mode"}
 else{document.body.classList.remove("zen");requestAnimationFrame(()=>document.body.classList.remove("zen-pre"));$("#zen").innerHTML='Enter Focus Mode <kbd style="opacity:.6">F</kbd>'}}
$("#zen").onclick=zen;
addEventListener("keydown",e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;
 if(e.key.toLowerCase()==="f")zen();if(e.key==="Escape"&&document.body.classList.contains("zen-pre"))zen();if(e.key===" "&&document.body.classList.contains("zen-pre")){e.preventDefault();$("#go").click()}});

function renderAll(){renderList();renderStats()}
theme();renderAll();drawTimer();setInterval(renderList,3e4);