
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
const T = {storyA:.03, storyB:.80, gateIn:.05, cruise1:.88, open0:.66, open1:.78, enter0:.88, enter1:1};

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

/* ===== הקלנועית התלת־ממדית (Three.js) — מרחפת מעל הגלריה, רק בהירו ===== */
const S3={x:0,y:0,h:285,tx:0,ty:1,vis:true};   /* x,y = נקודת המגע עם הקרקע; tx,ty = כיוון הנסיעה על המסך */
const gateTitle=document.querySelector('.gate-title'),cloud=$('cloud'),cloudPhoto=$('cloudPhoto'),guidePath=$('guidePath');
const TILT=.5;                                  /* זווית המצלמה: הקרקע (הגלריה) נראית מלמעלה */
const scoot=(function(){
  const T3=window.THREE; if(!T3) return null;
  let renderer;
  try{ renderer=new T3.WebGLRenderer({canvas:document.getElementById('scooter3d'),alpha:true,antialias:true}); }catch(err){ return null }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.outputEncoding=T3.sRGBEncoding;
  renderer.toneMapping=T3.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0;
  const scene=new T3.Scene();
  const cam=new T3.OrthographicCamera(0,1,1,0,-4000,4000);

  /* סביבת שיקופים: שמיים חמים + שלושה פאנלי אור */
  const env=new T3.Scene();
  const sg=new T3.SphereGeometry(50,32,16), pos=sg.attributes.position, col=[];
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i)/50;
    const c=y>0?new T3.Color(1,.9,.78).multiplyScalar(.12+y*.7):new T3.Color(.3,.22,.17).multiplyScalar(.08+(1+y)*.12);
    col.push(c.r,c.g,c.b);
  }
  sg.setAttribute('color',new T3.Float32BufferAttribute(col,3));
  env.add(new T3.Mesh(sg,new T3.MeshBasicMaterial({side:T3.BackSide,vertexColors:true})));
  const panel=(w,h,x,y,z,s)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(s,s,s*.92),side:T3.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
  panel(30,14,-25,22,25,3.2); panel(18,30,32,6,12,1.6); panel(44,6,0,32,-18,2.4);
  const pm=new T3.PMREMGenerator(renderer);
  scene.environment=pm.fromScene(env,.03).texture;

  const key=new T3.DirectionalLight(0xfff0d6,1.5); key.position.set(-300,500,600); scene.add(key);
  const rim=new T3.DirectionalLight(0x8fd0d8,.9); rim.position.set(400,200,-500); scene.add(rim);
  scene.add(new T3.HemisphereLight(0xffeedd,0x2a1f1a,.2));

  /* ---------- בניית הדגם ---------- */
  const V=(x,y,z)=>new T3.Vector3(x,y,z);
  function rbox(w,h,d,r,mat){
    r=Math.min(r,w/2-.002,h/2-.002);
    const x=-w/2,y=-h/2,s=new T3.Shape();
    s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
    const b=r*.5;
    const g=new T3.ExtrudeGeometry(s,{depth:Math.max(.004,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b*.9,bevelSegments:3,curveSegments:6});
    g.translate(0,0,-(d-2*b)/2);
    return new T3.Mesh(g,mat);
  }
  const model=new T3.Group();
  const red=new T3.MeshPhysicalMaterial({color:0x6e0b24,metalness:.55,roughness:.32,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.1});
  const leather=new T3.MeshStandardMaterial({color:0x0e0e10,roughness:.6,metalness:.0,envMapIntensity:.35});
  const black=new T3.MeshStandardMaterial({color:0x0f0f11,roughness:.5,metalness:.3,envMapIntensity:.5});
  const rubber=new T3.MeshStandardMaterial({color:0x0d0d0e,roughness:.95});
  const rimM=new T3.MeshStandardMaterial({color:0x9ea3a9,metalness:.9,roughness:.3,envMapIntensity:.8});
  const roofM=new T3.MeshStandardMaterial({color:0xd9d5cb,roughness:.5,metalness:.0,envMapIntensity:.6,side:T3.DoubleSide});
  const amber=new T3.MeshStandardMaterial({color:0xffa21a,emissive:0xff8a00,emissiveIntensity:1,roughness:.3});
  const put=(m,x,y,z,rx,ry,rz)=>{m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);model.add(m);return m};
  const rod=(r,a,b,mat,seg)=>{const v=new T3.Vector3().subVectors(b,a),L=v.length();
    const m=new T3.Mesh(new T3.CylinderGeometry(r,r,L,seg||12),mat);
    m.position.copy(a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());model.add(m);return m};

  /* שלדה וקליפות אדומות */
  put(rbox(.6,.06,.84,.02,black),0,.26,.1);
  [-1,1].forEach(s=>put(rbox(.2,.03,.24,.01,rubber),s*.17,.3,.36));
  put(rbox(.64,.2,.46,.09,red),0,.35,.68);
  put(rbox(.44,.15,.36,.07,red),0,.5,.62);
  put(rbox(.62,.32,.58,.09,red),0,.44,-.4);
  [-1,1].forEach(s=>put(rbox(.1,.24,.42,.04,red),s*.36,.31,-.42));
  put(rbox(.74,.06,.06,.02,black),0,.27,.95);
  put(rbox(.68,.07,.06,.02,black),0,.27,-.74);

  /* גלגלים */
  const wheels=[];
  function wheel(x,y,z,r,wd){
    const w=new T3.Group();
    const cyl=(rr,l,m)=>{const c=new T3.Mesh(new T3.CylinderGeometry(rr,rr,l,28),m);c.rotation.z=Math.PI/2;w.add(c)};
    cyl(r,wd,rubber); cyl(r*.62,wd*1.05,rimM); cyl(r*.2,wd*1.12,black);
    const tor=new T3.Mesh(new T3.TorusGeometry(r*.97,wd*.16,8,28),rubber); tor.rotation.y=Math.PI/2; tor.position.x=wd/2; w.add(tor);
    const tor2=tor.clone(); tor2.position.x=-wd/2; w.add(tor2);
    for(let i=0;i<5;i++){                       /* חישורים — כדי שרואים את הגלגל מסתובב */
      const sp=new T3.Object3D(); sp.rotation.x=i*Math.PI*2/5;
      const bx=new T3.Mesh(new T3.BoxGeometry(wd*1.12,r*.5,r*.09),black); bx.position.y=r*.36; sp.add(bx); w.add(sp);
    }
    for(let i=0;i<18;i++){                      /* דפוס סוליה על הצמיג */
      const lg=new T3.Object3D(); lg.rotation.x=i*Math.PI*2/18;
      const bx=new T3.Mesh(new T3.BoxGeometry(wd*.95,r*.07,r*.16),rubber); bx.position.y=r*1.0; lg.add(bx); w.add(lg);
    }
    w.position.set(x,y,z); model.add(w); wheels.push({g:w,r});
  }
  [-1,1].forEach(s=>{wheel(s*.34,.17,.68,.17,.12);wheel(s*.37,.19,-.45,.19,.14)});

  /* הגה, עמוד, מראות, איתותים */
  rod(.055,V(0,.5,.5),V(0,1.0,.22),red,16);
  put(rbox(.26,.15,.2,.05,red),0,1.05,.2,-.25);
  put(rbox(.17,.07,.03,.01,black),0,1.07,.09,-.25);
  const bar=new T3.Mesh(new T3.TorusGeometry(.27,.016,8,28,Math.PI),black); put(bar,0,1.12,.1,-Math.PI/2);
  [-1,1].forEach(s=>{
    rod(.024,V(s*.27,1.12,.1),V(s*.27,1.12,-.05),leather);
    rod(.01,V(s*.27,1.13,.12),V(s*.33,1.36,.1),black);
    const mir=new T3.Mesh(new T3.SphereGeometry(.07,16,12),black); mir.scale.set(1,.78,.16); put(mir,s*.34,1.4,.1,0,s*.35,0);
    put(rbox(.1,.055,.06,.02,amber),s*.16,.95,.27);
  });

  /* סל רשת */
  const cv=document.createElement('canvas'); cv.width=cv.height=64; const cx=cv.getContext('2d');
  cx.fillStyle='#000'; cx.fillRect(0,0,64,64); cx.strokeStyle='#fff'; cx.lineWidth=9; cx.strokeRect(0,0,64,64);
  const tex=new T3.CanvasTexture(cv); tex.wrapS=tex.wrapT=T3.RepeatWrapping; tex.repeat.set(4,2);
  const basketM=new T3.MeshStandardMaterial({color:0x26262a,roughness:.55,metalness:.45,alphaMap:tex,transparent:true,alphaTest:.45,side:T3.DoubleSide});
  put(new T3.Mesh(new T3.BoxGeometry(.42,.2,.3),basketM),0,.76,.62);
  rod(.012,V(0,.56,.52),V(0,.7,.62),black);

  /* מושב ספה כפול */
  put(rbox(.58,.1,.52,.045,leather),0,.64,-.12);
  put(rbox(.58,.52,.11,.05,leather),0,.95,-.43,-.1);
  [-1,1].forEach(s=>{
    put(rbox(.2,.18,.1,.05,leather),s*.15,1.28,-.46,-.1);
    put(rbox(.07,.06,.3,.02,leather),s*.33,.84,-.18);
  });

  /* גגון */
  const R=.58,half=.78;
  const roof=new T3.Mesh(new T3.CylinderGeometry(R,R,1.2,40,1,true,Math.PI-half,half*2),roofM);
  roof.rotation.x=Math.PI/2; roof.position.set(0,1.64-R,.06); model.add(roof);
  const ey=1.64-R+R*Math.cos(half), ex=R*Math.sin(half);
  [-1,1].forEach(s=>{
    rod(.02,V(s*ex,ey,-.54),V(s*ex,ey,.66),roofM);
    rod(.018,V(s*(ex-.04),.6,-.47),V(s*ex,ey,-.47),black);
    const curve=new T3.CatmullRomCurve3([V(s*.36,.55,.56),V(s*.4,1.05,.62),V(s*ex,ey,.58)]);
    model.add(new T3.Mesh(new T3.TubeGeometry(curve,20,.02,8),black));
  });
  put(rbox(.46,.09,.025,.01,black),0,1.38,.46);


  /* ---------- ההורים על הספסל ---------- */
  const skinM=new T3.MeshStandardMaterial({color:0xd8a07c,roughness:.65,envMapIntensity:.4});
  const skinW=new T3.MeshStandardMaterial({color:0xe2ab8c,roughness:.65,envMapIntensity:.4});
  const jacketM=new T3.MeshStandardMaterial({color:0x3a3a48,roughness:.72,envMapIntensity:.45});
  const coatW=new T3.MeshStandardMaterial({color:0x2c2c36,roughness:.72,envMapIntensity:.45});
  const pants=new T3.MeshStandardMaterial({color:0x17171c,roughness:.8,envMapIntensity:.3});
  const white=new T3.MeshStandardMaterial({color:0xeeeeea,roughness:.9,envMapIntensity:.3});
  const dark=new T3.MeshStandardMaterial({color:0x0a0a0c,roughness:.8});
  const gold=new T3.MeshStandardMaterial({color:0xd9b24a,metalness:.9,roughness:.25});
  const limb=(r,a,b,mat)=>{const v=new T3.Vector3().subVectors(b,a),L=Math.max(.002,v.length()-2*r);
    const m=new T3.Mesh(new T3.CapsuleGeometry(r,L,6,12),mat);
    m.position.copy(a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.clone().normalize());model.add(m);return m};
  const ball=(r,mat,x,y,z,sx,sy,sz)=>{const m=new T3.Mesh(new T3.SphereGeometry(r,18,14),mat);m.scale.set(sx||1,sy||1,sz||1);m.position.set(x,y,z);model.add(m);return m};
  function person(o){
    const x=o.x;
    [-1,1].forEach(sd=>{                                   /* רגליים */
      const lx=x+sd*.065;
      limb(.07,V(lx,.77,-.24),V(lx,.78,.1),pants);
      limb(.06,V(lx,.77,.12),V(lx,.38,.27),pants);
      put(rbox(.09,.07,.17,.03,dark),lx,.33,.33);
    });
    const tor=new T3.Mesh(new T3.CapsuleGeometry(.115,.16,6,14),o.coat); tor.scale.set(1.18,1,.88); put(tor,x,.97,-.26);
    [.86,.94,1.02,1.09].forEach(y=>{const b=new T3.Mesh(new T3.TorusGeometry(.118,.011,6,22),o.coat); b.scale.set(1.18,.88,1); put(b,x,y,-.26,Math.PI/2);});
    ball(.07,o.coat,x-.14,1.1,-.26); ball(.07,o.coat,x+.14,1.1,-.26);
    limb(.05,V(x,1.13,-.26),V(x,1.2,-.25),o.skin);         /* צוואר */
    const hy=1.27,hz=-.245;
    ball(.083,o.skin,x,hy,hz,1,1.08,1);                    /* ראש */
    [-1,1].forEach(sd=>{ball(.011,dark,x+sd*.03,hy+.012,hz+.077);});  /* עיניים */
    const sm=new T3.Mesh(new T3.TorusGeometry(.028,.0055,6,14,Math.PI),dark); sm.rotation.z=Math.PI; put(sm,x,hy-.022,hz+.078);
    o.extra(x,hy,hz);
    o.arms.forEach(a=>{limb(.04,a[0],a[1],o.coat);limb(.035,a[1],a[2],o.coat);ball(.036,o.skin,a[2].x,a[2].y,a[2].z)});
  }
  person({x:.15,skin:skinM,coat:jacketM,
    extra:(x,hy,hz)=>{
      [-1,1].forEach(sd=>ball(.032,white,x+sd*.082,hy+.01,hz-.005,.8,1.2,1));   /* שיער לבן בצדדים */
      ball(.05,white,x,hy-.045,hz+.05,1.1,.75,.9);                               /* זקן */
      const k=new T3.Mesh(new T3.SphereGeometry(.07,16,8,0,Math.PI*2,0,Math.PI/2),dark); put(k,x,hy+.058,hz,-.05);  /* כיפה */
    },
    arms:[[V(.29,1.1,-.26),V(.31,.97,-.12),V(.255,1.1,-.02)],[V(.01,1.1,-.26),V(0,.97,-.1),V(.0,1.1,-.14)]]});
  person({x:-.15,skin:skinW,coat:coatW,
    extra:(x,hy,hz)=>{
      ball(.088,dark,x,hy+.04,hz-.012,1.05,.55,1.05);                            /* כומתה */
      ball(.012,dark,x,hy+.075,hz-.012);
      [-1,1].forEach(sd=>ball(.011,gold,x+sd*.086,hy-.025,hz));                  /* עגילים */
      ball(.05,new T3.MeshStandardMaterial({color:0x7a7a80,roughness:.9}),x,hy-.01,hz-.06,1.4,1.1,.8); /* שיער אפור */
    },
    arms:[[V(-.29,1.1,-.26),V(-.31,.95,-.15),V(-.26,.83,-.02)],[V(-.01,1.1,-.26),V(.0,.95,-.15),V(-.06,.83,-.04)]]});

  model.position.y=0;
  const pivot=new T3.Group(); pivot.add(model); scene.add(pivot);

  /* ---------- לולאת רינדור: הקלנועית נוסעת על הקרקע ---------- */
  const tilt=new T3.Group(); tilt.rotation.x=TILT; tilt.add(pivot); scene.add(tilt);
  const sinA=Math.sin(TILT);
  const sm={x:0,y:0,h:0,yaw:0,init:false,spin:0,px:0,py:0};
  const shadow=document.getElementById('fshadow');
  let W=0,H=0;
  function size(){
    W=window.innerWidth;H=window.innerHeight;
    renderer.setSize(W,H,false);
    cam.left=0;cam.right=W;cam.top=H;cam.bottom=0;cam.updateProjectionMatrix();
  }
  size();
  function frame(now){
    const yawT=Math.atan2(S3.tx, S3.ty/sinA);              /* הקלנועית פונה לכיוון הספירלה */
    if(!sm.init){sm.x=S3.x;sm.y=S3.y;sm.h=S3.h;sm.yaw=yawT;sm.px=S3.x;sm.py=S3.y;sm.init=true}
    const k=.18;
    sm.x+=(S3.x-sm.x)*k; sm.y+=(S3.y-sm.y)*k; sm.h+=(S3.h-sm.h)*k;
    let dy=yawT-sm.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); sm.yaw+=dy*.15;
    const sc=sm.h/1.7;
    /* גלגול: המרחק שנסעה לאורך כיוון הנסיעה, חלקי רדיוס הגלגל */
    const gx=sm.x-sm.px, gz=(sm.y-sm.py)/sinA;
    const dist=(gx*Math.sin(sm.yaw)+gz*Math.cos(sm.yaw))/sc;
    sm.px=sm.x; sm.py=sm.y; sm.spin+=dist;
    wheels.forEach(w=>{w.g.rotation.x=sm.spin/w.r});
    pivot.scale.setScalar(sc);
    pivot.position.set(sm.x,0,-(H-sm.y)/sinA);
    pivot.rotation.y=sm.yaw;
    renderer.domElement.style.opacity=S3.alpha===undefined?1:S3.alpha;
    renderer.render(scene,cam);
    if(shadow){
      const w=sm.h*.95;
      shadow.style.width=w+'px'; shadow.style.height=(w*.34)+'px';
      shadow.style.transform=`translate3d(${sm.x-w/2}px,${sm.y-w*.17}px,0) rotate(${Math.atan2(S3.ty,S3.tx)*0+0}rad)`;
      shadow.style.opacity=.7*(S3.alpha===undefined?1:S3.alpha);
    }
  }
  return {frame,size,canvas:renderer.domElement};
})();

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

  /* גיאומטריה: השער יושב ב"עין" של ספירלת הזהב, למעלה במרכז; מעליו ענן שנושא את תמונת ההורים */
  const aw=Math.min(mobile?170:210,W*.46), ah=Math.min(mobile?250:300,H*.36);
  const cw=Math.min(mobile?330:440,W*.9), chh=cw*.617;
  const stackH=chh*.78+ah, top0=Math.max(mobile?100:70,(H-stackH)/2-H*.07);
  const cloudY=top0+chh/2, Gx=W/2, Gy=top0+chh*.78+ah/2;
  const Ex=Gx, Ey=Gy+ah*.3;                         /* סף השער */

  /* שיוט חלק על ספירלת זהב לוגריתמית (גדילה פי φ בכל רבע סיבוב) אל סף השער */
  const h0=mobile?190:285, h1=ah*.34;
  const r0=Math.min(W,H)*(mobile?.5:.44), th0=Math.PI*.75, turns=1.5;
  const pathAt=(t)=>{
    t=clamp(t,0,1); const e=lerp(t,ease(t),.3), hh=lerp(h0,h1,e), hw=hh*.5;
    const R=r0*Math.pow(PHI,-4*turns*e), th=th0+turns*2*Math.PI*e;
    let x=Ex+R*Math.cos(th), y=Ey+R*Math.sin(th);
    x=clamp(x,hw+8,W-hw-8); y=clamp(y,hh/2+8,H-hh/2-8);
    return {x,y,hh};
  };
  const tp=clamp(p/T.cruise1,0,1);
  const P0=pathAt(tp), dT=.004;
  const Pa=pathAt(Math.min(1,tp+dT)), Pb=pathAt(Math.max(0,Math.min(tp,1-dT)-dT));
  let tx=Pa.x-Pb.x, ty=Pa.y-Pb.y; const tl=Math.hypot(tx,ty)||1; tx/=tl; ty/=tl;
  S3.x=P0.x; S3.y=P0.y+P0.hh*.3; S3.h=P0.hh; S3.tx=tx; S3.ty=ty;
  S3.alpha=1-smooth(.9,1,tp);
  const hr=hero.getBoundingClientRect(); S3.vis=hr.bottom>0&&hr.top<H;
  /* מדריך הספירלה (קו מנוקד עדין) ועקבות הדרך שכבר נסעה */
  { const fade=smooth(T.gateIn,T.gateIn+.06,p)*(1-smooth(T.open1,T.enter0,p));
    let g=''; for(let i=0;i<=160;i++){const pt=pathAt(i/160); g+=(i?'L':'M')+pt.x.toFixed(1)+' '+(pt.y+pt.hh*.3).toFixed(1)}
    guidePath.setAttribute('d',g); trailSvg.style.opacity=fade;
    let d=''; const N=Math.max(2,Math.ceil(tp*140));
    for(let i=0;i<=N;i++){const pt=pathAt(tp*i/N); d+=(i?'L':'M')+pt.x.toFixed(1)+' '+(pt.y+pt.hh*.3).toFixed(1)}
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
  gate.style.opacity=smooth(T.gateIn,T.gateIn+.06,p)*(1-smooth(.2,.7,q));
  dl.style.transform=`rotateY(${dop*84}deg)`;
  dr.style.transform=`rotateY(${-dop*84}deg)`;
  glow.style.transform=`translate(${cx-W/2}px,${cy-H/2}px)`;
  glow.style.opacity=smooth(T.open0-.03,T.open1,p)*(1-smooth(.3,.9,q));

  gateTitle.style.opacity=smooth(T.storyB-.02,T.storyB+.03,p);

  /* הענן והתמונה */
  const ca=smooth(T.gateIn+.01,T.gateIn+.09,p), cd=smooth(T.open0,T.open0+.07,p);
  cloud.style.width=cw+'px'; cloud.style.left=Gx+'px';
  cloud.style.top=(cloudY+(1-ca)*34-cd*22)+'px';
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
  if(scoot) scoot.frame(0);
}else{
  let ticking=false;
  addEventListener('scroll',()=>{ if(!ticking){ticking=true;requestAnimationFrame(()=>{render();ticking=false})}},{passive:true});
  addEventListener('resize',()=>{buildWall();measure();if(scoot)scoot.size();render()});
  addEventListener('load',()=>{measure();render()});
  render();
  if(scoot){ (function loop(now){ requestAnimationFrame(loop); if(S3.vis) scoot.frame(now); })(performance.now()); }
}

