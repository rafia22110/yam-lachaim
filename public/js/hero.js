
/* ===== הגדרות ===== */
const PHI = 1.618033988749895;
const ERAS = ['לפני החתונה','החתונה','משפחה · ילדים · טיולים','נכדים · נינים · חברים'];
/* [קטגוריה, נתיב תחת images/, רוחב, גובה] — מתוך hero_gallery.json, בסדר כרונולוגי */
const GALLERY = window.__GALLERY;

/* סיפור ההקמה — כל כתובית מקבלת זמן גלילה לפי אורכה */
const STORY = [
  ['היה לי יום קשה באוקטובר 2024.','התקופה הכי קשה בחיים שלי'],
  ['שני ההורים שלי נפטרו מזקנה באותה השנה.'],
  ['ישבתי מול הלפטופ, הלב כבד,','וחשבתי איך אני יכול לעשות משהו לעילוי נשמתם — משהו שיהיה בעל משמעות אמיתית.'],
  ['ונזכרתי באמירה של אבא שלי:','איך זה שיש לנו כל כך הרבה ידע יהודי מטורף, אבל הכל מפוזר פה ושם כמו קונפטי?'],
  ['איך זה שאנשים נורא רוצים תשובות','ופשוט לא מוצאים?'],
  ['ובעיקר — איך זה שהחברה הישראלית כל כך מפוצלת,','כשיש לנו כל כך הרבה משותף?'],
  ['באותו רגע… ידעתי.','אני רוצה לעשות משהו שיחבר. שיהיה גשר בין כל חלקי החברה הישראלית. לחפש את המכנה המשותף שכולנו חולקים.'],
  ['ו"ים לחיים" נולד מתוך משהו פשוט:','שכל בן אדם מגיע לו למצוא את החיבור שלו לשורשים, ולכל החכמה המדהימה שיש לנו מאז ומעולם.'],
  ['פה סבתא בת שמונים יכולה לקרוא בקלילות על מנהגי החגים,','יד ביד איתה הנכדה בת השלושים, עם הנינה בת ה־5 שבאה לחפש איזה עומק בחיים.'],
  ['פה האבא שנשאר בעבודה עד מאוחר יכול לשמוע בנסיעה הביתה פודקאסט על הגות יהודית,','והאמא שרצה עם הילדים כל היום יכולה לקחת חמש דקות ולקרוא סיפור יהודי־ישראלי שיעשה לה טוב לנפש.'],
  ['כשחשבתי על השם "ים לחיים",','פשוט ידעתי שזה הדבר הנכון.'],
  ['הים — ענק, עמוק,','מלא בכל מיני אוצרות שאי אפשר לסיים אותם.'],
  ['והחיים — זה בדיוק מה שאנחנו רוצים, לא?']
];
/* חלוקת ציר הזמן (0–1 לאורך הגלילה) */
const T = {storyA:.03, storyB:.80, gateIn:.5, cruise1:.88, open0:.66, open1:.78, enter0:.88, enter1:1};

/* ===== כתוביות ===== */
const capsEl=document.getElementById('caps');
(function(){
  const w=STORY.map(s=>1+s.join('').length/55), sum=w.reduce((a,b)=>a+b,0);
  let cur=T.storyA;
  STORY.forEach((s,i)=>{
    const span=(T.storyB-T.storyA)*w[i]/sum;
    const e=document.createElement('div'); e.className='cap';
    e.innerHTML=s[0]+(s[1]?`<small>${s[1]}</small>`:'');
    capsEl.appendChild(e);
    STORY[i]={a:cur,b:cur+span,el:e}; cur+=span;
  });
})();

/* ===== קיר התמונות: אריחים קטנים וצפופים, מסונרי לפי יחס התמונה האמיתי ===== */
const wall=document.getElementById('wall');
let wallH=0, lastCols=0;
const REPEAT=2;                       /* כל תמונה מופיעה פעמיים באותה תקופה — מאות אריחים */
const SEQ=(function(){
  const out=[];
  for(let c=0;c<ERAS.length;c++){
    const A=GALLERY.filter(g=>g[0]===c); if(!A.length) continue;
    out.push(...A);
    for(let r=1;r<REPEAT;r++){ const k=Math.floor(A.length*r/REPEAT)+1; out.push(...A.slice(k),...A.slice(0,k)); }
  }
  return out;
})();
function buildWall(){
  const cols=innerWidth<860?6:12; if(cols===lastCols) return; lastCols=cols;
  wall.innerHTML='';
  const colEls=[],heights=Array(cols).fill(0);
  for(let c=0;c<cols;c++){const d=document.createElement('div');d.className='col';wall.appendChild(d);colEls.push(d)}
  SEQ.forEach((g,i)=>{
    const [cat,path,w,h]=g, r=h/w;
    let c=0; for(let k=1;k<cols;k++) if(heights[k]<heights[c]) c=k;
    heights[c]+=r+.03;
    const t=document.createElement('div'); t.className='tile'; t.style.aspectRatio=`${w}/${h}`;
    const hue=24+(i/SEQ.length)*170, l=20+((i*37)%17);
    t.style.background=`linear-gradient(${140+i*7}deg,hsl(${hue} 36% ${l}%),hsl(${hue+20} 30% ${l-7}%))`;
    const img=new Image(); img.loading='lazy'; img.decoding='async'; img.alt='';
    img.src='/images/'+path.split('/').map(encodeURIComponent).join('/');
    img.onerror=()=>{img.remove()};
    t.appendChild(img); colEls[c].appendChild(t);
  });
  measure();
}
function measure(){wallH=wall.offsetHeight}


