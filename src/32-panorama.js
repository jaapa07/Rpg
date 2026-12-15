// Panorama do Vale de Aurora. Desenha uma vez, sem texturas externas.
function vale(){
 const canvas=document.createElement('canvas');canvas.id='vale';$('#title').prepend(canvas);
 const c=canvas.getContext('2d'),r=mulberry32(705);
 canvas.width=2160;canvas.height=1215;c.scale(1.5,1.5);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const poly=(col,...a)=>{c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=col;c.fill()};
 function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(x,y,s,a,b){const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,a);g.addColorStop(1,b);box(x-s,y-s,s*2,s*2,g)}
 box(0,0,1440,570,grad(0,570,'#081733','#193766','#446da0','#ba91bc','#ffccaa'));
 for(let i=0;i<1250;i++){let x=r()*1440,y=r()*450,s=r()**5*2+.35;box(x,y,s,s,'#e0fdffac');if(s>2.2){glow(x,y,10,'#91fdffaa','#8cfaff00');box(x-4,y,9,1,'#fff');box(x,y-5,1,12,'#fff')}}
 c.globalCompositeOperation='lighter';
 for(let k=0;k<3;k++)for(let x=0;x<1440;x+=2){
 const y=150+k*66+90*Math.sin(x*.004+k*.9)+25*Math.sin(x*.009);
 const h=120+r()*65+50*Math.cos(x*.018);
 c.globalAlpha=.25+r()*.22;box(x,y-h,2,h,grad(y-h,h,'#000000',k==1?'#583389':'#109581','#45ffd9','#000000'))
 }
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 glow(1090,273,320,'#ffebcbb0','#fff1e000');
 c.fillStyle='#fff5d4';c.beginPath();c.arc(1090,273,113,0,7);c.fill();
 for(let i=0;i<80;i++){let x=r()*1440,y=325+r()*170;box(x,y,r()*220,1+r()*3,'#ffe3d740')}
 function pine(x,y,s,col){
 box(x-s*.019,y-s*.84,s*.038,s*.84,col);
 for(let j=0;j<8;j++){let yy=y-s+j*s*.1,w=s*(.07+j*.021);poly(col,x,yy,x+w,yy+s*.26,x+w*.33,yy+s*.23,x,yy+s*.27,x-w,yy+s*.26)}
 }
 for(let k=0;k<3;k++){
 const col=['#776ca0','#514e81','#263861'][k];
 let y=400+k*48;
 for(let x=-1;x<1440;x+=3){y+=r()*9-4.5+(395+58*k+53*Math.sin(x*.009+2*k)+20*Math.sin(x*.027)-y)*.04;
 box(x,y,4,580-y,col);if(k>0&&r()<.35)pine(x,y+5,6+r()*k*10,col)}
 }
 function tower(x,y,w,h){
 box(x-w/2,y-h,w,h,'#192843');box(x-w/2,y-h,w*.28,h,'#394463');
 poly('#142140',x,y-h-w*1.7,x+w*.75,y-h+4,x-w*.75,y-h+4);
 box(x,y-h-w*2.12,1,w);poly('#ff9067',x,y-h-w*2.12,x+w*.76,y-h-w*1.98,x,y-h-w*1.87);
 for(let j=12;j<h-4;j+=16)for(let a=-1;a<2;a++){if(r()<.48)continue;box(x+a*w*.27,y-h+j,2,5,'#ffe5aa');glow(x+a*w*.27,y-h+j,7,'#ffa95082','#ffa33500')}
 }
 for(let i=-5;i<=5;i++)tower(1090+32*i,505,26+r()*14,65+r()*43+(5-Math.abs(i))*19);
 tower(1090,488,44,216);tower(1040,490,29,159);tower(1146,500,32,172);
 for(let x=0;x<1440;x+=2){let y=559-97*Math.exp(-(((x-1090)/184)**2))+5*Math.sin(x*.04)+r()*4;box(x,y,3,574-y,'#162740');if(r()<.16)pine(x,y,9+r()*30,'#162740')}
 for(let i=0;i<190;i++){const x=860+r()*447,y=515+r()*42;box(x,y,2+r()*2,2,'#ffd38b');glow(x,y,9,'#ff9e4270','#ff995200')}
 box(0,566,1440,244,grad(566,244,'#917eaa','#40578e','#142c51'));
 for(let i=0;i<2800;i++){const x=r()*1440,y=566+r()*244;box(x,y,r()*45,1+r(),Math.abs(x-1080)<r()*(y-510)*.65?'#ffd58c90':'#a9d3fa40')}
 for(let k=0;k<3;k++)for(let x=0;x<1440;x+=4){
 const y=605+80*k+137*Math.sin((x-521)*.0033)+r()*6, col=['#192e4b','#10203e','#09162c'][k];
 box(x,y,5,Math.max(0,811-y),col);if(r()<.16)pine(x,y+10,22+r()**3*(x<150||x>1280?310:76),col)
 }
 for(let i=0;i<130;i++){let x=r()*1440,y=475+r()*340;if(x>800&&x<1280)continue;glow(x,y,8,'#64fff692','#65ffff00');box(x,y,2,2,'#faffb7')}
}
vale()

