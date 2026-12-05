/* ---- Settings ---- */
const CFG={START:9,TITLE_AT:15,DUCK:.22,
 imgs:['01-amma-peach-saree-mall','02-amma-cheek-pinch','03-amma-red-saree-with-son','04-cake-feeding-appa','05-cake-feeding-amma','06-terrace-golden-hour']};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const au=$('#song');let audioOk=true,t0=0,vT=1,finale=false;
const note=m=>{let n=$('#note');if(!n){n=document.createElement('div');n.id='note';n.style.cssText='position:fixed;left:50%;bottom:1rem;transform:translateX(-50%);z-index:97;background:#000c;color:#f6ead2;font:12px Inter,sans-serif;padding:.6rem 1rem;border:1px solid #c9a24b;max-width:90vw;text-align:center';document.body.append(n)}n.textContent=m;clearTimeout(n.t);n.t=setTimeout(()=>n.remove(),9000)};
au.addEventListener('error',()=>{audioOk=false;note('Music file not found or unsupported: put a real MP3 at assets/audio/amma-song.mp3 (exact name, lowercase). The film will still play without sound.')});
const hook=i=>{const f=()=>i.classList.add('missing');i.addEventListener('error',f);if(i.complete&&!i.naturalWidth)f()};
$$('img').forEach(hook);
setInterval(()=>{au.volume=Math.min(1,Math.max(0,au.volume+(vT-au.volume)*.1))},60);

/* ---- Begin + opening timeline synced to music ---- */
const now=()=>audioOk&&!au.paused?au.currentTime:CFG.START+(performance.now()-t0)/1000;
$('#begin').onclick=()=>{
 $('#gate').classList.add('off');t0=performance.now();
 au.muted=false;au.volume=1;
 au.play().catch(err=>{audioOk=false;note('Music could not start ('+err.name+'). Check the file at assets/audio/amma-song.mp3, or use the Play button.')});
 const seek=()=>{try{if(au.currentTime<CFG.START-1)au.currentTime=CFG.START}catch(e){}};
 au.readyState>=1?seek():au.addEventListener('loadedmetadata',seek,{once:true});
 const cues=[[CFG.START+.8,()=>$('#l1').classList.add('on')],[CFG.START+3.2,()=>{$('#l1').classList.remove('on');$('#l2').classList.add('on')}],
  [CFG.TITLE_AT-1.2,()=>$('#l2').classList.remove('on')],
  [CFG.TITLE_AT,()=>{$('#c1').classList.add('show');setTimeout(()=>document.body.classList.remove('locked'),3500)}]];
 (function loop(){const t=now();while(cues.length&&t>=cues[0][0])cues.shift()[1]();if(cues.length)requestAnimationFrame(loop)})();
};
$('#pp').onclick=e=>{if(au.paused){au.play();e.target.textContent='Pause'}else{au.pause();e.target.textContent='Play'}};
$('#mu').onclick=e=>{au.muted=!au.muted;e.target.textContent=au.muted?'Unmute':'Mute'};

/* ---- Scroll-driven chapters ---- */
const pr=el=>{const r=el.getBoundingClientRect();return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)))};
const words=$('#c2 .words');words.innerHTML=words.textContent.split(' ').map(w=>`<span class="w">${w}</span>`).join(' ');
const W=$$('.w'),L=$$('#c7 .lines p');
function tick(){
 const p2=pr($('#c2')),n=p2*1.25*W.length;W.forEach((w,i)=>w.classList.toggle('lit',i<n));
 const p3=pr($('#c3'));$('#c3 .stage').dataset.s=p3<.25?0:p3<.6?1:2;
 const p4=pr($('#c4'));$('.heaven').style.transform=`scale(${.8+p4*.35})`;$('.heaven').style.backgroundPosition=`50% ${p4*100}%`;$('.sup').classList.toggle('on',p4>.4);
 const p5=pr($('#c5'));$('.pano').style.transform=`translateX(${-p5*75}vw)`;
 $('#t2').classList.toggle('on',p5>.12);$('#t3').classList.toggle('on',p5>.58);$('#c5 .stage').classList.toggle('storm',p5>.58);
 const p7=pr($('#c7')),k=Math.min(L.length-1,Math.floor(p7*L.length*.97));
 L.forEach((l,i)=>l.classList.toggle('on',i===k&&p7>.02));$('#c7 .fg img').style.transform=`scale(${1+p7*.08})`;
 const r=$('#c7').getBoundingClientRect();vT=!finale&&r.top<innerHeight*.4&&r.bottom>innerHeight*.6?CFG.DUCK:1;
}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',tick);tick();

/* ---- Reveals ---- */
$$('.rv').forEach((e,i)=>e.style.setProperty('--d',(i%5)*.25+'s'));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.35});
$$('.rv').forEach(e=>io.observe(e));

/* ---- Finale ---- */
const row=(rev)=>{const l=rev?[...CFG.imgs].reverse():CFG.imgs;const s=l.map(n=>`<img src="assets/images/${n}.jpg" alt="">`).join('');return `<div class="row${rev?' rev':''}"><div class="track">${s}${s}</div></div>`};
$('#rows').innerHTML=row(0)+row(1);$$('#rows img').forEach(hook);
function confetti(){const c=$('#cf'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
 const P=Array.from({length:150},()=>({x:Math.random()*c.width,y:-Math.random()*c.height,v:2+Math.random()*3,s:3+Math.random()*5,r:Math.random()*6,c:['#4a0e1c','#fff6dc','#7a5a1e','#f6ead2'][Math.random()*4|0]}));let n=0;
 (function f(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.y+=p.v;p.x+=Math.sin(p.y/30+p.r);x.fillStyle=p.c;x.fillRect(p.x,p.y,p.s,p.s*1.6)});n++<450?requestAnimationFrame(f):x.clearRect(0,0,c.width,c.height)})()}
function openFinale(){finale=true;vT=1;document.body.classList.add('locked');$('#finale').classList.add('on');confetti()}
$('#last').onclick=e=>{const b=e.target;b.style.visibility='hidden';$('#fin').classList.add('on');setTimeout(openFinale,2800)};
$('#back').onclick=()=>{finale=false;$('#finale').classList.remove('on');document.body.classList.remove('locked');const b=$('#last');b.textContent='Watch the finale again';b.style.visibility='visible'};
