/* 12 trò bắn mục tiêu: chọn đáp án ngay trong màn chơi */
'use strict';
const near=(o,x,y,r,dead)=>{let b=-1,m=r;o.forEach((p,i)=>{if(p&&!dead?.has(i)){const d=dist(p.x,p.y,x,y);if(d<m){m=d;b=i}}});return b};
function targetGame(make,{fast=5,letters=false}={}){return async R=>{
  const box=el('<div class="tq card"><h2 class="q"></h2><div class="lgd"></div></div>');R.body.append(box);const st=R.stage({h:.52,min:330,max:640});const bar=el('<div class="sbar" hidden></div>');st.box.append(bar);
  for(let i=1;i<=R.n;i++){
    const q=R.nextQ();R.hud(i,R.n);R.hinted=false;bar.hidden=true;$('.q',box).textContent=q.q;
    const short=letters?false:st.W<620||q.opts.some(o=>o.t.length>24);$('.lgd',box).innerHTML=short?q.opts.map((o,j)=>`<span><b>${LET[j]}</b>${esc(o.t)}</span>`).join(''):'';
    await new Promise(res=>{
      const say=(t,k)=>{bar.className='sbar '+k;bar.innerHTML=t;bar.hidden=false};
      const c={R,st,q,o:q.opts,n:q.opts.length,dead:new Set,lock:false,first:true,short,
        lab:j=>short?LET[j]:q.opts[j].t,
        tag(g,j,x,y,w){const d=c.dead.has(j);g.save();if(d)g.globalAlpha=.4;const good=c.lock&&q.opts[j].ok;G.tag(g,short?LET[j]:`${LET[j]}. ${q.opts[j].t}`,clamp(x,w/2,st.W-w/2),y,w,{col:good?'#16a34a':d?'#94a3b8':'#6d28d9',bg:good?'#dcfce7':'#fff',s:short?26*st.k+4:19*st.k+2});g.restore()},
        over(ok,ans,p,msg){c.lock=true;R.stopT();R.mark(ok,q,ans);if(ok)R.add(p);say(msg+`<button class="btn pri sm nx">Tiếp →</button>`,ok?'good':'bad');let go=false;const nx=()=>{if(!go){go=true;res()}};$('.nx',bar).onclick=nx;st.wait(ok?1.9:3.6).then(nx)},
        hit(j,x,y){if(c.lock||c.dead.has(j))return false;x??=st.W/2;y??=st.H/2;
          if(q.opts[j].ok){const p=R.pts(c.first,fast);Snd.ok();st.burst(x,y);st.float(x,y-30,'+'+p,'#16a34a');c.over(true,q.a,p,`<b>Chính xác! +${p} điểm 🎉</b>`);return true}
          c.dead.add(j);Snd.no();st.shake=5;st.float(x,y-30,'Chưa đúng','#e11d48',22);if(c.first&&c.n>2){c.first=false;say(`Thử lại nhé!${q.h?` 💡 ${esc(q.h)}`:''}`,'warn')}else c.over(false,q.opts[j].t,0,`Đáp án là: <b>${esc(q.a)}</b>`);return false},
        miss(t){if(!c.lock){Snd.no();c.over(false,'',0,`${t} Đáp án là: <b>${esc(q.a)}</b>`)}}};
      st.sc=make(c);st.sc.c=c;R.timer(R.limit,()=>c.miss('⏰ Hết giờ!'));
    });
  }
  R.finish([R.me()]);
}}
const lane=(i,n,W)=>(i+.5)/n*W;