const previousKey=SAVE_KEY+'.anterior';
function backup(){
 const raw=localStorage.getItem(SAVE_KEY)||localStorage.getItem(OLD_SAVE_KEY);
 if(raw)localStorage.setItem(previousKey,raw)
}
function validate(p){
 const bad=()=>{throw Error('Save incompleto ou incompatível. Confira o arquivo.')};
 if(!p||typeof p.name!=='string'||!p.name.trim()||!p.st||!p.look||!Object.hasOwn(CLASSES,p.cls))bad();
 if(!['baseLv','jobLv','hp','sp','zeny','exp','jexp','skillPts','statPts','playTime'].every(k=>Number.isFinite(p[k])&&p[k]>=0))bad();
 if(!Number.isInteger(p.baseLv)||p.baseLv<1||p.baseLv>BASE_MAX||!Number.isInteger(p.jobLv)||p.jobLv<1||p.jobLv>CLASSES[p.cls].maxJob)bad();
 if(!['for','agi','vit','int','des','sor'].every(k=>Number.isFinite(p.st[k])))bad();
 if(p.diff&&!Object.hasOwn(DIFFICULTY,p.diff))bad();
 if(!p.look.hair||!p.look.skin||!Number.isInteger(p.look.hairStyle)||!HAIR_STYLES[p.look.hairStyle])bad();
 if(p.quests?.some(q=>!q||!Object.hasOwn(MONSTERS,q.mob)))bad();
 for(const k of ['inv','storage','hotbar','visited','quests','talents','pets','storyFx'])if(p[k]!=null&&!Array.isArray(p[k]))bad();
 if(p.story&&(!Number.isInteger(p.story.ch)||p.story.ch<0||p.story.ch>STORY.length||!Array.isArray(p.story.choices)))bad();
 if(!Number.isFinite(p.x)||!Number.isFinite(p.z))bad();
 JSON.stringify(p,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k)||typeof v==='string'&&/[<>]/.test(v))bad();return v});
 return migratePlayer(p)
}
addEventListener('load',()=>{
 const btn=$('#restore');
 try{const raw=localStorage.getItem(previousKey);if(!raw)return;
 const p=validate(JSON.parse(raw));btn.hidden=false;btn.textContent='Recuperar '+p.name+' · Nv. '+p.baseLv;
 btn.onclick=()=>{if(!confirm('Trocar o progresso atual pela cópia anterior?'))return;
 try{backup();localStorage.setItem(SAVE_KEY,raw);location.reload()}catch{alert('Não foi possível restaurar o progresso.')}}
 }catch{}
})

