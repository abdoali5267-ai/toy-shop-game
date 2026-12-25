'use strict';
/* مجسمات اللعب: كل دالة بترجع مجموعة ثلاثية الأبعاد واقفة على الأرض وباصة لقدام (+z) */
const T=THREE, PI=Math.PI;
const K={red:'#e8402f',yel:'#ffc62e',teal:'#12a59c',blue:'#2f7de0',pink:'#ff7fa5',org:'#ff8a2b',pur:'#8b5bd6',grn:'#4bb44a',cream:'#fff3dc',ink:'#3a1d12',white:'#ffffff',brown:'#b06a35',skin:'#f3bd92',grey:'#a9b4bd'};
const mats={}, geos={};
const M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new T.MeshStandardMaterial({color:c,roughness:.42,envMapIntensity:.4,...o}))};
const G=(k,f)=>geos[k]||(geos[k]=f());
const Sp=r=>G('s'+r,()=>new T.SphereGeometry(r,28,20));
const Cy=(a,b,h,n=28)=>G('c'+[a,b,h,n],()=>new T.CylinderGeometry(a,b,h,n));
const Ca=(r,l)=>G('p'+[r,l],()=>new T.CapsuleGeometry(r,l,8,20));
const To=(r,t,a=PI*2)=>G('t'+[r,t,a],()=>new T.TorusGeometry(r,t,12,36,a));
const RB=(w,h,d,r=.08)=>G('b'+[w,h,d,r],()=>{
  const b=r*.5,x=w/2-b,y=h/2-b,q=Math.min(r,x,y),s=new T.Shape();
  s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);
  s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:5});
  g.translate(0,0,-(d-2*b)/2);return g});