ENGINE.cung=targetGame(c=>{const {st,n}=c,o=c.o.map(()=>({x:0,y:0})),stuck=[];let ar=null,ang=-Math.PI/2;const pos=()=>{const r=Math.min(st.W/n*.29,st.H*.19);o.forEach((p,i)=>{p.x=lane(i,n,st.W)+Math.sin(st.t*.9+i*1.7)*st.W/n*.1*(c.lock?0:1);p.y=st.H*.33;p.r=r})};
  const shoot=async i=>{if(ar||c.lock||c.dead.has(i))return;Snd.whoosh();const bx=st.W/2,by=st.H*.88;ar={x:bx,y:by,a:ang};await st.tw(.38,p=>{ar.x=lerp(bx,o[i].x,p);ar.y=lerp(by,o[i].y,p);ar.a=Math.atan2(o[i].y-by,o[i].x-bx);ang=ar.a},E.lin);stuck.push(i);const a=ar.a;ar=null;stuck[stuck.length-1]={i,a};Snd.pop();c.hit(i,o[i].x,o[i].y)};
  const arrow=(g,x,y,a,l)=>{g.save();g.translate(x,y);g.rotate(a);g.strokeStyle='#7c4a21';g.lineWidth=4;g.beginPath();g.moveTo(-l,0);g.lineTo(0,0);g.stroke();G.poly(g,[[6,0],[-9,-6],[-9,6]],'#475569');G.poly(g,[[-l,0],[-l-10,-8],[-l+8,0],[-l-10,8]],'#ef4444');g.restore()};
  return {update:pos,down:(x,y)=>{const i=near(o,x,y,o[0].r*2.2,c.dead);if(i>=0)shoot(i)},pick:shoot,move:(x,y)=>{if(!ar)ang=clamp(Math.atan2(y-st.H*.88,x-st.W/2),-2.9,-.24)},
    draw(g,W,H,t){BG.meadow(g,W,H,t);o.forEach((p,i)=>{g.globalAlpha=c.dead.has(i)?.5:1;g.strokeStyle='#8b5a2b';g.lineWidth=8*st.k;[-1,0,1].forEach(k=>{g.beginPath();g.moveTo(p.x+k*p.r*.4,p.y+p.r*.5);g.lineTo(p.x+k*p.r*.8,p.y+p.r*1.75);g.stroke()});G.target(g,p.x,p.y,p.r);g.globalAlpha=1;stuck.filter(s=>s.i===i).forEach(s=>arrow(g,p.x,p.y,s.a,p.r*.8));c.tag(g,i,p.x,p.y+p.r*1.1+26*st.k,W/n-10)});
      const bx=W/2,by=H*.88,r=52*st.k;g.save();g.translate(bx,by);g.rotate(ang);g.strokeStyle='#92400e';g.lineWidth=8*st.k;g.lineCap='round';g.beginPath();g.arc(-r*.25,0,r,-1.15,1.15);g.stroke();const ex=-r*.25+Math.cos(1.15)*r,ey=Math.sin(1.15)*r;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(ex,-ey);g.lineTo(ar?ex:-r*.42,0);g.lineTo(ex,ey);g.stroke();g.restore();if(ar)arrow(g,ar.x,ar.y,ar.a,46*st.k);else arrow(g,bx+Math.cos(ang)*r*.7,by+Math.sin(ang)*r*.7,ang,r*1.1)}}});

ENGINE.chem=targetGame(c=>{const {st,n}=c,F=shuffle(['🍉','🍊','🥝','🍓','🍎','🍍','🥭','🍑']),ln=shuffle([...Array(n).keys()]),o=c.o.map(()=>({x:-99,y:-99}));const cut=[],tr=[];let t0=st.t;const sz=()=>Math.min(st.W/n*.52,92*st.k+10);
  const slash=i=>{if(c.lock||c.dead.has(i)||o[i].y>st.H*1.05)return;cut.push({i,x:o[i].x,y:o[i].y,t:st.t});Snd.whoosh();st.burst(o[i].x,o[i].y,{n:18,c:['#ef4444','#fb923c','#a3e635'],s:7});c.hit(i,o[i].x,o[i].y)};
  return {update(){o.forEach((p,i)=>{if(c.lock)return;const p1=((st.t-t0+i*.85)%4.4)/4.4;p.x=lane(ln[i],n,st.W)+Math.sin(p1*3)*12;p.y=st.H*1.2-st.H*.98*4*p1*(1-p1);p.r=p1*5});tr.length&&st.t-tr[0].t>.16&&tr.shift()},
    down(x,y){const i=near(o,x,y,sz()*.85,c.dead);if(i>=0)slash(i)},move(x,y,h){tr.push({x,y,t:st.t});if(h){const i=near(o,x,y,sz()*.5,c.dead);if(i>=0)slash(i)}},pick:slash,
    draw(g,W,H,t){g.fillStyle=G.lg(g,0,0,0,H,'#7c4a21','#5b3416');g.fillRect(0,0,W,H);g.strokeStyle='#0002';g.lineWidth=3;for(let i=1;i<6;i++){g.beginPath();g.moveTo(0,H*i/6);g.lineTo(W,H*i/6);g.stroke()}
      const s=sz();o.forEach((p,i)=>{if(cut.some(k=>k.i===i))return;G.em(g,F[i],p.x,p.y,s,Math.sin(p.r)*.5);c.tag(g,i,p.x,p.y+s*.62,W/n-10)});
      cut.forEach(k=>{const d=t-k.t;[-1,1].forEach(q=>{g.save();g.translate(k.x+q*d*90,k.y+d*d*330-d*60);g.rotate(q*d*2);g.beginPath();g.rect(q<0?-s:0,-s,s,s*2);g.clip();G.em(g,F[k.i],0,0,s);g.restore()})});
      if(tr.length>1&&st.held){g.strokeStyle='#fff';g.lineWidth=6;g.lineCap='round';g.beginPath();tr.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke()}if(c.lock)c.o.forEach((q,i)=>q.ok&&!cut.some(k=>k.i===i)&&c.tag(g,i,W/2,H*.4,W*.5))}}});

