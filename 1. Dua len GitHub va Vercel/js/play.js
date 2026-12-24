/* Khung chơi: cài đặt ván, đồng hồ, câu hỏi, chấm điểm, kết quả */
'use strict';
const ENGINE={}; // id -> hàm chạy trò
const TEAM_EM=['🦁','🐯','🐬','🦅'];
const rosterNames=()=>String(D.cfg.list||'').split('\n').map(s=>s.trim()).filter(Boolean).slice(0,80);
const bankSets=(B=D.bank)=>{const m={};B.forEach(q=>{const k=`${q.mon} · Lớp ${q.lop}`;(m[k]||=[]).push(q)});return m};
const needQ=g=>!['ghep','phanloai','sapxep','ve','nopanh'].includes(g.id)&&g.nhom!=='ten';

function setupView(root,g,src){
  const c=D.cfg,mine=bankSets(),hasMine=D.bank.length>0,co=App.shared||[],coS=bankSets(co),team=g.nhom==='doi',self=g.nhom==='tu',roster=['dunglen','rungchuong','tenlua'].includes(g.id);
  let S={src:src==='my'?'my':src==='co'&&co.length?'co':'mau',teams:g.id==='keoco'?2:clamp(c.nt||2,2,4)};
  const v=el(`<div class="setup card"><div class="cover" style="background-image:url('${ASSET(g.id)}')"><span class="pill">${GROUPS[g.nhom].bt} ${GROUPS[g.nhom].nhan}</span></div>
  <div class="sbody"><h2>${g.ten}</h2><p>${g.mota}</p>${g.cach?`<p class="how"><b>Cách chơi:</b> ${g.cach}</p>`:''}<div class="sf"></div>
  <button class="btn go" id="btn-start">▶ BẮT ĐẦU CHƠI</button></div></div>`);
  const f=$('.sf',v);
  const paint=()=>{
    const sets=Object.entries(S.src==='my'?mine:S.src==='co'?coS:SAMPLES);
    f.innerHTML=(needQ(g)||g.id==='ghep'?`<label class="lb">Nguồn câu hỏi</label><div class="seg"><button data-s="mau" class="${S.src==='mau'?'on':''}">▶ Chơi thử bằng mẫu</button><button data-s="my" class="${S.src==='my'?'on':''}">📚 Dùng nội dung của tôi</button>${co.length?`<button data-s="co" class="${S.src==='co'?'on':''}">🏫 Câu hỏi cô giao</button>`:''}</div>
     ${S.src==='my'&&!hasMine?`<div class="note">Ngân hàng của cô đang trống. <button class="lnk" id="tobank">Nạp câu hỏi ngay →</button></div>`:`<select class="in" id="f-set" aria-label="Bộ câu hỏi">${S.src==='mau'?'':`<option value="*">Tất cả · ${(S.src==='my'?D.bank:co).length} câu</option>`}${sets.map(([k,q])=>`<option value="${esc(k)}" ${k===c.set?'selected':''}>${esc(k)}${S.src==='mau'?' (mẫu)':''} · ${q.length} câu</option>`).join('')}</select>`}`:'')+
    (needQ(g)?`<div class="g2">${g.id==='bingo'||g.id==='ochu'?'':`<div><label class="lb" for="f-n">${g.id==='vonghoa'?'Số cánh hoa':'Số câu hỏi'}</label><select class="in" id="f-n">${[4,5,6,8,10,12,15,20].map(n=>`<option ${n===c.n?'selected':''} value="${n}">${n} câu</option>`).join('')}</select></div>`}
      <div><label class="lb" for="f-t">Thời gian mỗi câu</label><select class="in" id="f-t">${[10,15,20,30,45,60,90,0].map(n=>`<option ${n===c.time?'selected':''} value="${n}">${n?n+' giây':'Không giới hạn'}</option>`).join('')}</select></div></div>`:'')+
    (team?`<label class="lb">Số đội thi đấu</label><div class="chips">${(g.id==='keoco'?[2]:[2,3,4]).map(n=>`<button class="chip amb ${n===S.teams?'on':''}" data-n="${n}">${n} đội</button>`).join('')}</div>
      <div class="g2">${Array.from({length:S.teams},(_,i)=>`<label class="tname"><span>${TEAM_EM[i]}</span><input class="in" id="f-team${i}" maxlength="24" value="${esc(c.teams[i])}" aria-label="Tên đội ${i+1}"></label>`).join('')}</div>`:'')+
    (self&&!['ve','nopanh'].includes(g.id)?`<div class="g3"><div><label class="lb" for="f-name">Họ tên học sinh</label><input class="in" id="f-name" placeholder="VD: Nguyễn Văn An" maxlength="40" value="${esc(c.name)}"></div><div><label class="lb" for="f-lop">Lớp</label><input class="in" id="f-lop" placeholder="VD: 6A1" maxlength="10" value="${esc(c.lop)}"></div><div><label class="lb" for="f-to">Tổ</label><input class="in" id="f-to" placeholder="VD: Tổ 1" maxlength="16" value="${esc(c.to)}"></div></div>`:'')+
    (!self&&g.nhom!=='ten'?`<label class="lb" for="f-lop">Lớp thi đấu</label><input class="in" id="f-lop" placeholder="VD: 6A1" maxlength="10" value="${esc(c.lop)}">`:'')+
    (roster?`<label class="lb" for="f-list">Danh sách học sinh (mỗi bạn một dòng)</label><textarea class="in" id="f-list" rows="4" placeholder="Để trống thì dùng số thứ tự 1 đến 20">${esc(c.list)}</textarea>${rosterPick()}`:'')+
    (g.id==='phanloai'?setPick(SORT_SETS,D.sorts,'phân loại'):g.id==='sapxep'?setPick(ORDER_SETS,D.orders,'sắp xếp'):'')+
    (g.id==='tranh'||g.id==='latmanh'?`<label class="lb" for="f-pic">Bức tranh bí ẩn</label><select class="in" id="f-pic"><option value="">Ngẫu nhiên</option>${PICS.map((p,i)=>`<option value="${i}">Tranh số ${i+1}</option>`).join('')}<option value="up">Dùng ảnh của cô…</option></select><div id="upbox" hidden><input type="file" accept="image/*" id="f-file" class="in"><input class="in" id="f-pname" placeholder="Đáp án của bức tranh"></div>`:'')+
    (g.id==='ochu'?`<label class="lb" for="f-key">Từ khoá hàng dọc (không bắt buộc)</label><input class="in" id="f-key" maxlength="12" placeholder="Để trống, máy tự chọn từ khoá hợp với bộ câu hỏi">`:'')+
    (g.id==='thegiay'?`<button class="lnk" id="cards">🖨️ Tải tờ thẻ A, B, C, D để in</button>`:'')+
    (g.id==='nopanh'||g.id==='ve'?`<label class="lb" for="f-de">Đề bài của cô</label><textarea class="in" id="f-de" rows="2" placeholder="${g.id==='ve'?'VD: Vẽ ngôi trường mơ ước của em':'VD: Làm bài 3 trang 45, chụp rõ cả bài'}">${esc(c['de_'+g.id]||'')}</textarea>`:'');
    $$('[data-s]',f).forEach(b=>b.onclick=()=>{keep();S.src=b.dataset.s;paint()});$$('[data-n]',f).forEach(b=>b.onclick=()=>{keep();S.teams=+b.dataset.n;paint()});
    const tb=$('#tobank',f);if(tb)tb.onclick=()=>App.go('bank');
    const up=$('#f-pic',f);if(up)up.onchange=()=>$('#upbox',f).hidden=up.value!=='up';
    const cd=$('#cards',f);if(cd)cd.onclick=printCards;
    bindRoster(f);bindSets(f,g,paint);
  };
  const keep=()=>{const g0=(i)=>$('#f-'+i,f)?.value;const set=(k,x)=>{if(x!==undefined)c[k]=x};
    set('name',g0('name')?.trim());set('lop',g0('lop')?.trim());set('to',g0('to')?.trim());set('list',g0('list'));if(g0('set'))c.set=g0('set');if(g0('n'))c.n=+g0('n');if(g0('t')!==undefined)c.time=+g0('t');
    if(g0('de')!==undefined)c['de_'+g.id]=g0('de');for(let i=0;i<4;i++){const t=g0('team'+i);if(t!==undefined)c.teams[i]=t.trim()||DEF.cfg.teams[i]}if(team&&g.id!=='keoco')c.nt=S.teams;Store.save('cfg')};
  paint();
  $('#btn-start',v).onclick=async()=>{keep();let qs=[],label='';
    if(needQ(g)||g.id==='ghep'){if(S.src==='my'){if(!hasMine){toast('Cô nạp câu hỏi trước, hoặc chọn “Chơi thử bằng mẫu” nhé.');return}qs=c.set==='*'||!mine[c.set]?D.bank:mine[c.set];if(!mine[c.set])c.set='*';label=c.set==='*'?'Câu hỏi của tôi':c.set}else if(S.src==='co'){qs=c.set==='*'||!coS[c.set]?co:coS[c.set];label='Câu hỏi cô giao'}else{qs=SAMPLES[c.set]||SAMPLES['Tin học'];label='Câu hỏi mẫu'}}
    const o={src:S.src,label,teams:S.teams};
    const pc=$('#f-pic',f);if(pc){if(pc.value==='up'){const fl=$('#f-file',f).files[0];if(!fl){toast('Cô chọn một ảnh nhé.');return}o.pic={url:await shrink(fl,900),ten:$('#f-pname',f).value.trim()||'Bức tranh của cô'}}else{o.rnd=pc.value==='';const p=o.rnd?pick(PICS):PICS[+pc.value];o.pic={url:ASSET(p[0]),ten:p[1]}}}
    const ky=$('#f-key',f);if(ky)o.key=ky.value;const st=$('#f-sset',f);if(st)o.sset=st.value;
    startRun(root,g,qs,o)};
  root.append(v);
}
const rosterPick=()=>`<div class="row"><select class="in sm" id="r-pick" aria-label="Lớp đã lưu"><option value="">— Chọn lớp đã lưu —</option>${Object.keys(D.rosters).map(k=>`<option ${k===D.cfg.roster?'selected':''}>${esc(k)}</option>`).join('')}</select><input class="in sm" id="r-name" placeholder="Tên lớp, VD: 6A1" maxlength="12"><button class="btn sec sm" id="r-save">Lưu lớp</button><button class="btn amb sm" id="r-demo">Dùng danh sách mẫu</button></div>`;
const DEMO='Nguyễn An\nTrần Bình\nLê Chi\nPhạm Dũng\nHoàng Giang\nVũ Hà\nĐặng Khoa\nBùi Lan\nĐỗ Minh\nNgô Ngọc\nDương Phúc\nLý Quân\nMai Sơn\nHồ Thảo\nPhan Uyên\nTạ Vy';
function bindRoster(r,ch=()=>{}){const p=$('#r-pick',r);if(!p)return;const L=$('#f-list',r),set=t=>{L.value=t;D.cfg.list=t;Store.save('cfg');ch()};
  p.onchange=()=>{if(p.value){D.cfg.roster=p.value;set(D.rosters[p.value])}};$('#r-demo',r).onclick=()=>set(DEMO);
  $('#r-save',r).onclick=()=>{const n=$('#r-name',r).value.trim()||p.value;if(!n||!L.value.trim()){toast('Cô ghi tên lớp và danh sách trước nhé.');return}D.rosters[n]=L.value.trim();D.cfg.roster=n;Store.save('rosters');D.cfg.list=L.value;Store.save('cfg');if(![...p.options].some(o=>o.value===n||o.text===n))p.add(new Option(n,n));p.value=n;toast(`Đã lưu lớp ${n}.`)};
  L.addEventListener('input',()=>{D.cfg.list=L.value;Store.save('cfg');ch()})}
