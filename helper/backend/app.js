/* Helping Hands: behaviour only. All page content lives in the HTML files. */
(function(){
"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let S;try{S=JSON.parse(localStorage.getItem("hh2"))}catch(e){}
S=Object.assign({in:false,user:null,stars:0,located:false,items:[],gifts:[],notes:[],camps:[],raised:{},status:{},next:null},S||{});
const save=()=>{try{localStorage.setItem("hh2",JSON.stringify(S))}catch(e){}};
const page=location.pathname.split("/").pop()||"index.html";
if(!S.in&&["request.html","crowdfund.html","kyc.html"].includes(page)){S.next=page;save();location.replace("login.html");return}
if(S.in&&page==="login.html"){location.replace("index.html");return}
const go=h=>{location.href=h};
const level=n=>n>=15?"Gold":n>=5?"Silver":n>=1?"Bronze":"New giver";
let tt;function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)}

function sync(){
  $$("[data-show]").forEach(e=>{e.hidden=e.dataset.show==="user"?!S.in:S.in});
  $$("[data-kyc]").forEach(e=>{e.hidden=!(S.in&&(S.user.kyc||"none")===e.dataset.kyc)});
  $$("[data-user-name]").forEach(e=>e.textContent=S.in?S.user.name:"");
  $$("[data-stars]").forEach(e=>e.textContent=S.stars);
  $$("[data-level]").forEach(e=>e.textContent=level(S.stars));
  document.body.classList.toggle("located",S.located);
  const b=$("#loc");if(b){b.textContent=S.located?"Location on: nearest first":"Use my location";b.classList.toggle("primary",!S.located);$("#loc-note").hidden=S.located}
}

/* ---------- feed ---------- */
const feed=$("#feed");
function itemHTML(i){const off=i.kind==="offer";return `<article class="item" data-id="${esc(i.id)}" data-kind="${i.kind}" data-km="${i.km}"><div class="meta"><span class="tag ${i.kind}">${off?"Free to give":"Needs help"}</span><span>${esc(i.cat)}</span><span class="dist">${i.km} km away</span><span>${esc(i.who)}</span></div><h3>${esc(i.title)}</h3><div>${esc(i.desc)}</div><div class="act"><button class="primary" type="button" data-act="${off?"claim":"pledge"}">${off?"Claim this":"I can help"}</button><span class="tag status" hidden></span></div></article>`}
function arrange(){
  if(!feed)return;
  [...feed.children].sort((a,b)=>S.located?a.dataset.km-b.dataset.km:a.dataset.ord-b.dataset.ord).forEach(a=>feed.appendChild(a));
}
function applyStatus(){
  $$("#feed .item").forEach(a=>{const s=S.status[a.dataset.id];if(s){const t=a.querySelector(".status");t.textContent=s;t.hidden=false;a.querySelector("[data-act]").hidden=true}});
}
if(feed){
  S.items.forEach(i=>feed.insertAdjacentHTML("afterbegin",itemHTML(i)));
  [...feed.children].forEach((a,n)=>a.dataset.ord=n);
  applyStatus();arrange();
}