ENGINE.saobang=targetGame(c=>{const {st,n}=c,o=c.o.map((_,i)=>({x:-99,y:0,p:.06+i*.23})),ln=shuffle([...Array(n).keys()]);
  const pickI=i=>{if(i>=0&&!c.lock&&!c.dead.has(i)){c.hit(i,o[i].x,o[i].y)}};
  return {update(dt){o.forEach((p,i)=>{if(!c.lock)p.p=(p.p+dt/7.5)%1;p.x=st.W*1.12-p.p*st.W*1.25;p.y=st.H*(.12+ln[i]*.62/Math.max(1,n-1))+p.p*st.H*.14})},down:(x,y)=>pickI(near(o,x,y,78*st.k+18,c.dead)),pick:pickI,
    draw(g,W,H,t){BG.night(g,W,H,t);o.forEach((p,i)=>{g.globalAlpha=c.dead.has(i)?.35:1;const L=170*st.k;g.save();g.translate(p.x,p.y);g.rotate(-.13);g.fillStyle=G.lg(g,0,0,L,0,'#fde68a','#fde68a00');g.beginPath();g.moveTo(0,-12*st.k);g.lineTo(L,0);g.lineTo(0,12*st.k);g.fill();g.restore();G.ci(g,p.x,p.y,34*st.k,'#fde04733');G.star(g,p.x,p.y,27*st.k,'#facc15',t*2);G.star(g,p.x,p.y,14*st.k,'#fffbe0',t*2);g.globalAlpha=1;c.tag(g,i,p.x,p.y+44*st.k,Math.min(260*st.k,W*.4))});G.em(g,'🏡',W*.1,H*.9,H*.13)}}});

ENGINE.bongbay=targetGame(c=>{const {st,n}=c,C=shuffle(['#ef4444','#3b82f6','#f59e0b','#22c55e','#a855f7','#ec4899']),o=c.o.map((_,i)=>({x:0,y:0,p:.12+((i*2)%n)*.17})),ln=shuffle([...Array(n).keys()]),pop=new Set;const R0=()=>Math.min(st.W/n*.37,70*st.k+8);
  const hit=i=>{if(i<0||c.lock||c.dead.has(i))return;pop.add(i);Snd.pop();st.burst(o[i].x,o[i].y,{c:C[i],n:20});c.hit(i,o[i].x,o[i].y)};
  return {update(dt){o.forEach((p,i)=>{if(!c.lock)p.p=(p.p+dt/9.5)%1;p.x=lane(ln[i],n,st.W)+Math.sin(st.t*1.1+i*2)*st.W/n*.1;p.y=st.H*1.2-p.p*st.H*1.42})},down:(x,y)=>hit(near(o,x,y,R0()*1.3,c.dead)),pick:hit,
    draw(g,W,H,t){BG.sky(g,W,H,t);BG.hill(g,W,H,H*.86,'#5cbf62',1.3,1);const r=R0();o.forEach((p,i)=>{if(pop.has(i))return;g.strokeStyle='#64748b';g.lineWidth=1.5;g.beginPath();g.moveTo(p.x,p.y+r*1.15);g.quadraticCurveTo(p.x+Math.sin(t*2+i)*14,p.y+r*1.8,p.x,p.y+r*2.3);g.stroke();G.el(g,p.x,p.y,r*.95,r*1.15,C[i]);G.el(g,p.x-r*.35,p.y-r*.55,r*.16,r*.3,'#ffffff90',.5);G.poly(g,[[p.x,p.y+r*1.08],[p.x-8,p.y+r*1.25],[p.x+8,p.y+r*1.25]],C[i]);c.tag(g,i,p.x,p.y+r*.1,Math.min(r*2.3,W/n-6))})}}});

