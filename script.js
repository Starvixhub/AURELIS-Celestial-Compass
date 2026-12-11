const instrument=document.getElementById('instrument'),face=document.getElementById('face'),canvas=document.getElementById('sky'),ctx=canvas.getContext('2d');
const needle=document.getElementById('needle'),beam=document.getElementById('beam'),bearingEl=document.getElementById('bearing'),directionEl=document.getElementById('direction'),objectEl=document.getElementById('object'),modeEl=document.getElementById('mode'),statusEl=document.getElementById('status');
const grid=document.querySelector('.orbits'), gridBtn=document.getElementById('gridBtn'), lockBtn=document.getElementById('lockBtn');
let dpr=1,W=0,H=0,locked=false,lockedBearing=0,lockedObject='FIELD',zoom=1,targetZoom=1,mouse={x:.5,y:.5,inside:false};
const stars=Array.from({length:430},(_,i)=>({x:Math.random(),y:Math.random(),r:Math.random()*1.6+.25,a:Math.random()*.8+.2,p:Math.random()*Math.PI*2}));
function resize(){const r=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
new ResizeObserver(resize).observe(canvas); resize();
function direction(deg){const dirs=['NORTH','NORTHEAST','EAST','SOUTHEAST','SOUTH','SOUTHWEST','WEST','NORTHWEST'];return dirs[Math.round(deg/45)%8]}
function angleFromPointer(e){const r=face.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;let deg=Math.atan2(x,-y)*180/Math.PI;return (deg+360)%360}
function nearest(){const r=face.getBoundingClientRect(),mx=mouse.x*r.width,my=mouse.y*r.height;let best=null,bd=Infinity;document.querySelectorAll('.object').forEach(o=>{const rr=o.getBoundingClientRect(),x=rr.left-r.left+rr.width/2,y=rr.top-r.top+rr.height/2,d=Math.hypot(x-mx,y-my);if(d<bd){bd=d;best=o}});return bd<Math.min(r.width*.18,85)?best:null}
function update(e){if(locked)return;const r=face.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width;mouse.y=(e.clientY-r.top)/r.height;const b=angleFromPointer(e),o=nearest();apply(b,o)}
function apply(b,o){bearingEl.textContent=String(Math.round(b)).padStart(3,'0')+'°';directionEl.textContent=direction(b);objectEl.textContent=o?o.dataset.name:'FIELD';needle.style.transform=`rotate(${b}deg)`;beam.style.transform=`rotate(${b}deg)`;instrument.style.setProperty('--mx',(mouse.x*100)+'%');instrument.style.setProperty('--my',(mouse.y*100)+'%');modeEl.textContent=locked?'LOCKED':'FREE';statusEl.textContent=locked?`LOCKED · ${lockedObject} · ${String(Math.round(lockedBearing)).padStart(3,'0')}°`:`FIELD ACTIVE · ${direction(b)} · ${o?o.dataset.name:'OPEN SKY'}`}
instrument.addEventListener('pointermove',e=>{mouse.inside=true;update(e)});
instrument.addEventListener('pointerleave',()=>{mouse.inside=false;if(!locked)statusEl.textContent='CELESTIAL FIELD READY · MOVE POINTER OVER THE INSTRUMENT'});
instrument.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(locked){locked=false;lockBtn.classList.remove('active');apply(lockedBearing,null)}else{lockedBearing=angleFromPointer(e);const o=nearest();lockedObject=o?o.dataset.name:'FIELD';locked=true;lockBtn.classList.add('active');apply(lockedBearing,o)}});
instrument.addEventListener('wheel',e=>{e.preventDefault();targetZoom=Math.max(.72,Math.min(1.65,targetZoom+(e.deltaY>0?-.08:.08)))},{passive:false});
lockBtn.onclick=()=>{locked=!locked;if(locked){lockedBearing=parseFloat(bearingEl.textContent);lockedObject=objectEl.textContent;lockBtn.classList.add('active')}else lockBtn.classList.remove('active');modeEl.textContent=locked?'LOCKED':'FREE'};
gridBtn.onclick=()=>{grid.style.display=grid.style.display==='none'?'block':'none';gridBtn.classList.toggle('active')};
document.getElementById('resetBtn').onclick=()=>{locked=false;targetZoom=1;zoom=1;lockBtn.classList.remove('active');apply(0,null);statusEl.textContent='FIELD RESET · NORTH RESTORED'};
function draw(t){zoom+=(targetZoom-zoom)*.08;ctx.clearRect(0,0,W,H);const cx=W/2,cy=H/2;ctx.save();ctx.translate(cx,cy);ctx.scale(zoom,zoom);ctx.translate((mouse.x-.5)*-18,(mouse.y-.5)*-18);
  const g=ctx.createRadialGradient(0,0,0,0,0,W*.62);g.addColorStop(0,'rgba(93,59,17,.20)');g.addColorStop(.55,'rgba(20,12,5,.08)');g.addColorStop(1,'rgba(0,0,0,.75)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,Math.max(W,H),0,Math.PI*2);ctx.fill();
  const tw=Math.sin(t*.001)*.15;
  for(const s of stars){let x=(s.x-.5)*W,y=(s.y-.5)*H;x+=Math.sin(t*.0002+s.p)*1.5;y+=Math.cos(t*.00018+s.p)*1.5;const a=s.a*(.72+.28*Math.sin(t*.002+s.p))+tw;ctx.fillStyle=`rgba(244,207,126,${Math.max(.08,a)})`;ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill()}
  ctx.strokeStyle='rgba(213,166,72,.13)';ctx.lineWidth=1;for(let rr=W*.17;rr<W*.5;rr+=W*.11){ctx.beginPath();ctx.arc(0,0,rr,0,Math.PI*2);ctx.stroke()}
  ctx.strokeStyle='rgba(228,185,92,.22)';ctx.beginPath();for(let i=0;i<80;i++){const a=i/80*Math.PI*2,r=W*.39;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();
  // subtle golden nebula ribbon
  ctx.globalCompositeOperation='screen';ctx.lineWidth=W*.035;ctx.strokeStyle='rgba(188,127,39,.08)';ctx.beginPath();for(let i=0;i<80;i++){const a=i/79*Math.PI*2*1.7,r=W*.22+i/79*W*.23,x=Math.cos(a)*r,y=Math.sin(a)*r*.48;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.stroke();ctx.restore();requestAnimationFrame(draw)}
requestAnimationFrame(draw);
// engraved outer ring: custom astronomical motifs
const engraving=document.getElementById('engrave');const labels=['✦','ARIES','TAURUS','GEMINI','CANCER','LEO','VIRGO','LIBRA','SCORPIO','SAGITTARIUS','CAPRICORN','AQUARIUS','PISCES','☉','☾','✦','✧','✦'];
labels.forEach((txt,i)=>{const s=document.createElement('span');const a=i*(360/labels.length)-90;s.textContent=txt;s.style.transform=`rotate(${a}deg) translate(0,-${43+((i%3)*2)}%) rotate(${-a}deg)`;engraving.appendChild(s)});
apply(0,null);