const StarG=(R=.3,d=.1)=>G('st'+[R,d],()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?R*.52:R;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.04,bevelSize:.04,bevelSegments:3});g.translate(0,0,-d/2);return g});
/* أنبوبة عضوية بتخانات مختلفة: للديل والجسم والشعر */
function taper(pts,rad,seg=26,n=16){
  const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),f=c.computeFrenetFrames(seg),v=[],ix=[];
  for(let i=0;i<=seg;i++){const t=i/seg,p=c.getPoint(t),q=t*(rad.length-1),j=Math.min(rad.length-2,Math.floor(q)),e=q-j,s=e*e*(3-2*e),r=rad[j]*(1-s)+rad[j+1]*s;
    const u=c.getUtoTmapping(t),k=Math.round(u*seg);
    for(let a=0;a<n;a++){const w=a/n*PI*2,N=f.normals[k],B=f.binormals[k];v.push(p.x+r*(Math.cos(w)*N.x+Math.sin(w)*B.x),p.y+r*(Math.cos(w)*N.y+Math.sin(w)*B.y),p.z+r*(Math.cos(w)*N.z+Math.sin(w)*B.z))}}
  for(let i=0;i<seg;i++)for(let a=0;a<n;a++){const b=(a+1)%n,x=i*n+a,y=i*n+b;ix.push(x,y,x+n,y,y+n,x+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
/* إضافة قطعة */
function A(p,g,c,x=0,y=0,z=0,r,s){const m=new T.Mesh(g,typeof c==='string'?M(c):c);m.position.set(x,y,z);if(r)m.rotation.set(...r);if(s)Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const Gr=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const DS=o=>({...o,side:T.DoubleSide});
/* نص أو رسم على لوحة */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function textTex(txt,{w=256,h=128,bg=null,fg=K.ink,size=80,font='Lalezar'}={}){return canvasTex(w,h,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}x.fillStyle=fg;x.font=`${size}px ${font}, "Baloo Bhaijaan 2", Tahoma, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(txt,w/2,h/2+size*.06)})}
const faceMat=t=>new T.MeshStandardMaterial({map:t,roughness:.5});
/* وش: عيون وحواجب وخدود وابتسامة */
function face(p,{y=0,z=.4,gap=.15,e=.085,smile=.1,sy=-.17,cheek=K.pink,iris='#3a1d12',brow=null,sz=z}={}){
  const eyes=[];for(const s of[-1,1]){const g=Gr(p,s*gap,y,z);A(g,Sp(1),K.white,0,0,0,null,[e,e*1.2,e*.5]);A(g,Sp(1),iris,-s*e*.12,0,e*.32,null,[e*.62,e*.8,e*.32]);A(g,Sp(1),M('#ffffff',{emissive:'#ffffff',emissiveIntensity:.6}),e*.18,e*.32,e*.58,null,e*.2);
    if(brow)A(g,Ca(e*.17,e*1.1),brow,0,e*1.75,e*.1,[0,0,PI/2-s*.18]);eyes.push(g);
    if(cheek)A(p,Sp(1),M(cheek,{roughness:.9}),s*gap*1.75,y-e*1.35,z*.9,[0,s*.5,0],[e*.62,e*.4,e*.16])}
  if(smile)A(p,To(smile,.017,PI),K.ink,0,y+sy+smile*.5,sz+.02,[0,0,PI]);
  return eyes}
const blink=(m,t)=>{const e=m.userData.eyes;if(!e)return;const k=(t+(m.id%7)*.6)%3.6,s=m.userData.sleep?.12:k<.14?.12:1;e.forEach(g=>g.scale.y=s)};
const wheel=(p,r,w,x,y,z,hub=K.yel)=>{const g=Gr(p,x,y,z);A(g,Cy(r,r,w),'#2b2a33',0,0,0,[0,0,PI/2]);A(g,To(r*.82,r*.18),'#2b2a33',0,0,0,[0,PI/2,0]);const s=Math.sign(x)||1;A(g,Cy(r*.55,r*.55,w+.05),hub,0,0,0,[0,0,PI/2]);for(let i=0;i<5;i++){const a=i*PI*.4;A(g,Sp(r*.1),K.white,s*(w/2+.02),Math.cos(a)*r*.36,Math.sin(a)*r*.36)}return g};

const Toy={
car(){const g=Gr(),b=Gr(g,0,.06,0),w=[];
  A(b,RB(.92,.3,1.9,.13),K.red,0,.34,0);A(b,taper([[0,.42,-.5],[0,.52,-.2],[0,.62,.05],[0,.45,.55]],[.02,.3,.3,.03]),K.red,0,0,0,null,[1.15,.85,1]);
  A(b,taper([[0,.5,-.42],[0,.62,-.2],[0,.64,.02],[0,.5,.34]],[.02,.29,.27,.03]),M('#aee3f5',{roughness:.12,metalness:.1}),0,.1,0,null,[1.02,.9,1]);
  A(b,RB(.2,.03,1.86,.012),K.white,0,.505,0);
  A(b,RB(.98,.12,.2,.05),K.ink,0,.24,.93);A(b,RB(.98,.12,.16,.05),K.ink,0,.24,-.93);
  for(const s of[-1,1]){A(b,Sp(.1),M('#fff6c8',{emissive:'#ffe27a',emissiveIntensity:.6}),s*.3,.38,.9,null,[1,.8,.5]);A(b,Sp(.07),'#ff9b8f',s*.33,.38,-.92,null,[1.2,.7,.4]);A(b,RB(.06,.26,.12,.025),K.ink,s*.32,.58,-.8);
    for(const z of[.56,-.56]){A(b,To(.26,.05,PI),K.red,s*.46,.24,z,[0,PI/2,0]);w.push(wheel(g,.24,.18,s*.47,.24,z))}
    const n=new T.Mesh(G('num',()=>new T.CircleGeometry(.14,28)),M('#ffffff'));n.position.set(s*.468,.42,0);n.rotation.y=s*PI/2;b.add(n);const k=new T.Mesh(G('numt',()=>new T.PlaneGeometry(.22,.22)),new T.MeshBasicMaterial({map:Toy._n7||(Toy._n7=textTex('٧',{w:64,h:64,size:58})),transparent:true}));k.position.set(s*.474,.42,0);k.rotation.y=s*PI/2;b.add(k)}
  A(b,RB(1.05,.05,.26,.02),K.yel,0,.74,-.82);g.userData={wheels:w,body:b};return g},
ball(){const g=Gr();const f=[],p=(1+Math.sqrt(5))/2;
  const V=[];for(const a of[-1,1])for(const b of[-p,p])V.push([0,a,b],[a,b,0],[b,0,a]);const v=V.map(q=>new T.Vector3(...q).normalize());
  v.forEach(q=>f.push([q,2.3274,1]));for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++)if(v[i].dot(v[j])>.4&&v[j].dot(v[k])>.4&&v[i].dot(v[k])>.4)f.push([v[i].clone().add(v[j]).add(v[k]).normalize(),2.2673,0]);
  const tx=Toy._b||(Toy._b=canvasTex(512,256,(x,w,h)=>{const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ph=i/w*PI*2,th=(j+.5)/h*PI,X=-Math.cos(ph)*Math.sin(th),Y=Math.cos(th),Z=Math.sin(ph)*Math.sin(th);let a=-9,b=-9,k=0;for(const[n,d,q]of f){const e=(X*n.x+Y*n.y+Z*n.z)/d;if(e>a){b=a;a=e;k=q}else if(e>b)b=e}
    const s=Math.min(1,(a-b)/.007),c=k?[45,38,60]:[255,255,255],o=(j*w+i)*4;for(let q=0;q<3;q++)im.data[o+q]=c[q]*s+[70,60,80][q]*(1-s);im.data[o+3]=255}x.putImageData(im,0,0)}));
  const m=A(g,Sp(.5),new T.MeshStandardMaterial({map:tx,roughness:.35,envMapIntensity:.55}),0,.5,0);g.userData={ball:m};return g},
xylo(){const g=Gr(),bars=[],c=[K.red,K.org,K.yel,K.grn,K.teal,K.blue,K.pur,K.pink];
  for(const s of[-1,1])A(g,RB(2.35,.14,.12,.05),K.brown,0,.1,s*.33,[0,s*.07,0]);
  for(const x of[-1.08,1.08])for(const z of[-.36,.36])A(g,Ca(.07,.06),'#8a4e24',x,.08,z);
  c.forEach((k,i)=>{const b=Gr(g,-1+i*.286,.22,0),L=1.15-i*.075;A(b,RB(.24,.08,L,.035),k);for(const s of[-1,1])A(b,Sp(.035),K.white,0,.045,s*(L/2-.12));b.userData.key=i;bars.push(b)});
  for(const s of[-1,1]){const q=Gr(g,s*.2,.34,.12);q.rotation.set(0,s*.5+.3,.06);A(q,Cy(.025,.025,.9),K.cream,0,0,0,[PI/2,0,0]);A(q,Sp(.085),K.red,0,0,-.47)}
  g.userData={bars,sticks:g.children.slice(-2)};return g},
blocks(){const g=Gr();[['أ',K.red,-.42,0,.1],['ب',K.blue,.4,0,-.15],['ت',K.yel,0,.66,.2]].forEach(([l,c,x,y,r])=>{const b=Toy.block(l,c);b.position.set(x,y,0);b.rotation.y=r;g.add(b)});return g},
block(l,c,w=.66){const b=Gr();A(b,RB(w,.64,.66,.07),c,0,.32,0);const t=Toy['_l'+l]||(Toy['_l'+l]=textTex(l,{w:128,h:128,size:104,fg:'#fff'}));
  for(const r of[0,PI/2,PI,-PI/2]){const m=new T.Mesh(G('lp',()=>new T.PlaneGeometry(.5,.5)),Toy['_m'+l]||(Toy['_m'+l]=new T.MeshBasicMaterial({map:t,transparent:true})));const d=r%PI===0?.334:w/2+.004;m.position.set(Math.sin(r)*d,.33,Math.cos(r)*d);m.rotation.y=r;b.add(m)}return b},
rocket(){const g=Gr();const L=a=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),32);
  A(g,G('rk',()=>L([[0,.3],[.24,.3],[.34,.5],[.38,.85],[.33,1.25],[.26,1.45]])),K.cream);A(g,G('rn',()=>L([[.265,1.44],[.2,1.62],[.1,1.8],[0,1.9]])),K.red);A(g,Cy(.385,.385,.09),K.teal,0,.78,0);A(g,Cy(.2,.27,.14),'#4a4a57',0,.26,0);
  A(g,To(.14,.04),K.yel,0,1.12,.345,[-.12,0,0]);A(g,Sp(.13),M('#8fdcf5',{roughness:.1}),0,1.12,.31,null,[1,1,.5]);
  const fin=G('fin',()=>{const s=new T.Shape();s.moveTo(0,.5);s.quadraticCurveTo(.34,.36,.36,-.1);s.quadraticCurveTo(.18,.04,0,.02);const e=new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.02,bevelThickness:.02,bevelSegments:2});e.translate(0,0,-.025);return e});
  for(let i=0;i<3;i++){const f=Gr(g);f.rotation.y=PI/2+i*PI*2/3+PI;A(f,fin,K.red,.28,.3,0)}
  const fl=Gr(g,0,.2,0);A(fl,Sp(.17),M('#ffb52e',{emissive:'#ff8a1e',emissiveIntensity:1}),0,-.16,0,null,[1,2,1]);A(fl,Sp(.1),M('#fff3a8',{emissive:'#ffe65c',emissiveIntensity:1}),0,-.1,0,null,[1,1.9,1]);fl.visible=false;g.userData={flame:fl};return g},
teddy(){const g=Gr(),f='#c98343',l='#f3d3a2',b=Gr(g);
  A(b,taper([[0,.12,0],[0,.35,.02],[0,.62,0],[0,.92,0]],[.02,.4,.36,.1]),f);A(b,Sp(.29),l,0,.46,.21,null,[1,1.12,.74]);
  const legs=[],arms=[];for(const s of[-1,1]){const L=Gr(b,s*.25,.2,.12);A(L,Ca(.14,.22),f,s*.03,0,.18,[PI/2,0,-s*.25]);A(L,Sp(.15),f,s*.08,.02,.38,null,[1,1.15,.7]);A(L,Sp(.095),l,s*.085,.03,.455,null,[1,1.1,.45]);legs.push(L);
    const a=Gr(b,s*.3,.78,.03);A(a,taper([[0,0,0],[s*.12,-.14,.06],[s*.15,-.34,.16]],[.09,.115,.1]),f);A(a,Sp(.11),f,s*.15,-.36,.17);arms.push(a)}
  const h=Gr(b,0,1.12,.03);A(h,Sp(.38),f,0,.08,0,null,[1.06,.95,.95]);for(const s of[-1,1]){A(h,Sp(.145),f,s*.29,.37,-.02,null,[1,1,.6]);A(h,Sp(.09),l,s*.285,.365,.05,null,[1,1,.5])}
  A(h,Sp(.18),l,0,-.03,.3,null,[1.1,.8,.72]);A(h,Sp(.06),K.ink,0,.055,.44,null,[1.25,.85,.8]);
  const eyes=face(h,{y:.13,z:.335,gap:.155,e:.062,smile:.055,sy:-.215,sz:.425,cheek:'#ef8f7a',brow:'#8a4e24'});
  for(const s of[-1,1])A(b,Sp(.12),K.red,s*.12,.85,.27,[0,0,s*.35],[1.15,.75,.5]);A(b,Sp(.05),K.yel,0,.85,.33);
  g.userData={eyes,head:h,arms,legs,body:b};return g},
engine(){const g=Gr(),w=[];A(g,RB(.6,.14,1.15,.05),K.ink,0,.24,0);A(g,Cy(.25,.25,.72),K.blue,0,.52,.16,[PI/2,0,0]);A(g,Cy(.262,.262,.05),K.yel,0,.52,.34,[PI/2,0,0]);A(g,Cy(.262,.262,.05),K.yel,0,.52,.06,[PI/2,0,0]);A(g,Cy(.2,.2,.06),K.cream,0,.52,.53,[PI/2,0,0]);
  A(g,RB(.62,.62,.46,.06),K.red,0,.6,-.34);A(g,RB(.42,.26,.48,.05),M('#bfe9f7',{roughness:.15}),0,.72,-.34);A(g,RB(.76,.09,.6,.04),K.yel,0,.95,-.34);
  A(g,Cy(.09,.07,.24),K.ink,0,.84,.36);A(g,Cy(.14,.09,.1),K.yel,0,.98,.36);A(g,Sp(.09),K.yel,0,.78,.04);A(g,Sp(.07),M('#fff6c8',{emissive:'#ffe27a',emissiveIntensity:.7}),0,.52,.57);A(g,RB(.6,.12,.14,.05),K.red,0,.2,.6);
  for(const s of[-1,1])for(const[z,r]of[[.36,.15],[.02,.15],[-.36,.19]])w.push(wheel(g,r,.08,s*.31,r,z,K.red));g.userData={wheels:w};return g},
wagon(c){const g=Gr(),w=[];A(g,RB(.6,.1,.86,.04),K.ink,0,.24,0);for(const s of[-1,1]){A(g,RB(.07,.32,.84,.03),c,s*.28,.44,0);A(g,RB(.56,.32,.07,.03),c,0,.44,s*.39)}A(g,RB(.06,.06,.3,.02),K.ink,0,.22,.55);for(const s of[-1,1])for(const z of[.26,-.26])w.push(wheel(g,.13,.08,s*.31,.13,z));g.userData={wheels:w};return g},
train(){const g=Gr(),a=Toy.engine(),b=Toy.wagon(K.grn);a.position.z=.5;b.position.z=-.68;g.add(a,b);const q=Toy.animal('bunny');q.scale.setScalar(.6);q.position.set(0,.3,-.68);g.add(q);return g},
dino(c=K.grn,l='#cfeeb0',sp=K.org){const g=Gr(),b=Gr(g);
  A(b,taper([[0,.24,-1.15],[0,.2,-.8],[0,.42,-.35],[0,.55,.05],[0,.85,.35],[0,1.12,.46]],[.01,.09,.27,.4,.24,.15],34,20),c);
  A(b,Sp(.32),l,0,.5,.13,[.45,0,0],[.82,1,.95]);
  const h=Gr(b,0,1.26,.5);A(h,Sp(.27),c,0,.04,0,null,[1,.92,1]);A(h,Sp(.22),c,0,-.05,.24,null,[1.08,.74,1.1]);A(h,Sp(.2),l,0,-.12,.23,null,[1,.55,1.05]);for(const s of[-1,1])A(h,Sp(.02),K.ink,s*.07,.03,.45);
  const eyes=face(h,{y:.13,z:.2,gap:.135,e:.072,smile:.09,sy:-.29,sz:.4,cheek:'#f59a8a'});
  const cone=G('spk',()=>{const q=new T.ConeGeometry(.09,.2,4);return q});[[1.52,.38,-.2],[1.26,.24,-.6],[1.02,.05,-.75],[.88,-.22,-.8],[.68,-.5,-1],[.42,-.76,-1.1]].forEach(([y,z,r],i)=>A(b,cone,sp,0,y-.03,z-.02,[r,0,0],[.45,1.1-Math.abs(i-2)*.15,1.1]));
  const legs=[];for(const s of[-1,1]){const L=Gr(g,s*.25,.4,-.02);A(L,Sp(.2),c,0,-.05,0,null,[.8,1.15,1]);A(L,Ca(.1,.14),c,s*.02,-.25,0);A(L,Sp(.13),c,s*.02,-.33,.08,null,[1,.55,1.35]);for(const x of[-.06,0,.06])A(L,Sp(.03),K.cream,s*.02+x,-.35,.24);legs.push(L);const a=Gr(b,s*.25,.76,.32);A(a,taper([[0,0,0],[s*.07,-.08,.1],[s*.04,-.12,.22]],[.07,.06,.045]),c)}
  g.userData={eyes,head:h,legs,body:b};return g},
bubbles(){const g=Gr();A(g,Ca(.24,.42),K.pink,-.28,.46,0);A(g,Cy(.25,.25,.1),K.white,-.28,.46,0);A(g,Cy(.15,.17,.16),K.yel,-.28,.98,0);const w=Gr(g,.34,.12,.05);w.rotation.z=-.16;A(w,Ca(.045,.72),K.teal,0,.42,0);A(w,To(.23,.045),K.teal,0,1.12,0);A(w,G('film',()=>new T.CircleGeometry(.22,28)),BUB(),0,1.12,0);
  [[-.1,1.45,.2,.14],[.75,1.6,0,.19],[.1,1.75,-.1,.1]].forEach(([x,y,z,r])=>A(g,Sp(r),BUB(),x,y,z).castShadow=false);return g},
doll({hair=0,dress=0,hat=1}={}){const g=Gr(),b=Gr(g),H=['#5b2d18','#d98a2b','#2c2230'][hair],D=[K.pink,K.red,K.blue,K.yel,K.pur][dress];
  for(const s of[-1,1]){A(b,Ca(.06,.26),K.cream,s*.12,.24,0);A(b,Sp(.09),K.red,s*.12,.07,.04,null,[1,.75,1.45])}
  A(b,G('drs',()=>new T.LatheGeometry([[.44,.3],[.45,.33],[.36,.5],[.24,.72],[.17,.84],[.2,1],[.15,1.12],[.07,1.16]].map(p=>new T.Vector2(...p)),36)),M(D,DS({})));A(b,To(.44,.03),K.white,0,.32,0,[PI/2,0,0]);A(b,Cy(.18,.19,.07),K.white,0,.84,0);for(const s of[-1,1])A(b,Sp(.06),K.white,s*.06,.85,.18,[0,0,s*.4],[1.2,.7,.5]);
  const arms=[];for(const s of[-1,1]){const a=Gr(b,s*.17,1.06,0);A(a,taper([[0,0,0],[s*.13,-.1,.03],[s*.24,-.27,.08]],[.075,.085,.055]),D);A(a,Sp(.06),K.skin,s*.26,-.31,.1);arms.push(a)}
  const h=Gr(b,0,1.4,0);A(h,Sp(.29),K.skin,0,0,0,null,[1,1,.94]);const eyes=face(h,{y:0,z:.255,gap:.105,e:.052,smile:.055,sy:-.15,sz:.25,brow:H,iris:['#3a1d12','#2a7a55','#2b62a8'][hair]});A(h,Sp(.025),'#e59f74',0,-.055,.285);
  A(h,Sp(.315),H,0,.045,-.05,null,[1.03,1,.93]);for(let i=0;i<5;i++)A(h,Sp(.1),H,-.17+i*.085,.215-Math.abs(i-2)*.025,.2,[0,0,(i-2)*-.35],[.75,.75,.6]);
  if(hair===0)for(const s of[-1,1]){A(h,taper([[s*.25,.08,-.05],[s*.43,.02,0],[s*.45,-.24,.03],[s*.38,-.46,.05]],[.06,.13,.11,.015]),H);A(h,Sp(.05),K.red,s*.3,.08,-.03)}
  if(hair===1)A(h,taper([[0,.1,-.24],[0,-.16,-.3],[0,-.46,-.24],[0,-.66,-.2]],[.2,.3,.28,.06]),H,0,0,0,null,[1.1,1,.7]);
  if(hair===2){A(h,taper([[0,.18,-.22],[0,.32,-.42],[.05,.08,-.56],[0,-.3,-.5]],[.07,.14,.12,.015]),H);A(h,To(.075,.03),K.red,0,.25,-.3,[.6,0,0])}
  if(hat===1){const c=Gr(h,0,.3,0);A(c,Cy(.17,.15,.07),K.yel);for(let i=0;i<6;i++){const a=i*PI/3;A(c,G('cr',()=>new T.ConeGeometry(.05,.13,10)),K.yel,Math.sin(a)*.14,.09,Math.cos(a)*.14);A(c,Sp(.025),K.red,Math.sin(a)*.165,.0,Math.cos(a)*.165)}}
  if(hat===2){const c=Gr(h,.06,.27,0);c.rotation.z=-.12;A(c,Cy(.42,.42,.035),K.cream);A(c,Sp(.23),K.cream,0,.03,0,null,[1,.8,1]);A(c,Cy(.235,.24,.06),K.red,0,.05,0)}
  if(hat===3)for(const s of[-1,1]){A(h,Sp(.13),K.red,s*.13,.36,.08,[0,0,s*.45],[1.1,.75,.45]);A(h,Sp(.05),K.yel,0,.35,.12)}
  g.userData={eyes,arms,head:h,body:b};return g},
fish(c=K.org){const g=Gr();A(g,taper([[0,0,-.34],[0,0,-.12],[0,0,.14],[0,0,.36]],[.03,.19,.21,.03]),c,0,0,0,null,[.72,1,1]);const tf=G('tf',()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.2,.24,-.3,.2);s.quadraticCurveTo(-.2,0,-.3,-.2);s.quadraticCurveTo(-.2,-.24,0,0);const e=new T.ExtrudeGeometry(s,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:2});e.rotateY(-PI/2);e.scale(1,1,1);return e});
  const tail=Gr(g,.015,0,-.28);A(tail,tf,c);A(g,Sp(.12),K.white,0,.17,-.03,null,[.25,.8,1.2]);for(const s of[-1,1]){A(g,Sp(.06),K.white,s*.12,.06,.2,null,[.6,1,1]);A(g,Sp(.036),K.ink,s*.15,.065,.215,null,[.6,1,1]);A(g,Sp(.09),K.white,s*.16,-.04,-.02,[0,s*.4,-s*.6],[.25,.6,1])}
  A(g,To(.07,.025),K.cream,0,.0,.36,null,[1,.8,1]);g.userData={tail};return g},
fishing(){const g=Gr();A(g,Cy(.95,.85,.3,40),K.teal,0,.15,0);A(g,To(.93,.07),K.yel,0,.3,0,[PI/2,0,0]);A(g,Cy(.88,.88,.03,40),M('#59c7ee',{roughness:.12}),0,.3,0);[[K.org,-.35,.3,.4],[K.pink,.38,.2,2.4],[K.pur,0,-.42,4.6]].forEach(([c,x,z,r])=>{const f=Toy.fish(c);f.scale.setScalar(.95);f.position.set(x,.42,z);f.rotation.y=r;g.add(f)});
  const r=Gr(g,.75,.3,.2);r.rotation.z=.5;A(r,Cy(.025,.04,1.3),K.red,0,.65,0);A(r,Cy(.055,.055,.3),K.ink,0,.12,0);A(g,Cy(.008,.008,.66),K.ink,.13,1.12,.2);A(g,To(.05,.02,PI*1.4),K.grey,.13,.76,.2,[0,0,2.6]);return g},
robot(){const g=Gr(),w=[];for(const s of[-1,1]){A(g,RB(.2,.28,.72,.12),'#33323d',s*.32,.15,0);for(const z of[-.2,.2])w.push(wheel(g,.1,.24,s*.32,.15,z,K.yel))}
  const b=Gr(g,0,.28,0);A(b,RB(.66,.6,.5,.12),K.teal,0,.32,0);A(b,RB(.42,.28,.06,.04),K.cream,0,.34,.25);[[K.red,-.11],[K.yel,0],[K.blue,.11]].forEach(([c,x])=>A(b,Sp(.04),c,x,.39,.29));A(b,RB(.28,.04,.03,.01),K.ink,0,.28,.285);
  A(b,Cy(.1,.1,.12),K.grey,0,.67,0);const h=Gr(b,0,.93,0);A(h,RB(.72,.46,.48,.13),K.yel);A(h,RB(.56,.3,.05,.06),'#22303f',0,0,.235);const eyes=[];for(const s of[-1,1]){const e=Gr(h,s*.13,.03,.265);A(e,RB(.1,.12,.02,.04),M('#7ff5e6',{emissive:'#4be3d1',emissiveIntensity:1}));eyes.push(e);A(h,Cy(.09,.09,.08),K.red,s*.39,0,0,[0,0,PI/2])}
  A(h,To(.06,.014,PI),M('#7ff5e6',{emissive:'#4be3d1',emissiveIntensity:1}),0,-.05,.265,[0,0,PI]);A(h,Cy(.015,.015,.2),K.grey,0,.32,0);A(h,Sp(.06),K.red,0,.44,0);
  const arms=[];for(const s of[-1,1]){const a=Gr(b,s*.38,.48,0);A(a,Sp(.1),K.grey);A(a,taper([[0,0,0],[s*.09,-.14,.05],[s*.06,-.28,.16]],[.055,.055,.05]),K.grey);A(a,To(.075,.03,PI*1.4),K.red,s*.06,-.32,.22,[PI/2,0,-.6]);arms.push(a)}
  g.userData={eyes,wheels:w,arms,head:h,body:b};return g},
animal(k='bunny'){const S={bunny:['#f7efe6',K.pink],cat:['#f29a45','#fff0d8'],chick:['#ffd23e',K.org],elephant:['#8fa9bf','#c9d8e4']}[k],c=S[0],g=Gr(),b=Gr(g);
  A(b,taper([[0,.02,0],[0,.18,.01],[0,.4,0],[0,.6,0]],[.02,.25,.2,.06]),c);A(b,Sp(.17),k==='bunny'?K.white:S[1],0,.24,.1,null,[1,1.1,.7]);
  const arms=[];for(const s of[-1,1]){const a=Gr(b,s*.18,.46,.02);A(a,taper([[0,0,0],[s*.08,-.08,.04],[s*.1,-.2,.1]],[.05,.065,.055]),c);arms.push(a);A(b,Sp(.09),k==='chick'?K.org:c,s*.13,.05,.13,null,[.9,.6,1.4])}
  const h=Gr(b,0,.74,0);A(h,Sp(.25),c,0,0,0,null,[1.08,.96,.95]);
  if(k==='bunny')for(const s of[-1,1]){A(h,taper([[s*.09,.17,0],[s*.12,.38,-.01],[s*.15,.58,.02]],[.06,.085,.02]),c);A(h,taper([[s*.095,.22,.05],[s*.122,.38,.05],[s*.145,.52,.045]],[.02,.045,.01]),K.pink)}
  if(k==='cat')for(const s of[-1,1]){A(h,G('ear',()=>new T.ConeGeometry(.1,.2,4)),c,s*.15,.25,0,[0,PI/4,-s*.25],[1,1,.6]);for(const y of[-.04,-.09])A(h,Ca(.006,.13),K.ink,s*.23,y,.17,[0,0,PI/2+s*(y+.06)*3])}
  if(k==='elephant'){for(const s of[-1,1])A(h,Sp(.17),c,s*.3,.03,-.04,[0,s*.4,0],[1,1.1,.25]);A(h,taper([[0,-.04,.2],[0,-.13,.34],[0,-.28,.33],[0,-.3,.44]],[.08,.07,.055,.05]),c)}
  if(k==='chick'){A(h,G('bk',()=>new T.ConeGeometry(.06,.13,12)),K.org,0,-.04,.27,[PI/2,0,0],[1.3,1,.7]);A(h,taper([[0,.2,0],[.02,.3,.02],[-.04,.36,.05]],[.05,.05,.01]),c)}
  if(k==='bunny'||k==='cat')A(h,Sp(.03),K.pink,0,-.03,.25,null,[1.2,.8,.8]);
  const eyes=face(h,{y:.04,z:.21,gap:.105,e:.046,smile:k==='bunny'||k==='cat'?.04:0,sy:-.13,sz:.235,cheek:'#ff9f9f'});g.userData={eyes,arms,head:h,body:b};return g},
keeper(){const g=Gr(),b=Gr(g);A(b,taper([[0,0,0],[0,.5,.03],[0,1,.02],[0,1.45,0],[0,1.62,0]],[.5,.62,.56,.38,.1]),'#fff8ea');for(let i=0;i<4;i++)A(b,To([.6,.585,.53,.45][i],.025),K.blue,0,[.62,.86,1.1,1.3][i],.025,[PI/2,0,0]);
  A(b,Sp(.6),K.red,0,.72,.09,null,[.86,1.15,1]);A(b,Sp(.05),K.yel,-.2,1.24,.47);A(b,Sp(.05),K.yel,.2,1.24,.47);A(b,RB(.42,.22,.05,.04),'#c42f20',0,.72,.68);
  const arms=[];for(const s of[-1,1]){const a=Gr(b,s*.4,1.36,0);A(a,taper([[0,0,0],[s*.24,-.18,.1],[s*.22,-.5,.36]],[.13,.14,.1]),'#fff8ea');A(a,Sp(.12),K.skin,s*.21,-.54,.42);arms.push(a);A(b,Sp(.12),K.yel,s*.11,1.56,.25,[0,0,s*.3],[1.1,.7,.5])}
  const h=Gr(b,0,2,.02);A(h,Sp(.43),K.skin,0,0,0,null,[.98,1.06,.94]);const eyes=face(h,{y:.09,z:.385,gap:.15,e:.068,smile:.1,sy:-.33,sz:.36,brow:'#6b6660'});A(h,Sp(.085),'#ea9f74',0,-.03,.43);
  for(const s of[-1,1]){A(h,taper([[s*.01,-.12,.43],[s*.12,-.13,.43],[s*.25,-.08,.36]],[.05,.065,.01]),'#6b6660');A(h,Sp(.09),K.skin,s*.42,0,0,null,[.6,1,.8]);A(h,Sp(.16),'#6b6660',s*.34,.08,-.12,null,[.7,1.3,1])}
  const c=Gr(h,0,.3,0);A(c,Sp(.42),K.red,0,0,-.02,null,[1,.62,1]);A(c,Cy(.3,.36,.04),K.red,0,-.02,.28,[.12,0,0]);A(c,Sp(.06),K.yel,0,.26,-.02);A(c,StarG(.09,.03),K.yel,0,.11,.39,[-.5,0,0]);
  g.userData={eyes,arms,head:h,body:b};return g},
star(s=1){const g=Gr();A(g,StarG(.3,.1),M('#ffc21a',{emissive:'#ff9d00',emissiveIntensity:.25,roughness:.25}),0,0,0,null,s);return g}
};
function BUB(c='#d9f4ff'){return M(c,{transparent:true,opacity:.42,roughness:.04,metalness:.15,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false})}

/* يظبط حجم أي لعبة على خانة */
function display(id,size=1.3){const c=CAT.find(q=>q.id===id),o=Gr(),r=Gr(o),m=Toy[id]();m.rotation.set(c.rx||0,c.ry||0,0);r.add(m);r.updateMatrixWorld(true);const b=new T.Box3().setFromObject(r),s=b.getSize(new T.Vector3()),k=size/Math.max(s.x,s.y*1.02),q=b.getCenter(new T.Vector3());m.position.set(-q.x,-b.min.y,-q.z);r.scale.setScalar(k);o.userData={spin:r,model:m,key:id};return o}

/* مسدسات لعب بلاستيك وبيضة مفاجآت */
Object.assign(Toy,{
blaster(){const g=Gr(),b=Gr(g,0,.62,0);A(b,RB(.26,.34,1.1,.09),K.blue,0,.1,0);A(b,RB(.29,.12,.7,.05),K.yel,0,.2,.05);A(b,Cy(.14,.14,.3),K.org,0,.1,.66,[PI/2,0,0]);A(b,To(.12,.045),K.org,0,.1,.82);A(b,Cy(.085,.085,.02),K.ink,0,.1,.815,[PI/2,0,0]);
  A(b,RB(.2,.52,.26,.08),K.org,0,-.28,-.34,[.22,0,0]);A(b,To(.12,.03),K.yel,0,-.12,-.08,[0,PI/2,0]);A(b,RB(.05,.14,.05,.02),K.red,0,-.1,-.1,[.3,0,0]);
  A(b,Cy(.2,.2,.3),K.red,0,-.1,.2,[PI/2,0,0]);for(let i=0;i<6;i++){const a=i*PI/3;A(b,Sp(.05),K.org,Math.sin(a)*.12,-.1+Math.cos(a)*.12,.36)}
  A(b,RB(.08,.08,.1,.03),K.org,0,.32,.4);A(b,RB(.14,.1,.12,.03),K.org,0,.32,-.42);for(const s of[-1,1])A(b,StarG(.09,.02),K.white,s*.15,.06,-.2,[0,s*PI/2,0]);g.userData={body:b};return g},
water(){const g=Gr(),b=Gr(g,0,.6,0);A(b,RB(.24,.26,.95,.09),K.grn,0,.08,0);A(b,taper([[0,.36,-.42],[0,.38,-.2],[0,.38,.1],[0,.34,.32]],[.04,.21,.21,.04]),M('#7fd8f7',{transparent:true,opacity:.75,roughness:.08}));A(b,Cy(.07,.07,.1),K.yel,0,.6,-.05);
  A(b,Cy(.09,.12,.24),K.yel,0,.1,.56,[PI/2,0,0]);A(b,Cy(.05,.05,.12),K.org,0,.1,.72,[PI/2,0,0]);A(b,RB(.19,.5,.24,.08),K.pink,0,-.26,-.28,[.22,0,0]);A(b,To(.12,.03),K.yel,0,-.1,-.03,[0,PI/2,0]);A(b,RB(.05,.14,.05,.02),K.red,0,-.08,-.05,[.3,0,0]);A(b,RB(.22,.12,.3,.05),K.pink,0,-.1,.32);g.userData={body:b};return g},
egg(c=K.pink,d=K.yel){const g=Gr(),half=(top)=>G('eg'+top,()=>{const p=[];for(let i=0;i<=14;i++){const a=top?i/14*PI/2:PI/2+i/14*PI/2,r=Math.sin(a)*.52,y=.55+Math.cos(a)*(Math.cos(a)>0?.75:.55);p.push(new T.Vector2(Math.max(r,0),y))}return new T.LatheGeometry(p.reverse(),36)});
  const lo=Gr(g),up=Gr(g);A(lo,half(0),M(c,DS({})));A(up,half(1),M(d,DS({})));A(lo,To(.515,.035),K.white,0,.54,0,[PI/2,0,0]);for(let i=0;i<7;i++){const a=i*PI*2/7;A(up,StarG(.07,.02),K.white,Math.sin(a)*.44,.92,Math.cos(a)*.44,[-.55,a,0,'YXZ'])}for(let i=0;i<8;i++){const a=i*PI/4;A(lo,Sp(.06),K.white,Math.sin(a)*.44,.26,Math.cos(a)*.44,null,.9)}g.userData={up,lo};return g},
can(c){const g=Gr();A(g,Cy(.26,.26,.6),c,0,.3,0);A(g,Cy(.265,.265,.22),K.cream,0,.3,0);for(const y of[.02,.58])A(g,To(.25,.025),K.grey,0,y,0,[PI/2,0,0]);A(g,StarG(.08,.02),c,0,.3,.265);return g},
flower(c){const g=Gr();A(g,Cy(.3,.2,.4),K.org,0,.2,0);A(g,Cy(.34,.34,.1),K.org,0,.4,0);A(g,Cy(.28,.28,.02),'#5b3a22',0,.455,0);const s=Gr(g,0,.45,0);A(s,Cy(.035,.045,.8),K.grn,0,.4,0);for(const q of[-1,1])A(s,Sp(.14),K.grn,q*.15,.32+q*.07,0,[0,0,q*.6],[1.2,.35,.6]);const h=Gr(s,0,.86,.05);for(let i=0;i<8;i++){const a=i*PI/4;A(h,Sp(.15),c,Math.sin(a)*.2,Math.cos(a)*.2,0,[0,0,-a],[.6,1.1,.35])}A(h,Sp(.14),K.yel,0,0,.05,null,[1,1,.5]);const eyes=face(h,{y:.03,z:.11,gap:.05,e:.024,smile:.035,sy:-.075,sz:.105,cheek:null});g.userData={stem:s,head:h,eyes};return g}
});