ENGINE.chuot=targetGame(c=>{const {st,n}=c;let round=-1,hole=[],T0=st.t,ham=null;const H6=()=>Array.from({length:6},(_,i)=>({x:st.W*(.18+.32*(i%3)),y:st.H*(i<3?.47:.87)})),o=c.o.map(()=>({x:0,y:0,h:0})),bonk=new Set;
  const hit=async i=>{if(i<0||c.lock||c.dead.has(i)||ham||o[i].h<.3)return;ham={i,p:0};await st.tw(.13,p=>ham.p=p,E.in);Snd.boom();bonk.add(i);c.hit(i,o[i].x,o[i].y-40);await st.wait(.18);ham=null};
  return {update(){const t=st.t-T0,k=Math.floor(t/3.4);if(c.lock&&round>=0){o.forEach((p,i)=>{if(c.o[i].ok)p.h=1});return}if(k!==round){round=k;hole=shuffle([0,1,2,3,4,5])}const f=t%3.4,hs=H6();o.forEach((p,i)=>{const s=f-i*.16;p.h=c.dead.has(i)?Math.max(0,p.h-.08):clamp(Math.min(s/.22,(2.75-s)/.22),0,1);const q=hs[hole[i]];p.x=q.x;p.y=q.y})},
    down:(x,y)=>hit(near(o.map(p=>({x:p.x,y:p.y-34*st.k})),x,y,80*st.k+20,c.dead)),pick:hit,
    draw(g,W,H,t){BG.sky(g,W,H,t);BG.hill(g,W,H,H*.2,'#7bcf7f',1.2,0);BG.hill(g,W,H,H*.3,'#58b45e',.8,2);const s=62*st.k+8,hs=H6();[0,1].forEach(row=>{hs.forEach((q,j)=>{if((j<3?0:1)!==row)return;G.el(g,q.x,q.y,s*1.15,s*.36,'#4a2c17');const i=hole.indexOf(j),m=i>=0&&i<n?i:-1;if(m>=0&&o[m].h>0){const p=o[m];g.save();g.beginPath();g.rect(q.x-s*2,0,s*4,q.y+s*.12);g.clip();const y=q.y-p.h*s*1.25;G.rr(g,q.x-s*.62,y,s*1.24,s*2,s*.62,'#7a5a48');G.el(g,q.x,y+s*.72,s*.36,s*.28,'#e8c9b0');[-1,1].forEach(k=>{G.ci(g,q.x+k*s*.25,y+s*.42,s*.09,'#1f1235');G.ci(g,q.x+k*s*.23,y+s*.39,s*.03,'#fff')});G.el(g,q.x,y+s*.6,s*.12,s*.09,'#f472b6');if(bonk.has(m))G.em(g,'💫',q.x,y-4,s*.6);g.restore();}G.el(g,q.x,q.y+s*.2,s*1.25,s*.22,'#8b5e3c');if(m>=0&&o[m].h>.6)c.tag(g,m,q.x,q.y+s*.24,W*.31)})});
      if(ham){const p=o[ham.i];G.em(g,'🔨',p.x+s*.7,p.y-s*1.5+ham.p*s*.6,s*1.3,.5-ham.p*1.3)}}}});

ENGINE.ech=targetGame(c=>{const {st,n,R}=c,M=R.mem;M.step??=0;const o=c.o.map((_,i)=>({x:0,y:0})),sunk=new Set;let fr=null,busy=false,ps=()=>({x:st.W/2,y:st.H*.86});
  const pos=()=>o.forEach((p,i)=>{p.x=lane(i,n,st.W);p.y=st.H*(i%2?.33:.46)+Math.sin(st.t*1.2+i)*4});
  const jump=async i=>{if(i<0||busy||c.lock||c.dead.has(i))return;busy=true;const a=ps(),b=o[i];Snd.tone(300,0,.2,'sine',.2,700);await st.tw(.55,p=>fr={x:lerp(a.x,b.x,p),y:lerp(a.y,b.y,p)-Math.sin(p*Math.PI)*st.H*.24,s:1+Math.sin(p*Math.PI)*.35});
    if(c.hit(i,b.x,b.y)){M.step++;fr={x:b.x,y:b.y,s:1}}else{sunk.add(i);st.burst(b.x,b.y,{n:18,c:['#bae6fd','#fff'],s:6});Snd.noise(.3,.2);await st.wait(.35);fr=null}busy=false};
  return {update:pos,down:(x,y)=>jump(near(o,x,y,95*st.k+15,c.dead)),pick:jump,draw(g,W,H,t){BG.pond(g,W,H,t);g.fillStyle='#5cbf62';g.fillRect(0,0,W,H*.12);for(let i=0;i<12;i++)G.em(g,i%3?'🌿':'🌸',(i+.5)*W/12,H*.1,H*.07);G.tx(g,`Bờ bên kia: còn ${Math.max(0,R.n-M.step)} lần nhảy`,W/2,H*.05,{s:15,c:'#14532d',w:W*.8});
      const r=Math.min(W/n*.36,70*st.k+8);o.forEach((p,i)=>{g.globalAlpha=sunk.has(i)?.25:1;G.el(g,p.x,p.y+5,r,r*.46,'#0b4d3a55');g.beginPath();g.ellipse(p.x,p.y,r,r*.44,0,.18,TAU-.1);g.lineTo(p.x,p.y);g.fillStyle='#3fae5a';g.fill();g.strokeStyle='#27803d';g.lineWidth=2;g.stroke();G.em(g,'🌸',p.x+r*.72,p.y-r*.16,r*.34);g.globalAlpha=1;c.tag(g,i,p.x,p.y+r*.72,W/n-10)});
      const s=ps();G.el(g,s.x,s.y+8,r,r*.4,'#2f9a4b');const f=fr||{...s,s:1};G.em(g,'🐸',f.x,f.y-16*st.k,72*st.k*f.s+8)}}});