// Acampamento e pulso de Aurora
const camp=$('#camp'), echo=$('#echo');
function showCamp(){
 if(!G.running||G.paused||G.p.dead||$('#cinema')||Saga.cr)return;
 const p=G.p,c=CLASSES[p.cls],ch=p.story.ch;
 G.paused=true;TouchUI.keys={};TouchUI.joy.active=false;G.mouse.down=G.mouse.rdown=false;
 const next=TALENT_TIERS.find(([lv,ids])=>!ids.some(id=>p.talents.includes(id)));
 const legend=p.baseLv>=BASE_MAX;
 function stat(label,v,max){return '<div><b>'+label+'</b><progress max="'+max+'" value="'+v+'"></progress>'+fmt(v)+' / '+fmt(max)+' EXP</div>'}
 const ids=c.next.length?c.next:[p.cls];
 camp.innerHTML=`<small>PAUSA　✦　${MAPS[p.map].n}</small><h2></h2>
 <div class="duo">${legend?stat('Lenda '+p.legend,p.legendExp,legendNeed(p.legend)):stat('Base '+p.baseLv,p.exp,expNeed(p.baseLv))}
 ${p.jobLv>=c.maxJob?'<b>Classe '+p.jobLv+' · máximo</b>':stat('Classe '+p.jobLv,p.jexp,jobNeed(p.jobLv,c.tier))}</div>
 <section><b>${Story.cur()?.t||'Canção completa'}</b> · ${ch} de ${STORY.length} fragmentos<br>${Story.tracker()||'Explore a Fenda Infinita a partir da base 60.'}</section>
 <section><b>${c.next.length?'Próxima classe':'Classe final'}</b>　<select aria-label="Consultar classes">${ids.map(id=>'<option value="'+id+'">'+CLASSES[id].n+'</option>').join('')}</select><div id="route"></div></section>
 <section><b>${p.statPts} pontos de atributo · ${p.skillPts} de habilidade</b><br>${next?(next[0]<=p.baseLv?'Escolha um talento em Talentos (T)': 'Talento na base '+next[0])+' — '+next[1].map(id=>TALENTS[id].n).join(' / '):'Todos os talentos escolhidos.'}</section>
 <section><b>Pulso de Aurora (V)</b> · ${ch?'Recupera '+(10+ch)+'% de HP e 10% de SP. Recarga de 60 s.':'Conclua o primeiro capítulo para desbloquear a recuperação de HP e SP.'}</section>
 <footer><button class="primary">Voltar ao jogo</button><button id="campSave">Salvar</button><span role="status"></span></footer>`;
 camp.querySelector('h2').textContent=p.name+'  ·  '+c.n;
 const guide=guidance();if(guide?.route.length>1){const line=document.createElement("div");line.textContent="Rota até o objetivo · "+guide.route.slice(1).map(id=>MAPS[id].n).join(" → ");camp.querySelector("section").append(line)}
 const select=camp.querySelector('select');
 select.onchange=()=>{
 const id=select.value,job=CLASSES[id];
 $('#route').innerHTML='<b>'+(c.next.length?(G.canAdvance(id)||'Disponível!')+' Fale com o Mestre Orion.':'Você atingiu o fim da linhagem.')+'</b><br>'+job.desc+'<br>Habilidades: '+job.skills.map(k=>SKILLS[k].n).join(' · ')+(job.next.length?'<br>Depois: '+job.next.map(k=>CLASSES[k].n).join(' / '):'');
 };
 select.onchange();
 camp.querySelector('.primary').onclick=()=>camp.close();
 $('#campSave').onclick=()=>camp.querySelector('[role=status]').textContent=G.save()?'Progresso salvo.':'Falha ao salvar. Exporte uma cópia.';
 camp.showModal();camp.scrollTop=0;camp.querySelector('.primary').focus({preventScroll:true})
}
camp.onclose=()=>{G.paused=!!($('#cinema')||Saga.cr);TouchUI.keys={}};
$('#campBtn').onclick=showCamp;
document.addEventListener('visibilitychange',()=>{if(document.hidden)showCamp()});
window.addEventListener('keydown',e=>{
 if(camp.open){if(['Escape','KeyU'].includes(e.code)){e.preventDefault();camp.close()}e.stopImmediatePropagation();return}
 if(!G.running||G.paused||e.ctrlKey||e.altKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.code==='KeyU'&&!e.repeat)showCamp();
 if(e.code==='KeyV'&&!e.repeat)usePulse()
},true);
function usePulse(){
 const p=G.p;if(!G.running||G.paused||p.dead||!p.story.ch||camp.open||G.casting||G.isStunned()||p.pulseAt>p.playTime)return;
 const d=G.D;if(p.hp>=d.maxHp&&p.sp>=d.maxSp)return UI.log('HP e SP já estão cheios.','sys');
 p.hp=Math.min(d.maxHp,p.hp+Math.ceil(d.maxHp*(10+p.story.ch)/100));
 p.sp=Math.min(d.maxSp,p.sp+Math.ceil(d.maxSp*.1));p.pulseAt=p.playTime+60;
 G.fx.ring(G.hero.pos,'#70ffdf',.3,3,.7,.12,.15);G.fx.pillar(G.hero.pos,'#87eaff',3,.6,.6);
 Audio.fx('levelup');UI.log('Pulso de Aurora restaurou HP e SP.','lvl');G.save()
}
echo.onclick=usePulse;
Ev.on('story',n=>{if(n===1)UI.log('Poder liberado! Use Pulso (V) para recuperar HP e SP.','rare')});
Ev.on('tick',()=>{
 const p=G.p;echo.hidden=!p.story.ch;
 const wait=Math.ceil((p.pulseAt||0)-p.playTime),txt=wait>0?wait+' s':'✧ Pulso';
 echo.disabled=wait>0;if(echo.textContent!==txt)echo.textContent=txt
})

