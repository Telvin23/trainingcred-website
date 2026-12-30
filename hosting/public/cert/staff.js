"use strict";
(() => {
const API="/api/admin/certificates.php",KEY="wsk_certificate_web1",PW="tc_admin",WHO="tc_staff"; // the same keys as the enquiries page (/admin), so one sign-in opens both
const $=id=>document.getElementById(id),f=$("f"),pages=$("pages"),NS="http://www.w3.org/2000/svg";
let pw="",bgUrl="",editing=null,busy=false;
const saved=new Map(); // certificate details -> code, for certificates that are in the register
const MONTHS="January February March April May June July August September October November December".split(" ");
const ord=n=>n>10&&n<14?"th":({1:"st",2:"nd",3:"rd"}[n%10]||"th");
const val=n=>f.elements[n].value.trim();
function count(no,by){return no.replace(/(\d+)(?!.*\d)/,m=>String(Number(m)+by).padStart(m.length,"0"))}
function dates(){
  const p=s=>s?s.split("-").map(Number):null;let a=p(val("from")),b=p(val("to"));
  if(!a&&!b)return[];a=a||b;b=b||a;
  const day=(d,year)=>[String(d[2]),["sup",ord(d[2])]," "+MONTHS[d[1]-1]+(year?", "+d[0]:"")];
  if(a.join()===b.join())return["on ",...day(a,true)];
  if(a[0]===b[0]&&a[1]===b[1])return["from ",String(a[2]),["sup",ord(a[2])]," to ",...day(b,true)];
  return["from ",...day(a,a[0]!==b[0])," to ",...day(b,true)];
}
function text(svg,x,y,size,cls,fill,parts,max,extra){
  const t=document.createElementNS(NS,"text");
  t.setAttribute("x",x);t.setAttribute("y",y);t.setAttribute("class",cls);t.style.fontSize=size+"px";if(fill)t.style.fill=fill;
  Object.assign(t.style,extra||{});
  let raised=false;
  for(const part of [].concat(parts)){
    const s=document.createElementNS(NS,"tspan"),up=Array.isArray(part);
    s.textContent=up?part[1]:part;
    if(up){s.style.fontSize=size*.62+"px";s.setAttribute("dy",-size*.36)}else if(raised)s.setAttribute("dy",size*.36);
    raised=up;t.appendChild(s);
  }
  svg.appendChild(t);
  // the last letter's spacing pushes centred text left: put it back
  const ls=parseFloat((extra||{}).letterSpacing)||0;
  const w=t.getComputedTextLength(),k=w>max?max/w:1;
  if(k<1)t.style.fontSize=size*k+"px";
  if(ls)t.setAttribute("x",x+size*k*ls/2);
  return t;
}

async function api(query,method,body){
  let r;
  try{r=await fetch(API+(query||""),{method:method||"GET",cache:"no-store",headers:{Authorization:"Bearer "+pw,...(body?{"Content-Type":"application/json"}:{})},body:body?JSON.stringify(body):undefined})}
  catch(e){throw new Error("No connection. Nothing was saved.")}
  if(r.ok&&/image/.test(r.headers.get("Content-Type")||""))return r.blob();
  const j=await r.json().catch(()=>({}));
  if(r.status===401&&!$("app").hidden)logout();
  if(!r.ok)throw new Error(j.message||"Something went wrong ("+r.status+").");
  return j;
}
function people(){
  const list=editing?[]:val("batch").split(/\n/).map(s=>s.trim()).filter(Boolean),names=list.length?list:[val("name")];
  return names.map((name,i)=>({name:name.replace(/\s+/g," "),no:count(val("no"),i).replace(/\s+/g,"").toUpperCase()}));
}
function course(){let c=val("course").replace(/\s+/g," ");if(f.elements.suffix.checked&&c&&!/course$/i.test(c))c+=" Course";return c}
const keyOf=(p,c,v,a,b)=>JSON.stringify([p.no,p.name,c,v,a,b]);
const venue=()=>val("venue").replace(/\s+/g," ");
const current=p=>saved.get(keyOf(p,course(),venue(),val("from")||val("to"),val("to")||val("from")));
function el(tag,attrs){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);return e}
function qr(s,code){
  const x=915.5,y=124,size=98;
  s.append(el("rect",{x,y,width:size,height:size,fill:"#fff",stroke:"#b7791f","stroke-width":.8,...(code?{}:{"stroke-dasharray":"4 3"})}));
  if(!code){text(s,964.5,168,10,"","#8a4b08","QR code appears",90,{fontFamily:"Jakarta"});text(s,964.5,182,10,"","#8a4b08","after saving",90,{fontFamily:"Jakarta"});return}
  const q=qrcode(0,"M");// capitals in the address part make a smaller code with bigger squares; web addresses ignore the difference
  q.addData("HTTPS://WESKILLTRAININGINSTITUTE.EDUCATION/","Alphanumeric");q.addData("verify?c=","Byte");q.addData(code,"Alphanumeric");q.make();
  const n=q.getModuleCount(),m=size/(n+8);let d="";
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)){let w=1;while(c+w<n&&q.isDark(r,c+w))w++;d+=`M${c+4} ${r+4}h${w}v1h-${w}z`;c+=w-1}
  s.append(el("path",{d,fill:"#000",transform:`translate(${x} ${y}) scale(${m})`,"shape-rendering":"crispEdges"}));
  text(s,964.5,234,8,"","#8a5a12","SCAN TO VERIFY",110,{fontFamily:"Jakarta",fontWeight:700,letterSpacing:".12em"});
}
function draw(){
  pages.textContent="";let all=true;
  for(const p of people()){
    const code=current(p);if(!code)all=false;
    const page=document.createElement("section");page.className="page"+(code?"":" unsaved");
    const img=new Image();img.src=bgUrl;img.alt="";
    const s=el("svg",{viewBox:"0 0 1122.56 793.28"});
    page.append(img,s);pages.append(page);
    text(s,561.5,437,Number(val("size")),"name",null,p.name,700);
    text(s,561.3,489.8,20,"it","#334155","for the successful completion of the",700,{fontWeight:500});
    text(s,561.3,525,Number(val("csize")),"it","#14224a",course(),770,{fontWeight:600});
    if(val("venue"))text(s,561.3,555.8,19,"up","#334155","held at "+venue(),700,{fontWeight:500});
    const d=dates();if(d.length)text(s,561.3,581.8,19,"up","#1e293b",d,700,{fontWeight:600});
    text(s,295,675.8,12.5,"cz",null,"TRAINING MANAGER",240,{letterSpacing:".16em"});
    text(s,295,692.8,14,"it","#64748b",val("tm"),240,{fontWeight:500});
    text(s,825,675.8,12.5,"cz",null,"MANAGING DIRECTOR",240,{letterSpacing:".16em"});
    text(s,825,692.8,14,"it","#64748b",val("md"),240,{fontWeight:500});
    text(s,964.5,100,10,"",'#b7791f',"CERTIFICATE NO.",130,{fontFamily:"Jakarta",fontWeight:700,letterSpacing:".18em"});
    text(s,964.5,116,11.5,"cz",null,p.no,130,{letterSpacing:".08em"});
    text(s,561.3,743.8,13,"it","#64748b",val("foot"),620,{fontWeight:500});
    qr(s,code);
  }
  document.body.classList.toggle("cannot",!all);
}
const LAYOUT=["size","csize","tm","md","foot"];
function store(){if(editing)return;try{const o={};for(const e of f.elements)if(e.name&&!["batch","no","name"].includes(e.name))o[e.name]=e.type==="checkbox"?e.checked:e.value;localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function recall(){try{const o=JSON.parse(localStorage.getItem(KEY)||"{}");for(const k in o){const e=f.elements[k];if(e)e.type==="checkbox"?e.checked=o[k]:e.value=o[k]}}catch(e){}}
function say(t,ok){$("msg").textContent=t||"";$("msg").classList.toggle("ok",!!ok)}
function remember(r){saved.set(keyOf(r,r.course,r.venue,r.from,r.to),r.token)}
function mode(row){
  editing=row;$("ftitle").textContent=row?"Certificate "+row.no:"New certificate";$("batchbox").hidden=!!row;
  $("saveprint").textContent=row?"Save changes and print":"Save and print";$("saveonly").textContent=row?"Save changes":"Save without printing";
}
async function save(print){
  if(busy)return;say("");
  const list=people();
  if(list.some(p=>!p.name))return say("Type a name.");
  if(!val("from")&&!val("to"))return say("Choose the start and end dates.");
  busy=true;$("saveprint").disabled=$("saveonly").disabled=true;
  try{
    if(!list.every(current)||editing){
      const d={course:course(),venue:venue(),from:val("from")||val("to"),to:val("to")||val("from"),layout:Object.fromEntries(LAYOUT.map(k=>[k,val(k)]))};
      const r=editing?await api("","PATCH",{id:editing.id,...list[0],...d}):await api("","POST",{items:list,...d});
      if(editing)for(const [k,t] of saved)if(t===r.rows[0].token)saved.delete(k);
      r.rows.forEach(remember);if(editing)mode(r.rows[0]);
    }
    draw();
    if(!list.every(current))throw new Error("Saved, but the QR code could not be drawn. Open the certificate from the register.");
    say(list.length>1?list.length+" certificates are in the register.":"This certificate is in the register.",true);
    if(print){await Promise.all([...pages.querySelectorAll("img")].map(i=>i.decode().catch(()=>{})));window.print()}
  }catch(e){say(e.message)}
  busy=false;$("saveprint").disabled=$("saveonly").disabled=false;
}
async function fresh(){
  say("");mode(null);f.elements.name.value="";f.elements.batch.value="";recall();
  try{f.elements.no.value=(await api("?q=")).next}catch(e){say(e.message)}
  draw();
}
function tab(list){$("make").hidden=list;$("list").hidden=!list;$("tabmake").toggleAttribute("aria-current",!list);$("tablist").toggleAttribute("aria-current",list);if(list)load()}
const short=s=>{const [y,m,d]=s.split("-").map(Number);return d+" "+MONTHS[m-1].slice(0,3)+" "+y};
let asked=0;
async function load(){
  const n=++asked;let r;
  try{r=await api("?q="+encodeURIComponent($("q").value.trim()))}catch(e){if(n===asked)$("count").textContent=e.message;return}
  if(n!==asked)return;
  $("count").textContent=r.total?(r.total>r.rows.length?"Showing the newest "+r.rows.length+" of "+r.total+". Search to find older ones.":r.total+(r.total===1?" certificate":" certificates")):$("q").value.trim()?"Nothing matches this search.":"No certificates saved yet.";
  $("rows").replaceChildren(...r.rows.map(row=>{
    const tr=document.createElement("tr"),td=t=>{const c=document.createElement("td");c.textContent=t||"";tr.append(c);return c};
    td(row.no);td(row.name);td(row.course);td(row.from===row.to?short(row.from):short(row.from)+" to "+short(row.to));
    const st=td(row.status==="valid"?"Valid":"Withdrawn");st.className=row.status==="valid"?"on":"off";if(row.reason)st.title=row.reason;
    const b=(t,fn,c)=>{const e=document.createElement("button");e.type="button";e.textContent=t;e.className=c||"";e.onclick=fn;last.append(e)},last=td("");
    if(row.status==="valid"){b("Open",()=>open(row));b("Withdraw",()=>withdraw(row),"red")}else b("Restore",()=>change(row,"valid"));
    return tr}));
}
function open(row){
  mode(row);say("");
  const v={name:row.name,course:row.course,venue:row.venue,from:row.from,to:row.to,no:row.no,...(row.layout||{})};
  f.elements.suffix.checked=/course$/i.test(row.course);
  for(const k in v)if(f.elements[k])f.elements[k].value=v[k];
  remember(row);tab(false);draw();
}
async function change(row,status,reason){try{await api("","PATCH",{id:row.id,status,reason});for(const [k,t] of saved)if(t===row.token)saved.delete(k);if(editing&&editing.id===row.id)await fresh();await load()}catch(e){$("count").textContent=e.message}}
function withdraw(row){const d=$("dlg");$("dt").textContent="Withdraw "+row.no+", "+row.name+"?";$("reason").value="";d.returnValue="";d.onclose=()=>{if(d.returnValue==="yes")change(row,"withdrawn",$("reason").value.trim())};d.showModal()}
function forget(){try{sessionStorage.removeItem(PW);localStorage.removeItem(PW)}catch(e){}}
function logout(){forget();location.reload()}
async function start(p){
  pw=p;bgUrl=URL.createObjectURL(await api("?art=1"));
  try{sessionStorage.setItem(PW,p)}catch(e){}
  await Promise.all(["400 44px Cinzel","700 12px Cinzel","500 20px Cormorant","600 20px Cormorant","italic 500 20px Cormorant","italic 600 20px Cormorant","700 10px Jakarta"].map(x=>document.fonts.load(x))).catch(()=>{});
  $("login").hidden=true;$("app").hidden=false;tab(false);await fresh();
}
$("login").onsubmit=async e=>{e.preventDefault();const b=$("login").querySelector("button");b.disabled=true;$("loginmsg").textContent="";try{await start($("pw").value);try{localStorage.setItem(WHO,$("who").value.trim())}catch(x){}}catch(x){$("loginmsg").textContent=x.message}b.disabled=false};
f.onsubmit=e=>e.preventDefault();
f.addEventListener("input",()=>{say("");draw();store()});
$("saveprint").onclick=()=>save(true);$("saveonly").onclick=()=>save(false);$("fresh").onclick=fresh;
$("tabmake").onclick=()=>tab(false);$("tablist").onclick=()=>tab(true);$("logout").onclick=logout;
let wait;$("q").oninput=()=>{clearTimeout(wait);wait=setTimeout(load,250)};
let kept="";try{kept=sessionStorage.getItem(PW)||localStorage.getItem(PW)||"";$("who").value=localStorage.getItem(WHO)||""}catch(e){}
if(kept)start(kept).catch(x=>{if(/^wrong/i.test(x.message))forget();$("loginmsg").textContent=x.message});
})();