ENGINE.hung=targetGame(c=>{const {st,n}=c;let bx=st.W/2,goal=bx,kd=0;const F=shuffle(['🍎','🍐','🍊','🥭','🍑','🍋']),o=c.o.map(()=>({x:0,y:0,done:false}));let ln,wave=0,wt=0;const re=()=>{ln=shuffle([...Array(n).keys()]);wt=0;o.forEach((p,i)=>{p.done=c.dead.has(i);p.d=ri(0,3)*.35})};re();const sp=()=>st.H/4.6;
  return {update(dt){if(kd)goal=clamp(bx+kd*st.W*.5,0,st.W);bx+=clamp(goal-bx,-st.W*1.3*dt,st.W*1.3*dt);if(c.lock)return;wt+=dt;let live=0;o.forEach((p,i)=>{if(p.done)return;p.x=lane(ln[i],n,st.W);p.y=st.H*.16+(wt-p.d)*sp();if(p.y<st.H*1.1)live++;else p.done=true;const w=Math.min(62*st.k,st.W/n*.42);if(p.y>st.H*.76&&p.y<st.H*.9&&Math.abs(p.x-bx)<w){p.done=true;c.hit(i,p.x,p.y-20)}});if(!live)re()},
    move:x=>{goal=clamp(x,30,st.W-30);kd=0},down:x=>{goal=clamp(x,30,st.W-30)},arrow:(k,d)=>{const v=k==='Left'?-1:k==='Right'?1:0;if(v)kd=d?v:0},pick:i=>{if(o[i]&&!o[i].done)goal=o[i].x;else if(c.dead.has(i))0;else goal=lane(ln[i],n,st.W)},
    draw(g,W,H,t){BG.meadow(g,W,H,t);g.fillStyle='#7c4a21';g.fillRect(W*.47,0,W*.06,H*.12);for(let i=0;i<14;i++)G.ci(g,(i+.5)*W/14,H*.04+(i%2)*H*.05,H*.1,i%3?'#2f8f3f':'#3fa650');for(let i=0;i<9;i++)G.em(g,F[i%6],(i+.7)*W/9.5,H*.1,24*st.k);
      const s=58*st.k+12;o.forEach((p,i)=>{if(p.done||p.y<H*.12)return;G.em(g,F[i],p.x,p.y,s,Math.sin(t*2+i)*.2);c.tag(g,i,p.x,p.y+s*.72,W/n-10)});G.em(g,'🧺',bx,H*.88,92*st.k+14);if(c.lock)c.o.forEach((q,i)=>q.ok&&c.tag(g,i,bx,H*.66,W*.4))}}});

ENGINE.maybay=targetGame(c=>{const {st,n}=c;let py=st.H/2,goal=py,kd=0,x0=st.W*1.12;const ln=shuffle([...Array(n).keys()]),o=c.o.map(()=>({x:0,y:0,hit:false}));
  return {update(dt){if(kd)goal=clamp(py+kd*st.H*.4,20,st.H-20);py+=clamp(goal-py,-st.H*1.1*dt,st.H*1.1*dt);if(c.lock)return;x0-=dt*st.W/6.2;if(x0<-st.W*.2){x0=st.W*1.12;o.forEach((p,i)=>p.hit=c.dead.has(i))}o.forEach((p,i)=>{p.x=x0;p.y=st.H*(.13+ln[i]*.74/Math.max(1,n-1));if(!p.hit&&!c.dead.has(i)&&Math.abs(p.x-st.W*.17)<st.W*.035+10&&Math.abs(p.y-py)<st.H*.115){p.hit=true;c.hit(i,p.x+40,p.y)}})},
    move:(x,y)=>{goal=clamp(y,20,st.H-20);kd=0},down:(x,y)=>goal=clamp(y,20,st.H-20),arrow:(k,d)=>{const v=k==='Up'?-1:k==='Down'?1:0;if(v)kd=d?v:0},pick:i=>goal=o[i].y||goal,
    draw(g,W,H,t){BG.sky(g,W,H,t*4);BG.hill(g,W,H,H*.92,'#6bbf72',2,t*.6);o.forEach((p,i)=>{if(c.dead.has(i))g.globalAlpha=.35;const s=56*st.k+4;G.cloud(g,p.x+s*.4,p.y,s,c.dead.has(i)?'#94a3b8':'#fff');g.globalAlpha=1;c.tag(g,i,p.x+s*.5,p.y+4,Math.min(W*.46,300*st.k))});
      const s=st.k*1.15+.1,x=W*.17;g.save();g.translate(x,py);g.rotate(clamp((goal-py)/H,-.3,.3));g.scale(s,s);G.el(g,0,0,48,17,'#ef4444');G.poly(g,[[-44,-2],[-60,-30],[-38,-28],[-26,-6]],'#b91c1c');G.poly(g,[[-10,4],[-26,34],[-4,34],[18,6]],'#dc2626');G.poly(g,[[-6,-8],[-18,-30],[0,-30],[16,-8]],'#b91c1c');G.ci(g,10,-13,11,'#f8cfae');g.beginPath();g.arc(10,-16,12,Math.PI,TAU);g.fillStyle='#7c4a21';g.fill();G.rr(g,8,-17,14,6,3,'#38bdf8');G.rr(g,46,-4,8,8,2,'#334155');G.el(g,55,0,3,30*Math.abs(Math.sin(t*30))+4,'#64748baa');g.restore()}}});