/* ---------- gifts and notes ---------- */
function renderGifts(){
  const box=$("#gifts-list");if(!box)return;
  $("#gifts-section").hidden=!S.gifts.length;
  box.innerHTML=S.gifts.map((g,n)=>{
    const give=g.role==="giving";let body;
    if(give)body=g.stage===0?`<div>Arrange a pick-up in person.</div><div class="act"><button class="primary" type="button" data-g="delivered" data-n="${n}">Mark delivered</button></div>`:`<div>Delivered. You earned a star.</div>${g.noted?"":`<div class="act"><button type="button" data-g="fakenote" data-n="${n}">Preview a thank-you note</button></div>`}`;
    else body=g.stage===0?`<div>Arrange a pick-up in person.</div><div class="act"><button class="primary" type="button" data-g="received" data-n="${n}">I received it</button></div>`:g.noted?`<div>Your thank-you note was sent.</div>`:`<label>Write a thank-you note<textarea id="note${n}" rows="3"></textarea></label><div class="act"><button class="primary" type="button" data-g="sendnote" data-n="${n}">Send thank-you</button></div>`;
    return `<article class="item"><div class="meta"><span class="tag ${give?"":"offer"}">${give?"You are giving":"You are receiving"}</span></div><h3>${esc(g.title)}</h3>${body}</article>`}).join("");
}
function renderNotes(){const b=$("#notes-new");if(b)b.innerHTML=S.notes.map(n=>`<div class="item"><div class="quote">${esc(n.text)}</div><div class="meta">${esc(n.from)} thanked ${esc(n.to)}</div></div>`).join("")}
const gl=$("#gifts-list");
if(gl)gl.addEventListener("click",e=>{
  const b=e.target.closest("button[data-g]");if(!b)return;
  const g=S.gifts[+b.dataset.n];
  switch(b.dataset.g){
  case"delivered":g.stage=1;S.stars++;break;
  case"received":g.stage=1;break;
  case"fakenote":g.noted=1;S.notes.unshift({to:S.in?S.user.name:"Guest donor",text:"Thank you for the "+g.title.toLowerCase()+". It helped a lot.",from:"A neighbour"});toast("A thank-you arrived");break;
  case"sendnote":{const t=$("#note"+b.dataset.n).value.trim();if(!t)return toast("Write a short note first");g.noted=1;S.notes.unshift({to:"your donor",text:t,from:S.user.name});toast("Thank-you sent");break}
  }
  save();sync();renderGifts();renderNotes();
});

/* ---------- home page controls ---------- */
if(feed){
  $("#loc").addEventListener("click",()=>{
    const on=v=>{S.located=v;save();sync();arrange()};
    if(S.located)return on(false);
    if(navigator.geolocation)navigator.geolocation.getCurrentPosition(()=>on(true),()=>{on(true);toast("Location is off. Showing sample distances.")},{timeout:4000});else on(true);
  });
  $$("[data-f]").forEach(b=>b.addEventListener("click",()=>{
    $$("[data-f]").forEach(x=>x.classList.toggle("primary",x===b));
    $$("#feed .item").forEach(a=>a.hidden=b.dataset.f!=="all"&&a.dataset.kind!==b.dataset.f);
  }));
  feed.addEventListener("click",e=>{
    const b=e.target.closest("button[data-act]");if(!b)return;
    const a=b.closest(".item"),id=a.dataset.id,title=a.querySelector("h3").textContent;
    if(b.dataset.act==="claim"&&!S.in){S.next="index.html";save();return go("login.html")}
    S.status[id]=b.dataset.act==="pledge"?"Pledged by you":"Claimed by you";
    S.gifts.push({title,role:b.dataset.act==="pledge"?"giving":"receiving",stage:0});
    save();applyStatus();renderGifts();toast("Done. See My gifts");
  });
  $("#give").addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(e.target);
    const i={id:"u"+Date.now(),kind:"offer",cat:f.get("cat"),who:S.in?S.user.name:"Guest donor",km:0.5,title:f.get("title").trim(),desc:(f.get("desc")||"").trim()||"No extra details."};
    S.items.push(i);save();feed.insertAdjacentHTML("afterbegin",itemHTML(i));
    feed.firstElementChild.dataset.ord=Math.min(...[...feed.children].map(a=>+a.dataset.ord||0))-1;
    e.target.reset();arrange();toast("Posted. It’s now in Near you");
  });
  $$("[data-act=offer]").forEach(b=>b.addEventListener("click",()=>toast("Offer sent (demo)")));
}

