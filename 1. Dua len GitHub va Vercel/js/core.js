/* Tiện ích, lưu trữ, âm thanh, sân khấu vẽ */
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
const rnd=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[ri(0,a.length-1)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t, dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const TAU=Math.PI*2;
const noTone=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
const norm=s=>noTone(s).toLowerCase();
const E={io:p=>p<.5?2*p*p:1-2*(1-p)*(1-p),out:p=>1-Math.pow(1-p,3),in:p=>p*p,lin:p=>p,back:p=>1+2.7*Math.pow(p-1,3)+1.7*Math.pow(p-1,2),
  bounce:p=>{const n=7.5625,d=2.75;return p<1/d?n*p*p:p<2/d?n*(p-=1.5/d)*p+.75:p<2.5/d?n*(p-=2.25/d)*p+.9375:n*(p-=2.625/d)*p+.984375}};

/* ---------- Lưu trữ: trên máy + đồng bộ theo tài khoản nếu có ---------- */
const DEF={bank:[],scores:[],fav:[],rosters:{},cfg:{sound:true,name:'',lop:'',to:'',teams:['Đội Sóc Xanh','Đội Chuông Vàng','Đội Sao Biển','Đội Cầu Vồng'],n:8,time:20,set:'Tin học',roster:'',list:''},sorts:[],orders:[],seen:{}};
const Store={
  d:{},ts:{},sv:{},tm:{},ns:'',db:null,uid:null,
  key(k,ns=this.ns){return 'gocht_'+(ns?'tk.'+ns+'.':'')+k},
  read(k,ns=this.ns){try{return JSON.parse(localStorage.getItem(this.key(k,ns)))}catch(e){return null}},
  load(){for(const k in DEF){const v=this.read(k);this.d[k]=v&&v.v!==undefined?v.v:structuredClone(DEF[k]);this.ts[k]=v?.t||0;this.sv[k]=v?.s||0}this.fix()},
  fix(){this.d.cfg={...structuredClone(DEF.cfg),...this.d.cfg}},
  put(k,t){this.ts[k]=t;try{localStorage.setItem(this.key(k),JSON.stringify({t,s:this.sv[k]||0,v:this.d[k]}))}catch(e){toast('Trình duyệt không cho lưu dữ liệu trên máy này.')}},
  save(k){this.put(k,Date.now());clearTimeout(this.tm[k]);this.tm[k]=setTimeout(()=>this.push(k),900);App.badge()},
  async flush(){for(const k in this.tm)if(this.tm[k]){clearTimeout(this.tm[k]);this.tm[k]=0;await this.push(k)}},
  async push(k){this.tm[k]=0;if(Auth.remote){if(Auth.user)await Auth.push(k);return}await this.docPut(this.doc(k),this.ts[k],this.d[k])},
  /* đổi sang dữ liệu của tài khoản khác */
  async swap(ns){await this.flush();this.ns=ns;this.load();App.badge()},
  /* bản xem trong Claude: sao lưu theo tài khoản Claude của người mở trang */
  doc(k,ns=this.ns){return (ns?'tk-'+ns+'-':'')+k},
  async docPut(name,t,val){if(!this.db)return;try{const s=JSON.stringify(val),P=60000,n=Math.max(1,Math.ceil(s.length/P)),c=`data/users/${this.uid}`;
      for(let i=0;i<n;i++)await this.db.doc(`${c}/${name}-${i}`).set({t,n,s:s.slice(i*P,(i+1)*P)})}catch(e){console.warn('sync',name,e?.message)}},
  async docGet(name){if(!this.db)return null;try{const g=i=>this.db.doc(`data/users/${this.uid}/${name}-${i}`).get(),a=await g(0);if(!a.exists)return a.metadata?.fromCache?null:{t:0};const f=a.data(),r=await Promise.all(Array.from({length:f.n-1},(_,i)=>g(i+1)));
      return r.every(x=>x.exists&&x.data().t===f.t)?{t:f.t,v:JSON.parse([f.s,...r.map(x=>x.data().s)].join(''))}:null}catch(e){console.warn('sync',name,e?.message);return null}},
  async docDel(name){if(!this.db)return;for(let i=0;i<12;i++)try{const r=this.db.doc(`data/users/${this.uid}/${name}-${i}`),a=await r.get();if(!a.exists)break;await r.delete()}catch(e){break}},
  async pullDocs(){if(!this.db)return;const ns=this.ns;let ch=false;for(const k in DEF){const f=await this.docGet(this.doc(k,ns));if(this.ns!==ns)return;if(!f)continue;if(f.t>this.ts[k]){this.d[k]=f.v;this.put(k,f.t);ch=true}else if(f.t<this.ts[k])this.docPut(this.doc(k,ns),this.ts[k],this.d[k])}
    if(ch){this.fix();App.badge();if(!App.run&&!['bank','acc'].includes(App.view))App.go(App.view,App.arg,true)}},
  async connect(){try{if(Auth.remote||!window.claude?.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;this.uid=id;this.db=db;await Auth.syncUsers();await this.pullDocs()}catch(e){console.warn('sync',e?.message)}}
};
const D=Store.d;
const idb={ // ảnh, tranh vẽ: chỉ giữ trên máy
  open(){return new Promise((r,j)=>{const q=indexedDB.open('gocht',1);q.onupgradeneeded=()=>q.result.createObjectStore('pic',{keyPath:'id'});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})},
  async tx(m,f){const d=await this.open();return new Promise((r,j)=>{const t=d.transaction('pic',m),q=f(t.objectStore('pic'));t.oncomplete=()=>r(q.result);t.onerror=()=>j(t.error)})},
  all(){return this.tx('readonly',s=>s.getAll())},add(o){o.u??=Auth.user?.u||'';return this.tx('readwrite',s=>s.put(o))},del(id){return this.tx('readwrite',s=>s.delete(id))}
};
const Code={ // mã chia sẻ dạng chữ
  enc:(p,o)=>p+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/=+$/,''),
  dec:s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))))
};
async function saveFile(name,data){
  if(!window.claude?.use){ // chạy như tệp HTML riêng
    const b=data instanceof Blob?data:new Blob([data],{type:'text/plain'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();return true}
  try{const d=await claude.use('downloads');if(!d)throw 0;await d.save({filename:name,data});return true}
  catch(e){toast('Chưa lưu được tệp trên thiết bị này.');return false}
}
async function copyText(t,msg='Đã chép!'){try{await navigator.clipboard.writeText(t);toast(msg)}catch(e){modal(`<h3>Cô chép nội dung này nhé</h3><textarea class="in mono" rows="6" readonly>${esc(t)}</textarea>`,[['Xong',1]]).el.querySelector('textarea').select()}}

/* ---------- Thông báo, hộp thoại ---------- */
function toast(m){const b=$('#toast');b.textContent=m;b.className='on';clearTimeout(toast.t);toast.t=setTimeout(()=>b.className='',2800)}
function modal(html,btns=[['Đóng',0]],cls=''){
  let res;const p=new Promise(r=>res=r);
  const m=el(`<div class="modal"><div class="box ${cls}" role="dialog" aria-modal="true"><div class="mb">${html}</div><div class="mf"></div></div></div>`);
  const close=v=>{m.remove();document.removeEventListener('keydown',k);res(v)};
  const k=e=>{if(e.key==='Escape')close(null)};document.addEventListener('keydown',k);
  btns.forEach(([t,v,c],i)=>{const b=el(`<button class="btn ${c||(i===btns.length-1?'pri':'sec')}">${t}</button>`);b.onclick=()=>close(v);$('.mf',m).append(b)});
  (document.fullscreenElement||document.body).append(m);setTimeout(()=>$('.mf .btn:last-child',m)?.focus(),30);
  p.el=m;p.close=close;return p;
}
const ask=(t,yes='Đồng ý')=>modal(`<p class="big">${t}</p>`,[['Không',false],[yes,true]]);

/* ---------- Âm thanh ---------- */
const Snd={
  c:null,
  tone(f,t=0,d=.15,type='sine',v=.16,f2){if(!D.cfg.sound)return;try{
    const c=this.c||=new (window.AudioContext||window.webkitAudioContext)();if(c.state==='suspended')c.resume();
    const o=c.createOscillator(),g=c.createGain(),s=c.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(c.destination);o.start(s);o.stop(s+d+.03)}catch(e){}},
  noise(d=.2,v=.2,hp=700){if(!D.cfg.sound)return;try{const c=this.c||=new (window.AudioContext||window.webkitAudioContext)();
    const b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;
    const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hp;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(c.destination);s.start()}catch(e){}},
  ok(){[523,659,784].forEach((f,i)=>this.tone(f,i*.08,.2,'triangle',.2))},
  no(){this.tone(220,0,.18,'sawtooth',.09,150);this.tone(160,.16,.25,'sawtooth',.09,110)},
  tick(){this.tone(880,0,.05,'square',.04)},click(){this.tone(620,0,.06,'triangle',.09)},
  pop(){this.tone(500,0,.1,'sine',.22,1300);this.noise(.07,.12)},whoosh(){this.noise(.25,.12,1500)},boom(){this.tone(130,0,.45,'sawtooth',.2,38);this.noise(.45,.3,80)},
  bell(){[880,1760,2637].forEach((f,i)=>this.tone(f,0,1.1-i*.25,'sine',.14/(i+1)))},coin(){this.tone(988,0,.08,'square',.06);this.tone(1319,.08,.25,'square',.06)},
  drum(){for(let i=0;i<10;i++)this.tone(140,i*.07,.06,'triangle',.1)},
  win(){[523,659,784,1047,784,1047].forEach((f,i)=>this.tone(f,i*.12,.28,'triangle',.18))}
};

/* ---------- Vẽ ---------- */
const FT='"Baloo 2","Segoe UI",system-ui,sans-serif', EM='"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
const COL=['#6d28d9','#f59e0b','#0891b2','#e11d48'], COL2=['#8b5cf6','#fbbf24','#22d3ee','#fb7185'], LET='ABCD';
const Img={c:{},get(id){let i=this.c[id];if(!i){i=this.c[id]=new Image();i.src=ASSET(id)}return i}};
const ASSET=id=>(window.INLINE_IMG?.[id])||`img/${id}.jpg`;
const G={
  em(g,ch,x,y,s,rot=0,fx=1){g.save();g.translate(x,y);if(rot)g.rotate(rot);if(fx!==1)g.scale(fx,1);g.font=`${s}px ${EM}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(ch,0,s*.06);g.restore()},
  rr(g,x,y,w,h,r,f,st,lw=2){g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}},
  ci(g,x,y,r,f,st,lw=2){g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);if(f){g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}},
  el(g,x,y,a,b,f,rot=0){g.beginPath();g.ellipse(x,y,Math.max(0,a),Math.max(0,b),rot,0,TAU);g.fillStyle=f;g.fill()},
  poly(g,p,f,st,lw=2){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(f){g.closePath();g.fillStyle=f;g.fill()}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke()}},
  lg(g,x0,y0,x1,y1,...c){const l=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>l.addColorStop(i/(c.length-1),k));return l},
  fit(g,str,w,size,min,lines){str=String(str);const words=str.split(/\s+/);let s=size,L;
    for(;;s-=1){g.font=`700 ${s}px ${FT}`;L=[''];let bad=false;
      for(const k of words){if(g.measureText(k).width>w)bad=true;const t=L[L.length-1]?L[L.length-1]+' '+k:k;if(g.measureText(t).width<=w||!L[L.length-1])L[L.length-1]=t;else L.push(k)}
      if((L.length<=lines&&!bad)||s<=min)break}
    if(L.length>lines){L=L.slice(0,lines);L[lines-1]+='…'}
    return {s,L}},
  tx(g,str,x,y,{w=300,s=18,min=11,n=1,c='#2b0b63',al='center',st,sw=4}={}){
    const f=this.fit(g,str,w,s,min,n);g.textAlign=al;g.textBaseline='middle';const lh=f.s*1.12,y0=y-(f.L.length-1)*lh/2;
    f.L.forEach((l,i)=>{if(st){g.strokeStyle=st;g.lineWidth=sw;g.lineJoin='round';g.strokeText(l,x,y0+i*lh+f.s*.06)}g.fillStyle=c;g.fillText(l,x,y0+i*lh+f.s*.06)});return f.L.length*lh},
  tag(g,t,x,y,w,{col='#6d28d9',s=17,n=2,bg='#fff'}={}){const f=this.fit(g,t,w-16,s,12,n),h=f.L.length*f.s*1.12+12,tw=Math.max(...f.L.map(l=>g.measureText(l).width))+22;
    g.save();g.shadowColor='#0003';g.shadowBlur=6;g.shadowOffsetY=2;this.rr(g,x-tw/2,y-h/2,tw,h,12,bg);g.restore();this.rr(g,x-tw/2,y-h/2,tw,h,12,null,col,2.5);this.tx(g,t,x,y,{w:w-16,s,min:12,n});return h},
  star(g,x,y,r,f,rot=0,n=5){g.beginPath();for(let i=0;i<n*2;i++){const a=rot-Math.PI/2+i*Math.PI/n,q=i%2?r*.46:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fillStyle=f;g.fill()},
  target(g,x,y,r){[['#7c2d12',1.1],['#e11d48',1],['#fff',.82],['#2563eb',.64],['#fff',.46],['#e11d48',.3],['#facc15',.13]].forEach(([c,k])=>this.ci(g,x,y,r*k,c))},
  cloud(g,x,y,s,c='#fff'){g.fillStyle=c;g.beginPath();[[0,0,1],[-.9,.25,.65],[.9,.25,.7],[-.4,-.35,.7],[.45,-.3,.6]].forEach(([a,b,r])=>{g.moveTo(x+a*s+r*s*.62,y+b*s);g.arc(x+a*s,y+b*s,r*s*.62,0,TAU)});g.rect(x-s*1.1,y+s*.1,s*2.25,s*.52);g.fill()},
  chest(g,x,y,s,open=0,gold=true){g.save();g.translate(x,y);const w=s,h=s*.5;
    if(open>0&&gold){this.el(g,0,-h*.1,w*.42,h*.42,'#fde047');for(let i=0;i<7;i++)this.ci(g,(i-3)*w*.12,-h*.22-(i%2)*4,w*.07,'#facc15','#b45309',1.5)}
    this.rr(g,-w/2,0,w,h,6,this.lg(g,0,0,0,h,'#b45309','#7c2d12'),'#451a03',2.5);
    [-.36,.24].forEach(k=>this.rr(g,k*w,0,w*.12,h,1,'#fbbf24'));
    g.save();g.translate(-w/2,0);g.rotate(-open*1.1);g.beginPath();g.moveTo(0,0);g.lineTo(0,-h*.35);g.quadraticCurveTo(w/2,-h*1.05,w,-h*.35);g.lineTo(w,0);g.closePath();g.fillStyle=this.lg(g,0,-h,0,0,'#d97706','#92400e');g.fill();g.strokeStyle='#451a03';g.lineWidth=2.5;g.stroke();g.restore();
    this.rr(g,-w*.07,-h*.08,w*.14,h*.3,3,'#fde68a','#78350f',2);g.restore()},
  gift(g,x,y,s,c,open=0,r=0){g.save();g.translate(x,y);g.rotate(r);this.rr(g,-s/2,-s*.3,s,s*.8,6,c,'#0003',2);this.rr(g,-s*.09,-s*.3,s*.18,s*.8,0,'#fde047');
    g.save();g.translate(0,-open*s*.8);g.rotate(open*.5);this.rr(g,-s*.56,-s*.5,s*1.12,s*.25,6,c,'#0004',2);this.rr(g,-s*.09,-s*.5,s*.18,s*.25,0,'#fde047');
    [-1,1].forEach(k=>this.el(g,k*s*.15,-s*.58,s*.17,s*.09,'#facc15',k*.5));g.restore();g.restore()},
  person(g,x,y,s,shirt='#2563eb',hair='#3b1d0a',{arm=0,leg=0,face=1}={}){g.save();g.translate(x,y);g.scale(face,1);g.lineCap='round';
    g.strokeStyle='#1e3a5f';g.lineWidth=s*.13;[[-1],[1]].forEach(([k])=>{g.beginPath();g.moveTo(k*s*.08,-s*.38);g.lineTo(k*s*.1+Math.sin(leg)*k*s*.2,0);g.stroke()});
    this.rr(g,-s*.19,-s*.78,s*.38,s*.46,s*.12,shirt);
    g.strokeStyle='#f2c19b';g.lineWidth=s*.1;[-1,1].forEach(k=>{g.beginPath();g.moveTo(k*s*.18,-s*.68);g.lineTo(k*s*.36+(arm>0?-k*s*.02:0),-s*(.45+arm*.6));g.stroke()});
    this.ci(g,0,-s*1.02,s*.26,'#f8cfae');g.beginPath();g.arc(0,-s*1.07,s*.27,Math.PI*1.02,TAU*.99);g.fillStyle=hair;g.fill();
    [-1,1].forEach(k=>this.ci(g,k*s*.09,-s*1,s*.034,'#1f1235'));g.beginPath();g.arc(0,-s*.95,s*.09,.25,Math.PI-.25);g.strokeStyle='#b4534a';g.lineWidth=s*.03;g.stroke();g.restore()}
};
/* Phông nền */
const BG={
  sky(g,W,H,t,a='#4cb8ff',b='#d9f3ff'){g.fillStyle=G.lg(g,0,0,0,H,a,b);g.fillRect(0,0,W,H);for(let i=0;i<5;i++){const s=H*(.05+.025*(i%3)),x=((i*W*.27+t*(6+i*3))%(W+s*6))-s*3;G.cloud(g,x,H*(.1+.09*((i*2)%4)),s,'#ffffffd9')}},
  hill(g,W,H,y,c,k=1,ph=0){g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,y+Math.sin(x/W*TAU*k+ph)*H*.035);g.lineTo(W,H);g.fillStyle=c;g.fill()},
  meadow(g,W,H,t){this.sky(g,W,H,t);this.hill(g,W,H,H*.55,'#8fd694',1.2,1);this.hill(g,W,H,H*.64,'#5cbf62',.9,3);this.hill(g,W,H,H*.74,'#3f9f4a',1.4,0);for(let i=0;i<16;i++)G.em(g,'🌼🌷🌱🌼'.match(/./gu)[i%4],(i*W*.137)%W,H*(.8+.17*((i*7)%5)/5),H*.04)},
  night(g,W,H,t){g.fillStyle=G.lg(g,0,0,0,H,'#0b1040','#27307e','#7a5bb5');g.fillRect(0,0,W,H);for(let i=0;i<70;i++)G.ci(g,(i*97.3)%W,(i*53.7)%(H*.8),.7+(i%3)*.5+.5*Math.sin(t*2+i),'#fff');G.ci(g,W*.9,H*.16,H*.07,'#fef3c7');G.ci(g,W*.9-H*.03,H*.145,H*.062,'#141a55');this.hill(g,W,H,H*.86,'#131a3f',1.1,2)},
  pond(g,W,H,t){g.fillStyle=G.lg(g,0,0,0,H,'#5ec7d8','#1b86a8','#0f5f83');g.fillRect(0,0,W,H);g.strokeStyle='#ffffff30';g.lineWidth=2;for(let i=0;i<14;i++){const y=(i+.5)*H/14,x=(i*131+t*12)%(W+80)-40;g.beginPath();g.ellipse(x,y,34,5,0,0,Math.PI);g.stroke()}},
  mine(g,W,H){g.fillStyle=G.lg(g,0,0,0,H,'#4a2f1b','#2b1a10');g.fillRect(0,0,W,H);for(let i=0;i<40;i++)G.el(g,(i*173)%W,H*.28+((i*97)%(H*.72)),14+i%5*6,9+i%4*4,i%2?'#5e3c22':'#3a2415',i);g.fillStyle='#8b5e34';g.fillRect(0,H*.2,W,H*.025);[.04,.96].forEach(k=>G.rr(g,k*W-9,0,18,H,3,'#7a4f2a'));G.em(g,'🏮',W*.13,H*.1,H*.09);G.em(g,'🏮',W*.87,H*.1,H*.09)},
  beach(g,W,H,t){this.sky(g,W,H,t);g.fillStyle=G.lg(g,0,H*.3,0,H*.55,'#0ea5c6','#7fe3e6');g.fillRect(0,H*.32,W,H*.25);g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.5);for(let x=0;x<=W+20;x+=20)g.lineTo(x,H*.5+Math.sin(x/60+t*1.4)*5);g.lineTo(W,H);g.fillStyle=G.lg(g,0,H*.5,0,H,'#ffe9b0','#f0c674');g.fill();G.em(g,'🌴',W*.06,H*.34,H*.38);G.em(g,'⛵',(W*.3+t*8)%(W*1.1),H*.33,H*.09)},
  snow(g,W,H,t){g.fillStyle=G.lg(g,0,0,0,H,'#f6b98a','#f7d6c8','#9fd3ea');g.fillRect(0,0,W,H);G.poly(g,[[0,H*.5],[W*.14,H*.24],[W*.27,H*.45],[W*.42,H*.2],[W*.6,H*.46],[W*.78,H*.22],[W,H*.5]],'#c9dff0');g.fillStyle=G.lg(g,0,H*.44,0,H,'#4aa3cc','#175a86');g.fillRect(0,H*.44,W,H);g.strokeStyle='#ffffff38';g.lineWidth=2;for(let i=0;i<10;i++){g.beginPath();g.ellipse((i*157+t*10)%(W+80)-40,H*(.5+i*.05),40,4,0,0,Math.PI);g.stroke()}},
  fair(g,W,H,t){g.fillStyle=G.lg(g,0,0,0,H,'#2a1463','#6b2c91','#c2558d');g.fillRect(0,0,W,H);for(let i=0;i<9;i++){const x=(i+.5)*W/9;G.poly(g,[[x-W/18,0],[x+W/18,0],[x,H*.09]],['#f43f5e','#facc15','#22c55e','#38bdf8'][i%4])}for(let i=0;i<18;i++){G.ci(g,(i+.5)*W/18,H*.13+Math.sin(i)*4,4,Math.sin(t*4+i)>0?'#fff3b0':'#f59e0b')}g.fillStyle='#4a1f5e';g.fillRect(0,H*.88,W,H)},
  gym(g,W,H){g.fillStyle=G.lg(g,0,0,0,H,'#ffe2b8','#ffc98b');g.fillRect(0,0,W,H);for(let i=0;i<5;i++)G.rr(g,W*(.06+i*.19),H*.06,W*.13,H*.26,6,'#bde3f7','#fff',4);g.fillStyle='#d98d45';g.fillRect(0,H*.8,W,H);g.strokeStyle='#b96f2c';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(W*i/8,H*.8);g.lineTo(W*(i/8*1.5-.25),H);g.stroke()}},
  space(g,W,H,t){g.fillStyle=G.lg(g,0,0,W,H,'#070b2b','#1b1454','#3b1d6e');g.fillRect(0,0,W,H);for(let i=0;i<90;i++)G.ci(g,((i*97.3-t*(3+i%4*3))%W+W)%W,(i*61.7)%H,.6+(i%4)*.45,'#fff');G.em(g,'🌍',W*.09,H*.2,H*.2);G.em(g,'🪐',W*.9,H*.24,H*.16);G.em(g,'🌕',W*.82,H*.9,H*.2)},
  purple(g,W,H,t){g.fillStyle=G.lg(g,0,0,W,H,'#4c1d95','#7e22ce','#c026d3');g.fillRect(0,0,W,H);g.save();g.translate(W/2,H*1.05);for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle='#ffffff0f';g.beginPath();g.moveTo(0,0);g.arc(0,0,W,t*.05,t*.05+.24);g.fill()}g.restore()},
  arena(g,W,H,t){g.fillStyle=G.lg(g,0,0,0,H,'#0d1240','#1c2a78','#3d1f78');g.fillRect(0,0,W,H);g.strokeStyle='#4cc9f055';g.lineWidth=2;for(let i=-10;i<=10;i++){g.beginPath();g.moveTo(W/2+i*W*.04,H*.62);g.lineTo(W/2+i*W*.17,H);g.stroke()}for(let i=0;i<6;i++){const y=H*.62+H*.38*((i+t*.25%1)/6)**1.6;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}for(let i=0;i<9;i++)G.rr(g,W*(i/9)+6,H*.07,W/9-12,H*.12,5,Math.sin(t*2+i)>0?'#2dd4ff33':'#ff4d9a33')}
};

class Stage{
  constructor(host,{h=.5,min=300,max=480,vh=0}={}){
    this.o={h,min,max,vh};this.box=el('<div class="stage"><canvas tabindex="0" aria-label="Màn chơi"></canvas></div>');host.append(this.box);
    this.cv=$('canvas',this.box);this.g=this.cv.getContext('2d');this.t=0;this.tws=new Set;this.ps=[];this.sc={};this.paused=false;this.dead=false;this.shake=0;this.mx=0;this.my=0;
    this.fit();this.ro=new ResizeObserver(()=>this.fit());this.ro.observe(this.box);
    const pt=e=>{const r=this.cv.getBoundingClientRect();this.mx=(e.clientX-r.left)*this.W/r.width;this.my=(e.clientY-r.top)*this.H/r.height};
    this.cv.addEventListener('pointerdown',e=>{pt(e);e.preventDefault();this.cv.focus({preventScroll:true});try{this.cv.setPointerCapture(e.pointerId)}catch(_){}this.held=true;if(!this.paused)this.sc.down?.(this.mx,this.my)});
    this.cv.addEventListener('pointermove',e=>{pt(e);if(!this.paused)this.sc.move?.(this.mx,this.my,this.held)});
    ['pointerup','pointercancel'].forEach(k=>this.cv.addEventListener(k,()=>{this.held=false;this.sc.up?.()}));
    let last=performance.now();const loop=n=>{if(this.dead)return;const dt=Math.min(.05,(n-last)/1000)*(window.SPEED||1);last=n;try{if(!this.paused)this.step(dt);this.draw()}catch(e){if(!this.warned){this.warned=1;console.error('stage',e?.stack||e)}}this.raf=requestAnimationFrame(loop)};this.raf=requestAnimationFrame(loop);
  }
  fit(){const w=this.box.clientWidth||800,fs=!!document.fullscreenElement,vh=this.o.vh,mx=vh?Math.max(190,innerHeight*vh):fs?Math.max(this.o.max,innerHeight*.72):Math.max(this.o.min,Math.min(this.o.max,innerHeight-190)),H=Math.min(mx,Math.max(this.o.min,w*(w<560?(vh?.62:.95):this.o.h)));const d=Math.min(2,devicePixelRatio||1);
    const ow=this.W,oh=this.H;this.W=w;this.H=H;this.k=clamp(Math.min(w/900,H/420),.55,1.6);this.cv.width=w*d;this.cv.height=H*d;this.cv.style.height=H+'px';this.d=d;if(ow&&(ow!==w||oh!==H))this.sc.resize?.(w/ow,H/oh)}
  step(dt){this.t+=dt;this.sc.update?.(dt,this.t);for(const w of [...this.tws]){w.e+=dt;const p=Math.min(1,w.e/w.d);w.f(w.z(p));if(p>=1){this.tws.delete(w);w.r()}}
    this.shake=Math.max(0,this.shake-dt*24);for(const p of this.ps){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.gr*dt;p.a-=dt/p.life;p.r+=p.vr*dt}this.ps=this.ps.filter(p=>p.a>0)}
  draw(){const g=this.g;g.setTransform(this.d,0,0,this.d,0,0);g.save();if(this.shake)g.translate(rnd(-1,1)*this.shake,rnd(-1,1)*this.shake);this.sc.draw?.(g,this.W,this.H,this.t);
    for(const p of this.ps){g.globalAlpha=Math.max(0,p.a);if(p.ch)G.em(g,p.ch,p.x,p.y,p.s,p.r);else if(p.tx)G.tx(g,p.tx,p.x,p.y,{s:p.s,c:p.c,st:'#fff',w:600,sw:6});else{g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()}}g.globalAlpha=1;g.restore()}
  tw(d,f,z=E.io){return new Promise(r=>{if(!this.dead)this.tws.add({d:Math.max(.001,d),f,z,e:0,r})})}
  wait(s){return this.tw(s,()=>{})}
  burst(x,y,{n=26,c=['#facc15','#f43f5e','#22c55e','#38bdf8','#a855f7'],v=260,ch,s=9,gr=420,life=1}={}){for(let i=0;i<n;i++){const a=rnd(0,TAU),q=rnd(.25,1)*v;this.ps.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.3,gr,a:1,life:rnd(.6,1)*life,r:rnd(0,6),vr:rnd(-6,6),s:s*rnd(.7,1.3),c:pick([].concat(c)),ch:ch&&pick([].concat(ch))})}}
  float(x,y,tx,c='#6d28d9',s=30){this.ps.push({x:clamp(x,90,this.W-90),y,vx:0,vy:-46,gr:0,a:1,life:1.7,r:0,vr:0,s:s*this.k+6,c,tx})}
  confetti(){for(let i=0;i<110;i++)this.ps.push({x:rnd(0,this.W),y:rnd(-this.H*.6,0),vx:rnd(-40,40),vy:rnd(80,220),gr:60,a:1.6,life:2,r:rnd(0,6),vr:rnd(-7,7),s:rnd(7,13),c:pick(['#facc15','#f43f5e','#22c55e','#38bdf8','#a855f7'])})}
  end(){this.dead=true;cancelAnimationFrame(this.raf);this.ro.disconnect();this.tws.clear();this.sc={}}
}