ENGINE.thapthu=targetGame(c=>{const {st,n,R}=c,C=['#a855f7','#22c55e','#0ea5e9','#f97316'],o=c.o.map((_,i)=>({x:0,y:0,p:-i*.05})),gone=new Set;let ball=null;const dur=R.limit?Math.max(8,R.limit):26,CX=()=>st.W*.11;
  const fire=async i=>{if(i<0||ball||c.lock||c.dead.has(i))return;Snd.boom();const a={x:CX(),y:st.H*.3};ball={...a};await st.tw(.4,p=>{ball.x=lerp(a.x,o[i].x,p);ball.y=lerp(a.y,o[i].y,p)-Math.sin(p*Math.PI)*st.H*.15},E.lin);ball=null;st.burst(o[i].x,o[i].y,{c:['#fbbf24','#f97316','#9ca3af']});gone.add(i);c.hit(i,o[i].x,o[i].y)};
  return {update(dt){if(c.lock)return;o.forEach((p,i)=>{if(gone.has(i))return;p.p+=dt/dur;p.x=lerp(st.W*.98,st.W*.22,clamp(p.p+.12,0,1));p.y=st.H*(.34+i*.54/Math.max(1,n-1))-Math.abs(Math.sin(st.t*5+i))*9;if(p.p>.9&&c.o[i].ok)c.miss('🏰 Quái vật đã tới lâu đài!')})},down:(x,y)=>fire(near(o,x,y,74*st.k+18,c.dead)),pick:fire,
    draw(g,W,H,t){BG.sky(g,W,H,t);BG.hill(g,W,H,H*.24,'#8fd694',1,1);BG.hill(g,W,H,H*.3,'#6cc572',1,2);for(let i=0;i<n;i++)G.rr(g,W*.18,H*(.34+i*.54/Math.max(1,n-1))+18*st.k,W,20*st.k,10,'#d8b77d');G.em(g,'🏰',CX(),H*.52,Math.min(W*.24,H*.55));G.em(g,'🚩',CX(),H*.2,30*st.k);
      const s=30*st.k+5;o.forEach((p,i)=>{if(gone.has(i))return;G.ci(g,p.x,p.y,s,C[i]);[-1,1].forEach(k=>{G.poly(g,[[p.x+k*s*.3,p.y-s*.85],[p.x+k*s*.75,p.y-s*1.35],[p.x+k*s*.75,p.y-s*.6]],'#fde68a');G.ci(g,p.x+k*s*.34-s*.1,p.y-s*.15,s*.27,'#fff');G.ci(g,p.x+k*s*.34-s*.18,p.y-s*.12,s*.13,'#1f1235')});g.beginPath();g.arc(p.x-s*.1,p.y+s*.25,s*.35,.2,Math.PI-.2);g.fillStyle='#4c0519';g.fill();const w=Math.min(W*.32,230*st.k);c.tag(g,i,p.x-(p.x>W*.8?w*.62:-w*.62),p.y+2,w)});if(ball)G.ci(g,ball.x,ball.y,11*st.k,'#1f2937')}}});