/* ===== אנימציה ===== */
const $=id=>document.getElementById(id);
const trailPath=$('trailPath'),trailSvg=$('trail'),hero=$('hero'),wallScale=$('wallScale'),reveal=$('reveal'),revealIn=$('revealIn'),gate=$('gate'),
      dl=$('dl'),dr=$('dr'),glow=$('glow'),hint=$('hint'),brand=$('brand'),era=$('era');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let eraIdx=-1;

const gateTitle=document.querySelector('.gate-title'),cloud=$('cloud'),cloudPhoto=$('cloudPhoto'),guidePath=$('guidePath');

function render(forceP){
  const W=innerWidth,H=innerHeight,mobile=W<700;
  const total=hero.offsetHeight-H;
  const p=forceP!==undefined?forceP:clamp(-hero.getBoundingClientRect().top/total,0,1);

  /* קיר התמונות: הגלילה היא הזמן */
  const wp=clamp(p/T.enter0,0,1);
  wall.style.transform=`translate3d(0,${-wp*Math.max(0,wallH-H*1.1)}px,0)`;
  wallScale.style.transform=`scale(${1+smooth(T.open0,1,p)*.3})`;

  /* תווית תקופה */
  const idx=SEQ.length?SEQ[Math.min(SEQ.length-1,Math.floor(wp*SEQ.length))][0]:0;
  if(idx!==eraIdx){eraIdx=idx;era.textContent=ERAS[idx]}
  era.style.opacity=smooth(.015,.05,p)*(1-smooth(T.storyB-.02,T.storyB+.01,p));

  /* גיאומטריה: השער בראש הדף (במרכז); מעליו הענן עם תמונת ההורים שמגיע אליו בשיוט */
  const aw=Math.min(mobile?170:210,W*.46), ah=Math.min(mobile?250:300,H*.36);
  const cwE=Math.min(mobile?210:266,W*.57), chE=cwE*.617;
  const stackH=chE*.78+ah, top0=Math.max(mobile?100:70,(H-stackH)/2-H*.07);
  const Gx=W/2, Gy=top0+chE*.78+ah/2, Ex=Gx, Ey=top0+chE/2;   /* עין הספירלה = מקום הענן מעל השער */

  /* שיוט חלק על ספירלת זהב לוגריתמית (פי φ בכל רבע סיבוב), נגד כיוון השעון: משמאל-למטה, לאורך תחתית הדף,
     למעלה בצד ימין, מעל הראש, ופנימה אל העין בראש הדף */
  const sx=W*(mobile?.46:.5), sy=H*(mobile?.58:.6), th0=Math.PI*.75, turns=1.5;
  const pathAt=(t)=>{
    t=clamp(t,0,1); const e=lerp(t,ease(t),.35);
    const R=Math.pow(PHI,-4*turns*e), th=th0-turns*2*Math.PI*e;
    const cw=lerp(cwE*1.22,cwE,e), hh=cw*.617;
    return {x:clamp(Ex+R*sx*Math.cos(th),cw/2+8,W-cw/2-8), y:clamp(Ey+R*sy*Math.sin(th),hh/2+(mobile?96:60),H), cw};
  };
  const tp=clamp(p/T.cruise1,0,1);
  const P0=pathAt(tp), dT=.004;
  const Pa=pathAt(Math.min(1,tp+dT)), Pb=pathAt(Math.max(0,Math.min(tp,1-dT)-dT));
  const bank=clamp((Pa.x-Pb.x)/(Math.hypot(Pa.x-Pb.x,Pa.y-Pb.y)||1)*-5,-5,5);
  /* מדריך הספירלה (קו מנוקד עדין) ועקבות הדרך שכבר נסעה */
  { const fade=smooth(.02,.08,p)*(1-smooth(T.open1,T.enter0,p));
    let g=''; for(let i=0;i<=160;i++){const pt=pathAt(i/160); g+=(i?'L':'M')+pt.x.toFixed(1)+' '+pt.y.toFixed(1)}
    guidePath.setAttribute('d',g); trailSvg.style.opacity=fade;
    let d=''; const N=Math.max(2,Math.ceil(tp*140));
    for(let i=0;i<=N;i++){const pt=pathAt(tp*i/N); d+=(i?'L':'M')+pt.x.toFixed(1)+' '+pt.y.toFixed(1)}
    trailPath.setAttribute('d',tp>.002?d:''); }

  /* כתוביות */
  const f=.012;
  STORY.forEach(c=>{
    const k=smooth(c.a,c.a+f,p)*(1-smooth(c.b-f,c.b,p));
    c.el.style.opacity=k; c.el.style.transform=`translateY(${(1-k)*18}px)`;
  });
  capsEl.style.opacity=1-smooth(T.storyB-.01,T.storyB+.03,p);
  hint.style.opacity=1-smooth(.005,.03,p);
  brand.style.opacity=1-smooth(T.storyB-.02,T.storyB+.04,p);

  /* השער: מופיע בקצה הספירלה; כשנשארו ~25% מהשיוט הוא נפתח והתמונה מתפוגגת; ואז נכנסים */
  const q=ease(clamp((p-T.enter0)/(T.enter1-T.enter0),0,1));
  const dop=ease(clamp((p-T.open0)/(T.open1-T.open0),0,1));
  const cx=lerp(Gx,W/2,q), cy=lerp(Gy,H/2,q);
  gate.style.width=aw+'px'; gate.style.height=ah+'px';
  gate.style.left=cx+'px'; gate.style.top=cy+'px';
  const S=Math.max(W/aw,H/ah)*1.6, sc=lerp(1,S,q*q);
  gate.style.transform=`translate(-50%,-50%) scale(${sc})`;
  gate.style.opacity=smooth(T.gateIn,T.gateIn+.08,p)*(1-smooth(.2,.7,q));
  dl.style.transform=`rotateY(${dop*84}deg)`;
  dr.style.transform=`rotateY(${-dop*84}deg)`;
  glow.style.transform=`translate(${cx-W/2}px,${cy-H/2}px)`;
  glow.style.opacity=smooth(T.open0-.03,T.open1,p)*(1-smooth(.3,.9,q));

  gateTitle.style.opacity=smooth(T.storyB-.02,T.storyB+.03,p)*(1-smooth(0,.25,q));

  /* הענן והתמונה: שטים על הספירלה; בפתיחת השער התמונה מתפוגגת */
  const ca=smooth(.004,.03,p), cd=smooth(T.open0,T.open0+.07,p);
  cloud.style.width=P0.cw+'px'; cloud.style.left=P0.x+'px';
  cloud.style.top=(P0.y-cd*22)+'px';
  cloud.style.transform=`translate(-50%,-50%) rotate(${bank.toFixed(2)}deg)`;
  cloud.style.opacity=ca*(1-smooth(T.open0+.03,T.open0+.1,p));
  cloudPhoto.style.opacity=1-cd;
  cloudPhoto.style.filter=cd>0?`blur(${(cd*16).toFixed(1)}px)`:'none';
  cloudPhoto.style.transform=`translate(-50%,-50%) scale(${1+cd*.14})`;

  /* חשיפת האתר מתוך הקשת (גדלה יחד עם השער) */
  const il=(cx-aw*sc/2)/W*100, ir=(W-cx-aw*sc/2)/W*100, it=(cy-ah*sc/2)/H*100, ib=(H-cy-ah*sc/2)/H*100, rad=aw*sc/2;
  reveal.style.clipPath=`inset(${it}% ${ir}% ${ib}% ${il}% round ${rad}px ${rad}px 0 0)`;
  reveal.style.opacity=smooth(T.open0-.005,T.open0+.03,p);
  const ri=smooth(.5,.95,q);
  revealIn.style.opacity=ri; revealIn.style.transform=`translateY(${(1-ri)*26}px) scale(${lerp(.94,1,ri)})`;
  reveal.classList.toggle('on',q>.9);
}

/* מעבר עכבר: זרקור שמגלה את התמונות סביב הסמן */
if(matchMedia('(hover:hover)').matches){
  const st=$('stage'); let mx=-999,my=-999,pend=false;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(!pend){pend=true;requestAnimationFrame(()=>{st.style.setProperty('--mx',mx+'px');st.style.setProperty('--my',my+'px');pend=false})}},{passive:true});
  document.addEventListener('mouseleave',()=>{st.style.setProperty('--mx','-999px')});
}

buildWall();
if(reduce){
  hero.style.height='auto'; $('stage').style.position='relative'; $('stage').style.height='100vh'; render(1);
}else{
  let ticking=false;
  addEventListener('scroll',()=>{ if(!ticking){ticking=true;requestAnimationFrame(()=>{render();ticking=false})}},{passive:true});
  addEventListener('resize',()=>{buildWall();measure();render()});
  addEventListener('load',()=>{measure();render()});
  render();
}