// Busca em largura pelos portais. A rota considera andares de masmorras.
function pathBetween(start,goals){
 const seen=new Set([start]),queue=[[start]];
 for(const route of queue){
  const id=route[route.length-1]; if(goals.includes(id))return route;
  for(const {to} of MAPS[id]?.portals||[])if(!seen.has(to)){seen.add(to);queue.push([...route,to])}
 }
 return []
}
function objectiveMaps(c){
 const {k,id}=c.obj;
 const matches=MAP_ORDER.filter(mid=>{
  const map=MAPS[mid];
  if(k==='boss')return map.boss===id;
  if(k==='visit')return mid===id;
  return map.spawns.some(([m])=>k==='kill'?m===id:MONSTERS[m].drops.some(([item])=>id===item))
 });
 return matches.includes(c.where)?[c.where]:matches
}
const destinations=STORY.map(objectiveMaps);
function guidance(){
 const c=Story.cur(),map=G.map;
 if(!c||!map||map.def.endless||map.def.trial||map.def.arena)return null;
 const turn=Story.s.st!=='active'||Story.isDone();
 if(turn&&G.p.baseLv<c.lv)return null;
 const route=pathBetween(map.id,turn?TOWNS:destinations[Story.s.ch]);
 if(!route.length)return null;
 if(route.length>1){
  const pt=map.portals.find(x=>x.to===route[1]);
  if(pt)return {x:pt.x+.5,z:pt.z+.5,label:'Portal · '+MAPS[route[1]].n,route}
 }
 if(turn){const n=npcPos('cronista');return n&&{...n,label:'Cronista Aurélia',route}}
 let best=Infinity,result=null;
 for(const m of G.mobs){
  if(m.dead||!(c.obj.k==='collect'?m.def.drops.some(([i])=>i===c.obj.id):m.id===c.obj.id))continue;
  const d=m.pos.distanceToSquared(G.hero.pos);if(d<best){best=d;result={x:m.pos.x,z:m.pos.z,label:m.def.n,route}}
 }
 return result
}
const miniBase=UI.drawMinimap;
UI.drawMinimap=function(){
 miniBase.call(this);
 const point=guidance(),label=$('#nextStop');
 let hint='';
 if(point){
  const cv=$('#minimap'),x=cv.getContext('2d'),k=cv.width/G.map.W;
  x.save();x.translate(point.x*k,point.z*k);
  x.beginPath();x.arc(0,0,7+Math.sin(G.now*4),0,TAU);
  x.strokeStyle='#132036';x.lineWidth=5;x.stroke();x.strokeStyle='#ffdc67';x.lineWidth=3;x.stroke();x.restore();
  hint='◆ '+point.label;
 }else{
  const boss=G.respawnQ.find(r=>r.boss);
  if(boss)hint='Chefe em '+Math.ceil(boss.t)+' s'
 }
 if(label.textContent!==hint)label.textContent=hint
}