ENGINE.ran=targetGame(c=>{const {st,n,R}=c,M=R.mem;M.len??=9;const P=shuffle(['🍎','🍪','🐭','🥚','🍇','🧀']);const S=shuffle([[.17,.24],[.82,.24],[.17,.74],[.82,.74]]).slice(0,n),o=c.o.map((_,i)=>({x:0,y:0}));let hd={x:st.W/2,y:st.H/2,a:0},tr=[],aim=null,kd={};const eaten=new Set;
  const cap=Math.min(...[st.W,st.H])*.5;
  return {update(dt){o.forEach((p,i)=>{p.x=st.W*S[i][0];p.y=st.H*S[i][1]+Math.sin(st.t*2+i)*4});if(c.lock)return;const kx=(kd.Right?1:0)-(kd.Left?1:0),ky=(kd.Down?1:0)-(kd.Up?1:0);let g;if(kx||ky){aim=null;g=Math.atan2(ky,kx)}else if(aim){if(dist(aim.x,aim.y,hd.x,hd.y)<14)return;g=Math.atan2(aim.y-hd.y,aim.x-hd.x)}else g=hd.a+dt*3;
      let d=((g-hd.a+Math.PI)%TAU+TAU)%TAU-Math.PI;hd.a+=clamp(d,-7*dt,7*dt);const v=(aim||kx||ky?250:80)*st.k+30;hd.x=clamp(hd.x+Math.cos(hd.a)*v*dt,16,st.W-16);hd.y=clamp(hd.y+Math.sin(hd.a)*v*dt,16,st.H-16);if(!tr.length||dist(tr[0].x,tr[0].y,hd.x,hd.y)>9*st.k+2){tr.unshift({x:hd.x,y:hd.y});tr.length=Math.min(tr.length,M.len*2)}
      const i=near(o,hd.x,hd.y,40*st.k+10,c.dead);if(i>=0&&!eaten.has(i)){eaten.add(i);Snd.pop();if(c.hit(i,o[i].x,o[i].y))M.len+=2;else M.len=Math.max(6,M.len-1);aim=null}},
    move:(x,y)=>aim={x,y},down:(x,y)=>aim={x,y},arrow:(k,d)=>kd[k]=d,pick:i=>aim={x:o[i].x,y:o[i].y},
    draw(g,W,H,t){g.fillStyle='#8ed08a';g.fillRect(0,0,W,H);const q=H/7;for(let i=0;i<W/q;i++)for(let j=0;j<7;j++)if((i+j)%2){g.fillStyle='#84c880';g.fillRect(i*q,j*q,q,q)}for(let i=0;i<9;i++)G.em(g,'🌿',(i*W*.23+30)%W,(i*H*.37+20)%H,22);
      const s=52*st.k+10;o.forEach((p,i)=>{if(!eaten.has(i))G.em(g,P[i],p.x,p.y,s);c.tag(g,i,p.x,p.y+s*.78,Math.min(W*.34,250*st.k))});for(let i=tr.length-1;i>=0;i--){const r=(17-i*.32)*st.k+4;G.ci(g,tr[i].x,tr[i].y,Math.max(5,r),i%4<2?'#f59e0b':'#ea7a0c')}
      const r=21*st.k+4;g.save();g.translate(hd.x,hd.y);g.rotate(hd.a);if(Math.sin(t*6)>.3){g.strokeStyle='#e11d48';g.lineWidth=3;g.beginPath();g.moveTo(r,0);g.lineTo(r+12,0);g.lineTo(r+17,-5);g.moveTo(r+12,0);g.lineTo(r+17,5);g.stroke()}G.el(g,0,0,r*1.15,r*.95,'#f59e0b');[-1,1].forEach(k=>{G.ci(g,r*.35,k*r*.45,r*.27,'#fff');G.ci(g,r*.45,k*r*.45,r*.14,'#1f1235')});g.restore();if(!aim&&!c.lock&&!Object.values(kd).some(Boolean))G.tx(g,'Chạm vào chỗ muốn rắn bò tới',W/2,H*.93,{s:17,c:'#14532d',w:W*.9})}}});

ENGINE.xathu=targetGame(c=>{const {st,n}=c,o=c.o.map((_,i)=>({x:0,y:0})),hole=[],down=new Set;let fl=0;const rr=()=>Math.min(46*st.k+8,st.W*.1);
  const shoot=(x,y,f)=>{if(c.lock)return;Snd.boom();fl=1;st.tw(.15,p=>fl=1-p);const i=f??near(o,x,y,rr()*1.25,c.dead);if(i>=0&&!c.dead.has(i)){down.add(i);c.hit(i,o[i].x,o[i].y)}else hole.push([x,y])};
  return {update(){if(c.lock)return;const two=n>2;o.forEach((p,i)=>{const row=two?i>>1:0,k=two?i%2:i;p.x=st.W*(k?.72:.28)+Math.sin(st.t*(.9+row*.25)+(k?0:0))*st.W*.17*(row?-1:1);p.y=st.H*(two?(row?.66:.27):.42)})},down:shoot,pick:i=>shoot(0,0,i),
    draw(g,W,H,t){BG.fair(g,W,H,t);[.27,.66].forEach(y=>G.rr(g,0,H*y+rr()*1.0,W,10,0,'#8b5a2b'));o.forEach((p,i)=>{const r=rr();if(!down.has(i)){G.target(g,p.x,p.y,r)}c.tag(g,i,p.x,p.y+r*1.42,Math.min(W*.4,250*st.k))});hole.forEach(([x,y])=>G.ci(g,x,y,5,'#1f2937'));
      const x=st.mx||W/2,y=st.my||H/2,r=26*st.k+6;g.strokeStyle='#fef08a';g.lineWidth=3;g.beginPath();g.arc(x,y,r,0,TAU);g.moveTo(x-r*1.4,y);g.lineTo(x+r*1.4,y);g.moveTo(x,y-r*1.4);g.lineTo(x,y+r*1.4);g.stroke();if(fl>0)G.ci(g,x,y,r*fl,'#fff8')}}},{fast:12});