const setPick=(A,B,w)=>`<label class="lb" for="f-sset">Bộ ${w}</label><select class="in" id="f-sset">${B.map((s,i)=>`<option value="m${i}">${esc(s.ten)} (của tôi)</option>`).join('')}${A.map((s,i)=>`<option value="s${i}">${esc(s.ten)}</option>`).join('')}</select><button class="lnk" id="mkset">➕ Tự tạo bộ ${w}</button>${B.length?' <button class="lnk red" id="rmset">🗑️ Xoá bộ đang chọn của tôi</button>':''}`;
function bindSets(f,g,paint){const b=$('#mkset',f);if(!b)return;const so=g.id==='phanloai',K=so?'sorts':'orders';
  b.onclick=async()=>{const m=modal(`<h3>Tạo bộ ${so?'phân loại':'sắp xếp'} mới</h3><label class="lb">Tên bộ</label><input class="in" id="ms-t" maxlength="60"><label class="lb">${so?'Mỗi dòng một nhóm: <b>Tên nhóm: thẻ, thẻ, thẻ</b>':'Mỗi dòng một thẻ, theo đúng thứ tự từ trên xuống'}</label><textarea class="in" id="ms-c" rows="6" placeholder="${so?'Số chẵn: 2, 4, 8\nSố lẻ: 1, 5, 9':'Bước 1\nBước 2\nBước 3'}"></textarea>`,[['Huỷ',0],['Lưu bộ',1]]);const get=()=>[$('#ms-t',m.el).value.trim(),$('#ms-c',m.el).value.split('\n').map(s=>s.trim()).filter(Boolean)];
    const [e]=[m.el];if(!await m)return;const [t,L]=[$('#ms-t',e).value.trim()||'Bộ của tôi',$('#ms-c',e).value.split('\n').map(s=>s.trim()).filter(Boolean)];
    if(so){const n=L.map(l=>{const i=l.indexOf(':');return i<0?null:[l.slice(0,i).trim(),l.slice(i+1).split(',').map(s=>s.trim()).filter(Boolean)]}).filter(x=>x&&x[1].length);if(n.length<2){toast('Cần ít nhất 2 nhóm, mỗi nhóm có thẻ.');return}D.sorts.unshift({ten:t,nhom:n.slice(0,4)})}
    else{if(L.length<3){toast('Cần ít nhất 3 thẻ.');return}D.orders.unshift({ten:t,the:L.slice(0,10)})}
    Store.save(K);paint();toast('Đã lưu bộ mới.')};
  const r=$('#rmset',f);if(r)r.onclick=()=>{const v=$('#f-sset',f).value;if(v[0]!=='m'){toast('Bộ có sẵn thì không xoá được.');return}D[K].splice(+v.slice(1),1);Store.save(K);paint()}}