/* ---------- login and sign up ---------- */
if(page==="login.html"){
  $$("[data-tab]").forEach(b=>b.addEventListener("click",()=>{
    $$("[data-tab]").forEach(x=>x.classList.toggle("primary",x===b));
    $("#form-in").hidden=b.dataset.tab!=="in";$("#form-up").hidden=b.dataset.tab!=="up";
  }));
  const after=()=>{const n=S.next;S.next=null;save();go(["index.html","request.html","crowdfund.html","kyc.html"].includes(n)?n:"index.html")};
  $("#form-in").addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(e.target),er=e.target.querySelector(".err");
    if(!S.user||S.user.phone!==f.get("phone").trim())return er.textContent="No account found for that phone number. Sign up first.";
    if(f.get("pw").length<6)return er.textContent="Enter your password.";
    S.in=true;save();after();
  });
  $("#form-up").addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(e.target),er=e.target.querySelector(".err");
    if(f.get("pw").length<6)return er.textContent="Use a password of at least 6 characters.";
    S.user={name:f.get("name").trim(),area:f.get("area").trim(),phone:f.get("phone").trim(),kyc:null};S.in=true;save();after();
  });
}

/* ---------- request help ---------- */
const rf=$("#req-form");
if(rf){
  rf.elements.area.value=S.user&&S.user.area||"";
  rf.addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(rf);
    S.items.push({id:"u"+Date.now(),kind:"request",cat:f.get("cat"),who:S.user.name,km:0.5,title:f.get("title").trim(),desc:(f.get("desc")||"").trim()||"No extra details."});
    save();go("index.html");
  });
}

/* ---------- crowdfunding ---------- */
function fundUI(a){
  const goal=+a.dataset.goal,raised=+a.dataset.raised+(S.raised[a.dataset.id]||0),p=Math.min(100,Math.round(raised/goal*100));
  a.querySelector(".bar i").style.width=p+"%";a.querySelector(".bar").setAttribute("aria-valuenow",p);
  a.querySelector(".raised").textContent="₦"+raised.toLocaleString()+" raised of ₦"+goal.toLocaleString();a.querySelector(".pct").textContent=p+"%";
}
const camps=$("#camps-list");
if(camps){
  camps.innerHTML=S.camps.map(c=>`<article class="item" data-id="${esc(c.id)}" data-goal="${c.goal}" data-raised="0"><h3>${esc(c.title)}</h3><div class="meta">by ${esc(c.by)} <span class="tag">In review</span></div><div class="bar" role="progressbar" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"><i style="width:0%"></i></div><div class="meta"><span class="raised"></span><span class="pct"></span></div></article>`).join("");
  $$("article[data-goal]").forEach(fundUI);
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-act=donate]");if(!b)return;
    const a=b.closest("article");S.raised[a.dataset.id]=(S.raised[a.dataset.id]||0)+5000;save();fundUI(a);toast("Thank you. A payment provider would open here");
  });
  $("#approve").addEventListener("click",()=>{S.user.kyc="verified";save();sync()});
  $("#camp-form").addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(e.target),goal=parseInt(String(f.get("goal")).replace(/,/g,""),10);
    if(!goal)return toast("Enter a goal amount in numbers");
    S.camps.unshift({id:"c"+Date.now(),title:f.get("title").trim(),by:S.user.name,goal});save();location.reload();
  });
}

/* ---------- ID verification ---------- */
const kf=$("#kyc-form");
if(kf){
  const IDS={bvn:["BVN","11 digits",/^\d{11}$/],nin:["NIN","11 digits",/^\d{11}$/],passport:["Passport number","6 to 9 letters or numbers",/^[A-Z0-9]{6,9}$/i],dl:["Driver’s licence number","8 to 19 letters or numbers",/^[A-Z0-9]{8,19}$/i],pvc:["Voter’s card number","8 to 19 letters or numbers",/^[A-Z0-9 ]{8,19}$/i]};
  $("#id-type").addEventListener("change",e=>{const a=IDS[e.target.value];$("#id-label").textContent=a[0];$("#id-hint").textContent=a[1]});
  kf.addEventListener("submit",e=>{
    e.preventDefault();const f=new FormData(kf),a=IDS[f.get("type")],er=kf.querySelector(".err");
    if(!a[2].test(String(f.get("num")).trim()))return er.textContent=a[0]+" should be "+a[1]+".";
    S.user.kyc="pending";save();go("crowdfund.html"); /* the ID number and photos are deliberately never stored */
  });
}

/* ---------- log out and first paint ---------- */
$("#logout").addEventListener("click",()=>{S.in=false;save();go("index.html")});
sync();renderGifts();renderNotes();
})();
