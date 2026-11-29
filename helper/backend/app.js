(function(){
const P=document.body.dataset.page;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const DEF=()=>({in:false,user:null,stars:0,located:false,filter:"all",
items:[
{id:1,kind:"request",title:"Warm clothes for two school-age kids",cat:"Clothes",who:"Amaka O.",km:0.8,desc:"Sizes 8 to 10, any warm jackets or sweaters."},
{id:2,kind:"offer",title:"Bag of rice (10 kg), unopened",cat:"Food",who:"Guest donor",km:1.4,desc:"Moving out and can’t take it. Pick-up this weekend."},
{id:3,kind:"request",title:"School shoes, size 38",cat:"Clothes",who:"Tunde A.",km:2.3,desc:"For a secondary school student."},
{id:4,kind:"offer",title:"Baby cot and a box of baby clothes",cat:"Household",who:"Ngozi E.",km:3.1,desc:"Clean and in good shape."},
{id:5,kind:"request",title:"Groceries for a family of five",cat:"Food",who:"Blessing I.",km:4.6,desc:"Staples such as beans, oil or garri would help."}],
barter:[
{id:11,has:"Sewing machine (works well)",wants:"A good second-hand bicycle",who:"Ifeoma",km:1.9},
{id:12,has:"Two dozen eggs weekly",wants:"Help fixing my roof",who:"Samuel",km:3.4}],
funds:[
{id:21,title:"Wheelchair for Mama Joy",by:"Joy’s neighbours",goal:150000,raised:96500},
{id:22,title:"Books for a village library",by:"Reading Circle",goal:80000,raised:21000}],
gifts:[],
notes:[{to:"Dami",text:"The jacket fit my son perfectly and he wore it to school the next morning. Thank you so much.",from:"Amaka O."}]});
let S;try{S=JSON.parse(localStorage.getItem("hh"))}catch(e){}
if(!S||!S.items)S=DEF();
const save=()=>{try{localStorage.setItem("hh",JSON.stringify(S))}catch(e){}};
const level=n=>n>=15?"Gold":n>=5?"Silver":n>=1?"Bronze":"New giver";
const PAGES=["index.html","request.html","crowdfund.html","kyc.html"];
const here=location.pathname.split("/").pop()||"index.html";
if(!S.in&&["request","crowdfund","kyc"].includes(P)){location.replace("login.html?next="+here);return}
if(S.in&&P==="login"){location.replace("index.html");return}
function toast(m){const t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,2600)}
function shell(inner){
  const link=(h,l)=>`<a class="btn" href="${h}" ${here===h?'aria-current="true"':""}>${l}</a>`;
  $("app").innerHTML=`<div class="wrap"><header><div class="top"><a class="logo" href="index.html">Helping Hands</a><div class="me">${S.in?`<span>${esc(S.user.name)}</span><span class="stars" title="Stars you earn for giving">★ ${S.stars} · ${level(S.stars)}</span><button data-act="logout">Log out</button>`:`<a class="btn primary" href="login.html">Log in</a>`}</div></div>
  <nav aria-label="Pages">${link("index.html","Home")}${S.in?link("request.html","Request help")+link("crowdfund.html","Crowdfunding"):""}</nav></header><main>${inner}</main>
  <footer>Prototype with sample data. Items are handed over in person, and exact addresses are shared only after a pledge is accepted.</footer></div><div id="toast" class="toast" hidden></div>`}
const dist=km=>S.located?`<span>${km} km away</span>`:"";
function feed(){
  let l=S.items.filter(i=>S.filter==="all"||i.kind===S.filter);
  if(S.located)l=[...l].sort((a,b)=>a.km-b.km);
  const f=(k,t)=>`<button data-f="${k}" ${S.filter===k?'class="primary"':""}>${t}</button>`;
  return `<div class="row"><button class="${S.located?"":"primary"}" data-act="loc">${S.located?"Location on: nearest first":"Use my location"}</button>${f("all","All")}${f("request","Needs help")}${f("offer","Free to give")}</div>
  ${S.located?"":'<p class="note">Turn on location to see who is close to you. We only show approximate distance, never an exact address.</p>'}
  ${l.map(i=>`<article class="item"><div class="meta"><span class="tag ${i.kind}">${i.kind==="offer"?"Free to give":"Needs help"}</span><span>${esc(i.cat)}</span>${dist(i.km)}<span>${esc(i.who)}</span></div><h3>${esc(i.title)}</h3><div>${esc(i.desc)}</div><div class="act">${i.status?`<span class="tag">${i.status}</span>`:i.kind==="request"?`<button class="primary" data-act="pledge" data-id="${i.id}">I can help</button>`:`<button class="primary" data-act="claim" data-id="${i.id}">Claim this</button>`}</div></article>`).join("")||'<p class="empty">Nothing here yet.</p>'}`}
const gform=()=>`<div class="panel" id="give"><p class="note">${S.in?"Post anything you feel like giving away.":"No account needed to give. Post anything you feel like giving away."}</p>
  <label>What is it?<input id="gt" placeholder="e.g. Two bags of rice"></label>
  <label>Category<select id="gc"><option>Food</option><option>Clothes</option><option>Household</option><option>School</option><option>Other</option></select></label>
  <label>Details<textarea id="gd" rows="3"></textarea></label>
  <label>Your area (shown instead of your address)<input id="ga" placeholder="Neighbourhood or town"></label>
  <button class="primary" data-act="give">Post what I’m giving</button></div>`;
const barter=()=>S.barter.map(b=>`<article class="item"><div class="meta">${dist(b.km)}<span>${esc(b.who)}</span></div><h3>Has: ${esc(b.has)}</h3><div>Wants: ${esc(b.wants)}</div><div class="act"><button class="primary" data-act="offer">Make an offer</button></div></article>`).join("");
function gifts(){return S.gifts.map(g=>{
  const give=g.role==="giving";let body="";
  if(give)body=g.stage===0?`<div>Arrange a pick-up in person.</div><div class="act"><button class="primary" data-act="delivered" data-id="${g.id}">Mark delivered</button></div>`:`<div>Delivered. You earned a star.</div>${g.noted?"":`<div class="act"><button data-act="fakenote" data-id="${g.id}">Preview a thank-you note</button></div>`}`;
  else body=g.stage===0?`<div>Arrange a pick-up in person.</div><div class="act"><button class="primary" data-act="received" data-id="${g.id}">I received it</button></div>`:g.noted?`<div>Your thank-you note was sent.</div>`:`<label>Write a thank-you note<textarea id="n${g.id}" rows="3"></textarea></label><div class="act"><button class="primary" data-act="sendnote" data-id="${g.id}">Send thank-you</button></div>`;
  return `<article class="item"><div class="meta"><span class="tag ${give?"":"offer"}">${give?"You are giving":"You are receiving"}</span></div><h3>${esc(g.title)}</h3>${body}</article>`}).join("")}
const thanks=()=>S.notes.map(n=>`<div class="item"><div class="quote">${esc(n.text)}</div><div class="meta">${esc(n.from)} thanked ${esc(n.to)}</div></div>`).join("");
function home(){
  const cards=`<div class="cards"><a class="card-a" href="#give"><h3>Give something</h3><p>Post what you feel like giving away. No account needed.</p></a>`+(S.in?`<a class="card-a" href="request.html"><h3>Request help</h3><p>Ask for food, clothes or other things you need.</p></a><a class="card-a" href="crowdfund.html"><h3>Crowdfunding</h3><p>Back a campaign or start one. Starting needs ID verification.</p></a>`:`<a class="card-a" href="login.html"><h3>Need help?</h3><p>Log in to request things or use crowdfunding.</p></a>`)+`</div>`;
  shell(`<div class="hero"><h1>${S.in?"Welcome, "+esc(S.user.name.split(" ")[0])+".":"Someone near you needs what you can spare."}</h1><p>Give food, clothes and more, swap things you have for things you need, and say thank you. Giving doesn’t need an account. Asking for help does.</p></div>${cards}
  <h2 class="sec">Near you</h2>${feed()}<h2 class="sec">Give something</h2>${gform()}<h2 class="sec">Barter</h2>${barter()}
  ${S.gifts.length?`<h2 class="sec">My gifts</h2>${gifts()}`:""}<h2 class="sec">Thank-you wall</h2>${thanks()}`)}
function login(){
  const m=S.mode||"in";
  shell(`<div class="hero"><h1>${m==="in"?"Log in":"Create your account"}</h1><p>Only people asking for help need an account. You can also give as a guest from the home page.</p></div>
  <div class="panel"><div class="seg"><button data-m="in" ${m==="in"?'class="primary"':""}>Log in</button><button data-m="up" ${m==="up"?'class="primary"':""}>Sign up</button></div>
  ${m==="up"?'<label>Full name<input id="sn" autocomplete="name"></label><label>Your area<input id="sa" placeholder="Neighbourhood or town"></label>':""}
  <label>Phone number<input id="sp" inputmode="tel" autocomplete="tel"></label>
  <label>Password<input id="pw" type="password" autocomplete="${m==="in"?"current-password":"new-password"}"></label><div class="err" id="er" role="alert"></div>
  <button class="primary" data-act="${m==="in"?"login":"signup"}">${m==="in"?"Log in":"Create account"}</button>
  <p class="meta" style="margin-top:14px">Prototype: passwords aren’t stored or checked. A real site needs a secure backend for login.</p></div>`)}
function request(){shell(`<div class="hero"><h1>Request help</h1><p>Tell people what you need. Your exact address stays private until you accept a pledge.</p></div>
  <div class="panel"><label>What do you need?<input id="rt"></label>
  <label>Category<select id="rc"><option>Food</option><option>Clothes</option><option>Household</option><option>School</option><option>Other</option></select></label>
  <label>Details<textarea id="rd" rows="3"></textarea></label><label>Your area<input id="ra" value="${esc(S.user.area||"")}"></label>
  <button class="primary" data-act="req">Post request</button></div>`)}
function crowdfund(){
  const k=S.user.kyc;
  const banner=k==="verified"?'<p class="note">Your ID is verified. You can start a campaign.</p>':k==="pending"?'<p class="note">Your ID is under review. <button data-act="approve">Demo: approve now</button></p>':'<p class="note">To start a campaign you must verify your identity first. <a class="btn primary" href="kyc.html">Verify my ID</a></p>';
  const form=k==="verified"?`<h2 class="sec">Start a campaign</h2><div class="panel"><label>Campaign title<input id="ft"></label><label>Goal (₦)<input id="fg" inputmode="numeric"></label><label>Your story<textarea id="fs" rows="4"></textarea></label><button class="primary" data-act="camp">Submit for review</button></div>`:"";
  shell(`<div class="hero"><h1>Crowdfunding</h1></div>${banner}`+S.funds.map(f=>{const p=Math.min(100,Math.round(f.raised/f.goal*100));return `<article class="item"><h3>${esc(f.title)}</h3><div class="meta">by ${esc(f.by)} ${f.review?'<span class="tag">In review</span>':""}</div><div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div><div class="meta"><span>₦${f.raised.toLocaleString()} raised of ₦${f.goal.toLocaleString()}</span><span>${p}%</span></div>${f.review?"":`<div class="act"><button class="primary" data-act="donate" data-id="${f.id}">Give ₦5,000</button></div>`}</article>`}).join("")+form)}
const IDS={bvn:["BVN","11 digits",/^\d{11}$/],nin:["NIN","11 digits",/^\d{11}$/],passport:["Passport number","6 to 9 letters or numbers",/^[A-Z0-9]{6,9}$/i],dl:["Driver’s licence number","8 to 19 letters or numbers",/^[A-Z0-9]{8,19}$/i],pvc:["Voter’s card number","8 to 19 letters or numbers",/^[A-Z0-9 ]{8,19}$/i]};
function kyc(){
  const k=S.user.kyc;
  if(k)return shell(`<div class="hero"><h1>Verify your ID</h1></div><div class="panel"><p class="note">${k==="verified"?"Your ID is verified.":"Your ID is under review."}</p><a class="btn primary" href="crowdfund.html">Go to crowdfunding</a></div>`);
  shell(`<div class="hero"><h1>Verify your ID</h1><p>Required to start a crowdfunding campaign. It protects donors from fraud.</p></div>
  <div class="panel"><label>ID type<select id="it">${Object.entries(IDS).map(([v,a])=>`<option value="${v}">${a[0]}</option>`).join("")}</select></label>
  <label><span id="il">BVN</span><input id="in" inputmode="text" autocomplete="off"><small id="ih" class="meta">11 digits</small></label>
  <label>Full name as on the ID<input id="kn"></label><label>Date of birth<input id="kd" type="date"></label>
  <label>Photo of your ID<input id="kf" type="file" accept="image/*,application/pdf"></label>
  <label>Selfie<input id="ks" type="file" accept="image/*" capture="user"></label>
  <label class="check"><input type="checkbox" id="kc"><span>I agree to my ID being checked by a verification provider.</span></label><div class="err" id="er" role="alert"></div>
  <button class="primary" data-act="kyc">Submit for verification</button>
  <p class="meta" style="margin-top:14px">Prototype: nothing is sent or saved. On a real site, ID details go straight to a secure server and a licensed verification provider, never into browser storage.</p></div>`)}
const V={home,login,request,crowdfund,kyc};V[P]();
document.addEventListener("change",e=>{if(e.target.id==="it"){const a=IDS[e.target.value];$("il").textContent=a[0];$("ih").textContent=a[1]}});
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const d=b.dataset,id=+d.id,val=i=>$(i)?$(i).value.trim():"",err=m=>{$("er").textContent=m};
  if(d.f){S.filter=d.f;save();return V[P]()}
  if(d.m){S.mode=d.m;return V[P]()}
  const it=S.items.find(i=>i.id===id),g=S.gifts.find(x=>x.id===id);
  switch(d.act){
  case"logout":S.in=false;save();location.href="index.html";break;
  case"loc":{const on=()=>{S.located=true;save();V[P]()};
    if(S.located){S.located=false;save();return V[P]()}
    if(navigator.geolocation)navigator.geolocation.getCurrentPosition(on,()=>{on();toast("Location is off. Showing sample distances.")},{timeout:4000});else on();break}
  case"signup":{if(!val("sn")||!val("sp"))return err("Name and phone number are needed.");if(val("pw").length<6)return err("Use a password of at least 6 characters.");
    S.user={name:val("sn"),phone:val("sp"),area:val("sa"),kyc:null};S.in=true;save();location.href=nextPage();break}
  case"login":{if(!S.user||S.user.phone!==val("sp"))return err("No account found for that phone number. Sign up first.");if(val("pw").length<6)return err("Enter your password.");
    S.in=true;save();location.href=nextPage();break}
  case"give":{if(!val("gt"))return toast("Please say what it is");
    S.items.unshift({id:Date.now(),kind:"offer",title:val("gt"),cat:$("gc").value,who:S.in?S.user.name:"Guest donor",km:0.5,desc:val("gd")||"No extra details."});save();V[P]();toast("Posted");break}
  case"req":{if(!val("rt"))return toast("Please say what you need");
    S.items.unshift({id:Date.now(),kind:"request",title:val("rt"),cat:$("rc").value,who:S.user.name,km:0.5,desc:val("rd")||"No extra details."});save();location.href="index.html";break}
  case"pledge":it.status="Pledged by you";S.gifts.push({id:it.id,title:it.title,role:"giving",stage:0});save();V[P]();toast("Pledged. See My gifts");break;
  case"claim":if(!S.in){location.href="login.html?next=index.html";return}it.status="Claimed by you";S.gifts.push({id:it.id,title:it.title,role:"receiving",stage:0});save();V[P]();toast("Claimed. See My gifts");break;
  case"delivered":g.stage=1;S.stars++;save();V[P]();break;
  case"fakenote":g.noted=1;S.notes.unshift({to:S.in?S.user.name:"Guest donor",text:"Thank you for the "+g.title.toLowerCase()+". It helped a lot.",from:"A neighbour"});save();V[P]();toast("A thank-you arrived");break;
  case"received":g.stage=1;save();V[P]();break;
  case"sendnote":{const t=val("n"+id);if(!t)return toast("Write a short note first");g.noted=1;S.notes.unshift({to:"your donor",text:t,from:S.user.name});save();V[P]();toast("Thank-you sent");break}
  case"offer":toast("Offer sent (demo)");break;
  case"donate":{const f=S.funds.find(x=>x.id===id);f.raised+=5000;save();V[P]();toast("Thank you. A payment provider would open here");break}
  case"camp":{const goal=parseInt(val("fg").replace(/,/g,""),10);if(!val("ft")||!goal)return toast("Add a title and a goal amount");
    S.funds.unshift({id:Date.now(),title:val("ft"),by:S.user.name,goal,raised:0,review:true});save();V[P]();toast("Submitted for review");break}
  case"approve":S.user.kyc="verified";save();V[P]();break;
  case"kyc":{const a=IDS[$("it").value];
    if(!a[2].test(val("in")))return err(a[0]+" should be "+a[1]+".");
    if(!val("kn")||!val("kd"))return err("Enter your full name and date of birth.");
    if(!$("kf").files.length||!$("ks").files.length)return err("Add a photo of your ID and a selfie.");
    if(!$("kc").checked)return err("Please agree to the ID check.");
    S.user.kyc="pending";save();location.href="crowdfund.html";break}
  }});
function nextPage(){const n=new URLSearchParams(location.search).get("next");return PAGES.includes(n)?n:"index.html"}
})();