ENGINE.ong=targetGame(c=>{const {st,q}=c;let u=[...q.a.replace(/[\s.,!?“”"()]/g,'').toUpperCase()];if(u.length>10){const w=q.a.split(/\s+/);u=w.length>1&&w.length<=9?w:u.reduce((a,x,i)=>(i%Math.ceil(u.length/8)?a[a.length-1]+=x:a.push(x),a),[])}
  const ex=u.every(x=>x.length===1)?shuffle([...'AEIOUNHTCGLMBK']).filter(x=>!u.includes(x)).slice(0,Math.min(3,12-u.length)):[];const F=shuffle([...u.map(t=>({t})),...ex.map(t=>({t}))]),COLS=()=>st.W<560?4:Math.min(7,Math.ceil(F.length/2)+1);let got=0,bad=0,bee={x:st.W/2,y:st.H*.2},busy=false;const okI=c.o.findIndex(x=>x.ok);
  const pos=()=>{const k=COLS(),rows=Math.ceil(F.length/k);F.forEach((f,i)=>{const r=Math.floor(i/k),m=r===rows-1?F.length-r*k:k;f.x=st.W*((i%k+.5)/m);f.y=st.H*(.42+(r+.5)*.56/rows)})};pos();
  const go=async i=>{const f=F[i];if(i<0||!f||f.u||busy||c.lock)return;busy=true;const a={...bee};await st.tw(.32,p=>{bee.x=lerp(a.x,f.x,p);bee.y=lerp(a.y,f.y-26*st.k,p)});if(f.t===u[got]){f.u=true;got++;Snd.tone(440+got*50,0,.15,'triangle',.2);st.burst(f.x,f.y,{n:10,c:'#fde047',s:6});if(got===u.length){c.first=bad===0;c.hit(okI,st.W/2,st.H*.3)}}else{bad++;st.shake=4;Snd.no();f.e=st.t;if(bad>=4)c.miss('🐝 Ong mệt rồi!')}busy=false};
  return {update:pos,down:(x,y)=>go(near(F.map(f=>f.u?{x:-999,y:-999}:f),x,y,60*st.k+16)),auto:()=>go(F.findIndex(f=>!f.u&&f.t===u[got])),
    draw(g,W,H,t){BG.meadow(g,W,H,t);const m=u.length,bw=Math.min(W*.92/m,u.some(x=>x.length>1)?150*st.k:52),bh=Math.min(50,bw*1.05+6);u.forEach((x,i)=>{const X=W/2+(i-(m-1)/2)*bw;G.rr(g,X-bw/2+3,H*.13-bh/2,bw-6,bh,9,i<got||c.lock?'#fff7cc':'#ffffffb0','#d97706',2.5);if(i<got||c.lock)G.tx(g,x,X,H*.13,{w:bw-8,s:26,min:10})});
      G.tx(g,`Sai ${bad}/4 lần`,W-10,H*.27,{al:'right',s:14,c:'#7c2d12',w:120});F.forEach((f,i)=>{if(f.u)return;const r=30*st.k+7,z=f.e&&t-f.e<.4?Math.sin(t*60)*4:0;g.strokeStyle='#2f8f3f';g.lineWidth=5;g.beginPath();g.moveTo(f.x,f.y);g.lineTo(f.x,f.y+r*1.7);g.stroke();for(let k=0;k<7;k++){const a=k*TAU/7+t*.2;G.ci(g,f.x+z+Math.cos(a)*r*.82,f.y+Math.sin(a)*r*.82,r*.44,['#f472b6','#c084fc','#fb923c','#60a5fa'][i%4])}G.ci(g,f.x+z,f.y,r*.74,'#fff8dc','#f59e0b',2);G.tx(g,f.t,f.x+z,f.y,{w:r*1.5,s:r*.9,min:9,n:2})});
      const w=Math.sin(t*40)*.5;G.em(g,'🐝',bee.x,bee.y+Math.sin(t*5)*5,56*st.k+8,w*.1)}}},{letters:true});