function shrink(file,mx=1000,q=.82){return new Promise((r,j)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{const k=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',q))};i.onerror=()=>{toast('Không đọc được ảnh này.');j()};i.src=u})}
async function printCards(){const c=document.createElement('canvas');c.width=1240;c.height=1754;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1240,1754);['#e11d48','#2563eb','#f59e0b','#16a34a'].forEach((k,i)=>{const x=(i%2)*620,y=(i>>1)*877;G.rr(g,x+30,y+30,560,817,40,k);G.rr(g,x+70,y+70,480,737,28,'#fff');g.fillStyle=k;g.font=`800 420px ${FT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(LET[i],x+310,y+460)});g.setLineDash([14,12]);g.strokeStyle='#94a3b8';g.beginPath();g.moveTo(620,0);g.lineTo(620,1754);g.moveTo(0,877);g.lineTo(1240,877);g.stroke();
  c.toBlob(async b=>{if(await saveFile('The giay A B C D.png',b))toast('Đã tạo tờ thẻ khổ A4: in ra, cắt theo nét đứt.')},'image/png')}

/* ---------- Ván chơi ---------- */
class Run{
  constructor(root,g,qs,o){this.g=g;this.o=o;this.c={...D.cfg};this.alive=true;this.mem={};this.score=0;this.ok=0;this.done=0;this.streak=0;this.best=0;this.wrong=[];this.n=this.c.n;this.limit=this.c.time;this.pool=qs;this.deck=[];this.t0=Date.now();
    this.root=el(`<div class="play" id="play"><div class="pbar"><button class="btn back" id="p-back" aria-label="Thoát trò chơi">← <span>Tất cả trò chơi</span></button><img src="${ASSET(g.id)}" alt=""><b class="pt">${g.ten}</b>${o.label?`<span class="tagm">${esc(o.label)}</span>`:''}<div class="prog" hidden><span id="p-q"></span><i><b></b></i></div><span class="pts" id="p-s" hidden></span><span class="clk" id="p-t" hidden></span><button class="ic" id="p-snd" aria-label="Bật tắt âm thanh"></button><button class="ic" id="p-pause" aria-label="Tạm dừng"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button><button class="ic" id="p-fs" aria-label="Toàn màn hình"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button></div><div class="teams" hidden></div><div class="pbody"></div></div>`);
    root.replaceChildren(this.root);this.body=$('.pbody',this.root);
    const sb=$('#p-snd',this.root),ps=()=>sb.textContent=D.cfg.sound?'🔊':'🔇';ps();sb.onclick=()=>{D.cfg.sound=!D.cfg.sound;Store.save('cfg');ps();Snd.click()};
    $('#p-back',this.root).onclick=()=>this.quit();$('#p-pause',this.root).onclick=()=>this.pause();
    $('#p-fs',this.root).onclick=()=>{try{document.fullscreenElement?document.exitFullscreen():this.root.requestFullscreen().catch(()=>toast('Thiết bị này không cho mở toàn màn hình.'))}catch(e){toast('Thiết bị này không cho mở toàn màn hình.')}};
    this.key=e=>{if(!this.alive||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('.modal'))return;const i='1234'.indexOf(e.key),j='abcd'.indexOf(e.key.toLowerCase()),n=i>=0?i:j;
      if(this.onKey?.(e)){e.preventDefault();return}
      if(n>=0){const b=$$('.opt:not([disabled])',this.body).find(x=>+x.dataset.i===n);if(b){b.click();return}this.st?.sc.pick?.(n)}
      if(/^Arrow| /.test(e.key)&&this.st){if(e.key===' '&&e.target.tagName==='BUTTON')return;e.preventDefault();e.key===' '?this.st.sc.down?.(this.st.mx||this.st.W/2,this.st.my||this.st.H/2):this.st.sc.arrow?.(e.key.slice(5),true)}};
    this.keyup=e=>{if(/^Arrow/.test(e.key))this.st?.sc.arrow?.(e.key.slice(5),false)};
    document.addEventListener('keydown',this.key);document.addEventListener('keyup',this.keyup);
    this.vis=()=>{if(document.hidden&&this.timing&&!this.paused)this.pause()};document.addEventListener('visibilitychange',this.vis);
    this.iv=setInterval(()=>this.beat(),100);
  }
  stage(o,host){this.st?.end();const s=new Stage(host||this.body,o);this.st=s;return s}
  async quit(){if(this.done>0&&!this.over){const was=this.paused;this.setP(true);if(!await ask('Thoát ván đang chơi? Điểm của ván này sẽ không được lưu.','Thoát')){this.setP(was);return}}App.go('home')}
  setP(v){this.paused=v;if(this.st)this.st.paused=v}
  async pause(){if(this.paused||this.over)return;this.setP(true);await modal('<div class="ctr"><div class="hug">⏸️</div><h3>Đang tạm dừng</h3></div>',[['▶ Chơi tiếp',1]]);this.setP(false)}
  end(){this.alive=false;this.st?.end();clearInterval(this.iv);document.removeEventListener('keydown',this.key);document.removeEventListener('keyup',this.keyup);document.removeEventListener('visibilitychange',this.vis)}
  timer(sec,cb){this.left=sec;this.tmax=sec;this.timing=sec>0;this.tcb=cb;const t=$('#p-t',this.root);t.hidden=!sec;this.showT()}
  stopT(){this.timing=false;$('#p-t',this.root).hidden=true}
  showT(){const t=$('#p-t',this.root);t.textContent='⏱ '+Math.ceil(this.left)+'s';t.classList.toggle('hot',this.left<=5)}
  beat(){if(!this.timing||this.paused||!this.alive)return;const a=Math.ceil(this.left);this.left-=.1*(window.SPEED||1);if(Math.ceil(this.left)!==a){this.showT();if(this.left<5&&this.left>0)Snd.tick()}if(this.left<=0){this.stopT();this.tcb?.()}}
  hud(i,n){const p=$('.prog',this.root);p.hidden=false;$('#p-q').textContent=n?`Câu ${i}/${n}`:i;$('i b',p).style.width=n?(i-1)/n*100+'%':0;if(this.g.nhom==='tu'){const s=$('#p-s');s.hidden=false;s.textContent=`⭐ ${this.score} điểm`}}
  add(p){this.score=Math.max(0,this.score+p);const s=$('#p-s',this.root);s.textContent=`⭐ ${this.score} điểm`;s.classList.remove('bump');void s.offsetWidth;s.classList.add('bump')}
  /* Câu chưa hỏi đứng trước, câu mới hỏi gần đây đứng sau cùng: chơi lại là có câu khác */
  sk(q){return norm(q.q+'|'+q.a).slice(0,70)}
  order(){return shuffle(this.pool).sort((a,b)=>(D.seen[this.sk(a)]||0)-(D.seen[this.sk(b)]||0))}
  see(q){D.seen[this.sk(q)]=Date.now();const K=Object.keys(D.seen);if(K.length>1500)K.sort((a,b)=>D.seen[a]-D.seen[b]).slice(0,300).forEach(k=>delete D.seen[k]);Store.put('seen',Date.now())}
  fresh(n){const L=this.order().slice(0,n);L.forEach(q=>this.see(q));return L}
  nextQ(){if(!this.deck.length)this.deck=this.order().reverse();const q=this.deck.pop();this.see(q);return this.mkQ(q)}
  again(){const o={...this.o};if(o.rnd){const p=pick(PICS.filter(x=>x[1]!==o.pic.ten));o.pic={url:ASSET(p[0]),ten:p[1]}}if(o.sset){const n=(o.sset[0]==='m'?D[this.g.id==='phanloai'?'sorts':'orders']:this.g.id==='phanloai'?SORT_SETS:ORDER_SETS).length;o.sset=o.sset[0]+(+o.sset.slice(1)+1)%Math.max(1,n)}startRun(this.root.parentNode,this.g,this.pool,o)}
  mkQ(q){const tf=q.w.length===1&&/^(Đúng|Sai)$/.test(q.a);let o=[{t:q.a,ok:true},...q.w.map(t=>({t,ok:false}))];o=tf?o.sort((a,b)=>a.t<b.t?1:-1).reverse():shuffle(o);if(tf)o.sort((a)=>a.t==='Đúng'?-1:1);return {q:q.q,a:q.a,h:q.h,opts:o}}
  pts(first,fast=5){return first?10+(this.limit?Math.floor(fast*Math.max(0,this.left)/this.tmax):0)-(this.hinted?2:0):5}
  mark(ok,q,ans){this.done++;if(ok){this.ok++;this.streak++;this.best=Math.max(this.best,this.streak)}else{this.streak=0;this.wrong.push({q:q.q,a:q.a,b:ans})}}
  /* Câu hỏi dạng bảng 4 đáp án. Trả về {ok,pts} */
  ask(q,{head='',tries=1,btn='Tiếp tục →',time=this.limit,host=this.body,noMark=false}={}){
    this.hinted=false;return new Promise(res=>{
      $('.qcard',host)?.remove();
      const c=el(`<div class="qcard card">${head?`<div class="qhead">${head}</div>`:''}<h2 class="q">${esc(q.q)}</h2><div class="opts n${q.opts.length}">${q.opts.map((o,i)=>`<button class="opt" data-i="${i}"><b>${LET[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div><div class="qf"><button class="btn hint">💡 Xin gợi ý</button></div></div>`);
      host.append(c);const F=$('.qf',c);let first=true,lock=false;
      const fin=(ok,p,ans,msg)=>{lock=true;this.stopT();$$('.opt',c).forEach((b,i)=>{b.disabled=true;if(q.opts[i].ok)b.classList.add('ok')});if(!noMark)this.mark(ok,q,ans);ok?Snd.ok():Snd.no();
        F.innerHTML=`<div class="fb ${ok?'good':'bad'}">${msg}${!ok&&q.h?`<small>💡 ${esc(q.h)}</small>`:''}</div><button class="btn pri nx">${ok||tries===1?btn:'Tiếp tục →'}</button>`;const b=$('.nx',F);b.onclick=()=>{Snd.click();c.remove();res({ok,pts:p,first})};b.focus({preventScroll:true});if(c.getBoundingClientRect().bottom>innerHeight)b.scrollIntoView({block:'nearest',behavior:'smooth'})};
      $$('.opt',c).forEach((b,i)=>b.onclick=()=>{if(lock||this.paused)return;const o=q.opts[i];
        if(o.ok){const p=this.pts(first);fin(true,p,o.t,`Chính xác! ${this.g.nhom==='lop'?'':`Cộng ${p} điểm.`} 🎉`)}
        else{b.classList.add('no');b.disabled=true;if(first&&tries>1&&q.opts.length>2){first=false;Snd.no();F.innerHTML=`<div class="fb warn">Chưa đúng, em thử lại lần nữa nhé!${q.h?`<small>💡 ${esc(q.h)}</small>`:''}</div>`}else fin(false,0,o.t,`Chưa đúng. Đáp án là: <b>${esc(q.a)}</b>`)}});
      $('.hint',F).onclick=e=>{this.hinted=true;if(q.h)F.innerHTML=`<div class="fb warn">💡 ${esc(q.h)}</div>`;else{const w=$$('.opt',c).filter((b,i)=>!q.opts[i].ok&&!b.disabled);if(w.length>1){w[0].disabled=true;w[0].classList.add('dim')}e.target.remove()}};
      if(time)this.timer(time,()=>fin(false,0,'(hết giờ)',`⏰ Hết giờ! Đáp án là: <b>${esc(q.a)}</b>`));else this.stopT();
    })}
  /* Bảng tên các đội */
  teams(n=this.o.teams){this.T=Array.from({length:n},(_,i)=>({i,name:this.c.teams[i],em:TEAM_EM[i],col:COL[i],score:0,ok:0,n:0,streak:0}));this.paintT(-1);return this.T}
  paintT(cur,note=[]){const b=$('.teams',this.root);b.hidden=false;b.innerHTML=this.T.map((t,i)=>`<div class="tm ${i===cur?'cur':''} ${t.out?'out':''}" style="--c:${t.col}"><span>${t.em}</span><b>${esc(t.name)}</b><i>${t.score} điểm</i>${note[i]?`<em>${note[i]}</em>`:''}</div>`).join('')}
  /* Kết thúc: ghi điểm */
  async finish(rows,{title,extra='',cele=true}={}){
    this.over=true;this.stopT();const now=Date.now(),src=this.o.src==='my'?'Câu hỏi của tôi':this.o.src==='co'?'Câu hỏi cô giao':'Chơi thử bằng mẫu';
    rows.filter(r=>r.save!==false).forEach((r,i)=>D.scores.unshift({id:now+'-'+i+'-'+ri(100,999),t:now,g:this.g.id,ten:r.name,lop:r.lop??this.c.lop,to:r.to||'',doi:!!r.doi,d:Math.round(r.score),ok:r.ok,n:r.n,src}));
    D.scores.length=Math.min(D.scores.length,1500);Store.save('scores');Store.save('seen');
    this.st?.end();this.st=null;$('.teams',this.root).hidden=true;$('.prog',this.root).hidden=true;$('#p-s',this.root).hidden=true;$('#p-pause',this.root).hidden=true;
    const R=[...rows].sort((a,b)=>b.score-a.score),top=R[0],solo=rows.length===1,tie=!solo&&R[1]&&R[1].score===top.score;Snd.win();
    title||=solo?(top.n&&top.ok/top.n>=.8?`Xuất sắc, ${esc(top.name)}!`:top.n&&top.ok/top.n>=.5?`Khá lắm, ${esc(top.name)}!`:`Cố gắng thêm nhé, ${esc(top.name)}!`):tie?'Hai bên hoà nhau, quá kịch tính!':`${esc(top.name)} chiến thắng!`;
    const w=this.wrong.slice(0,12),p=el(`<div class="card result"><div class="hug">${solo?(top.n&&top.ok/top.n>=.8?'🏆':top.n&&top.ok/top.n>=.5?'🎖️':'💪'):'🏆'}</div><h2>${title}</h2>${solo?`<div class="stat"><div><b>${top.score}</b>điểm</div>${top.n?`<div><b>${top.ok}/${top.n}</b>câu đúng</div><div><b>${this.best}</b>đúng liên tiếp</div>`:''}<div><b>${Math.max(1,Math.round((now-this.t0)/60000))}</b>phút</div></div>`:`<ol class="rank">${R.slice(0,10).map((r,i)=>`<li class="r${i}"><span>${['🥇','🥈','🥉'][i]||i+1}</span><b>${r.em||''} ${esc(r.name)}</b>${r.n?`<small>đúng ${r.ok}/${r.n}</small>`:''}<i>${r.score} đ</i></li>`).join('')}</ol>`}${extra}
      ${w.length?`<details class="rev"><summary>📖 Xem lại ${this.wrong.length} câu chưa đúng</summary>${w.map(x=>`<div><b>${esc(x.q)}</b><span class="g">✔ ${esc(x.a)}</span>${x.b?`<span class="r">✘ ${esc(x.b)}</span>`:''}</div>`).join('')}</details>`:''}
      <p class="mut">🏆 Điểm đã lưu vào Bảng thi đua${Auth.user?` của tài khoản <b>${esc(Auth.user.name)}</b>`:''}.${needQ(this.g)&&this.pool.length<this.done*2?` Bộ này chỉ có ${this.pool.length} câu nên khi chơi lại sẽ có câu lặp.`:''}</p><div class="row ctr"><button class="btn sec" id="r-home">Chọn trò khác</button><button class="btn amb" id="r-board">Xem bảng thi đua</button>${this.g.nhom==='tu'?'<button class="btn sec" id="r-code">📨 Chép mã gửi cô</button>':''}<button class="btn sec" id="r-set">📚 Đổi bộ câu hỏi</button><button class="btn pri" id="r-again">🔁 Chơi lại với câu mới</button></div></div>`);
    this.body.replaceChildren(p);const cf=el('<div class="cfx"></div>');this.root.append(cf);if(cele){const s=new Stage(cf,{h:2,min:innerHeight,max:innerHeight});s.confetti();this.cs=s;setTimeout(()=>{s.end();cf.remove()},4200)}else cf.remove();
    $('#r-home').onclick=()=>App.go('home');$('#r-board').onclick=()=>App.go('board');$('#r-again').onclick=()=>this.again();$('#r-set').onclick=()=>App.open(this.g.id,this.o.src);
    const rc=$('#r-code');if(rc)rc.onclick=()=>copyText('KQ1.'+Code.enc('',{g:this.g.id,ten:top.name,lop:this.c.lop,to:this.c.to,d:Math.round(top.score),ok:top.ok,n:top.n,t:now}),'Đã chép mã kết quả. Em dán vào tin nhắn gửi cô nhé!');
    window.scrollTo(0,0);
  }
  me(){return {name:this.c.name||'Bạn nhỏ',to:this.c.to,score:this.score,ok:this.ok,n:this.done}}
}
function startRun(root,g,qs,o){App.run?.end();window.scrollTo(0,0);const R=App.run=new Run(root,g,qs,o);document.body.classList.add('playing');Snd.click();const f=ENGINE[g.id];Promise.resolve().then(()=>f(R)).catch(e=>{if(!R.alive)return;console.error(g.id,e);window.__err=(window.__err||[]).concat(g.id+': '+(e.stack||e));toast('Trò chơi gặp lỗi, cô bấm chơi lại giúp em.')});return R}
