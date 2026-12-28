// Scène 3D de la maison, calculée une fois par render.mjs. Le header n'embarque que les images obtenues.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const sc=new T.Scene(),H=new T.Group();sc.add(H);H.rotation.y=-.5;
const M=c=>new T.MeshLambertMaterial({color:c});
const m={wall:M('#f3e4cf'),roof:M('#d9694a'),wood:M('#c98a5a'),dark:M('#3c4a63'),white:M('#fff8ec'),door:M('#2f8f93'),grass:M('#8cc26a'),g2:M('#79b063'),g3:M('#9ccfb0'),leaf:M('#5fa65a'),leaf2:M('#78b968'),trunk:M('#8d6246'),stone:M('#e6d6bc'),red:M('#e0533f'),pur:M('#9a7bd0'),blind:M('#e9edf2'),grey:M('#6d7b90')};
const glass=[],panes=[];const G=(on,room)=>{const x=new T.MeshLambertMaterial({color:'#5d7fa3'});x.userData={on:new T.Color(on),room};glass.push(x);return x};
// vitre : retenue pour découper la lumière de chaque pièce
const pane=(room,w,h,x,y,z,on)=>{const o=box(w,h,.1,G(on,room),x,y,z,.03);panes.push([room,w,h,x,y,z+.05]);return o};
const add=(g,mat,x,y,z,p=H)=>{const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d,mat,x,y,z,r=.06,p=H)=>add(new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01)),mat,x,y+h/2,z,p);
// corps
box(4.2,2.7,3,m.wall,-1.4,0,0,.12);box(4.3,.22,3.1,m.stone,-1.4,0,0,.06);
// pignon + toit
const tri=new T.Shape([[-1.5,0],[1.5,0],[0,1.75]].map(p=>new T.Vector2(...p)));
const pg=add(new T.ExtrudeGeometry(tri,{depth:4.1,bevelEnabled:false}),m.wall,-3.45,2.66,0);pg.rotation.y=Math.PI/2;
for(const s of[1,-1]){const L=2.65,a=Math.atan2(1.75,1.5);const g=new T.Group();g.position.set(-1.4,4.5,0);g.rotation.x=s*a;H.add(g);box(4.9,.22,L,m.roof,0,-.12,s*L/2-.02*s,.1,g);
 for(let i=1;i<6;i++)box(4.8,.05,.07,m.roof,0,.09,s*i*L/6,.02,g)}
box(.55,1.5,.55,m.stone,-2.6,3.4,-.55,.06);box(.7,.16,.7,m.roof,-2.6,4.9,-.55,.05);
// annexe
box(3.6,2.1,2.7,m.wood,2.4,0,.1,.08);for(let i=0;i<14;i++)box(.05,2,.05,m.trunk,.75+i*.26,.05,1.46,.02);box(4,.24,3.1,m.dark,2.5,2.1,.1,.08);
// fenetres
const win=(w,h,x,y,z,on,room)=>{box(w+.24,h+.24,.12,m.white,x,y-.12,z,.05);pane(room,w,h,x,y,z+.05,on);box(.06,h,.14,m.white,x,y,z+.05,.02);box(w,.06,.14,m.white,x,y+h/2,z+.05,.02);box(w+.4,.1,.3,m.white,x,y-.2,z+.06,.03)};
win(.95,.95,-2.6,1.1,1.52,'#ffc46b','kitchen');win(.8,.8,-1.35,1.25,1.52,'#ffb95a','kitchen');
for(const x of[-3.27,-1.93])box(.18,1.2,.08,m.door,x,.98,1.54,.03);
// lucarne
box(1.1,1.0,1.1,m.wall,-1.4,3.0,1.0,.05);const lt=new T.Shape([[-.75,0],[.75,0],[0,.62]].map(p=>new T.Vector2(...p)));add(new T.ExtrudeGeometry(lt,{depth:1.4,bevelEnabled:true,bevelSize:.05,bevelThickness:.05}),m.roof,-1.4,3.98,.3);box(.62,.6,.1,m.white,-1.4,3.2,1.54,.04);pane('bedroom',.46,.44,-1.4,3.28,1.58,'#ffcf7d');
// porte
box(1.0,1.75,.12,m.white,-.1,.1,1.5,.05);const seuil=box(.8,1.6,.04,M('#f2c07c'),-.1,.12,1.57,.01);seuil.visible=false;const porte=new T.Group();porte.position.set(-.49,.12,1.6);H.add(porte);
box(.78,1.6,.1,m.door,.39,0,0,.05,porte);box(.4,.45,.1,G('#ffdf9a','entrance'),.39,.93,.04,.04,porte);panes.push(['entrance',.4,.45,-.1,1.05,1.69]);add(new T.SphereGeometry(.05,16,16),m.white,.67,.73,.09,porte);
const au=box(1.4,.14,.9,m.roof,-.1,2.0,1.9,.05);au.rotation.x=.18;box(1.3,.14,.8,m.stone,-.1,0,1.9,.05);box(1.6,.07,1.4,m.stone,-.1,0,2.2,.03);
// baie
box(2.7,1.65,.1,m.dark,2.45,.12,1.46,.04);pane('living_room',1.2,1.45,1.82,.2,1.5,'#ffbd5e');pane('living_room',1.2,1.45,3.1,.2,1.5,'#ffb24d');
const slats=new T.Group();H.add(slats);for(let i=0;i<13;i++)box(2.56,.112,.08,m.blind,2.45,1.56-i*.115,1.58,.03,slats);
// allee, vegetation
for(let i=0;i<6;i++){const s=add(new T.CylinderGeometry(.62-i*.0,.66,.08,28),m.stone,-.1+Math.sin(i*.8)*.25,.03,3+i*.95);s.scale.z=.62}
const tree=(x,z,s,p=H)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);p.add(g);add(new T.CylinderGeometry(.13,.2,1.6,16),m.trunk,0,.8,0,g);const L=(r,a,b,c,q)=>add(new T.SphereGeometry(r,40,30),q,a,b,c,g);L(1,0,2.3,0,m.leaf);L(.7,.65,1.95,.25,m.leaf2);L(.68,-.6,2.0,.3,m.leaf);L(.6,.1,3.0,.2,m.leaf2)};
tree(-5.4,.6,1.05);tree(5.7,-.4,1.25);
for(const[x,z,r]of[[-3.3,2,.36],[-2.7,2.1,.3],[-2.05,2.05,.34],[1.05,2,.3],[3.95,2,.4]]){add(new T.SphereGeometry(r,28,20),m.leaf2,x,r*.6,z);for(let i=0;i<9;i++)add(new T.SphereGeometry(.06,10,8),m.pur,x+Math.cos(i*2.4)*r*.7,r*1.25+Math.sin(i*5)*.1,z+Math.sin(i*2.4)*r*.6)}
box(.1,.8,.1,m.trunk,-1.9,0,4.4,.02);box(.42,.36,.62,m.red,-1.9,.75,4.4,.14);
// terrain
const gr=add(new T.CylinderGeometry(200,200,1,160),m.grass,0,-.5,-191,sc);gr.castShadow=false;gr.position.z=-187;
const front=add(new T.BoxGeometry(400,1,60),m.grass,0,-.5,12,sc);front.castShadow=false;gr.visible=false;front.position.z=17;
const P=1664*7.7/400; // période du paysage : une tuile de 1664 px
const tour=f=>{for(const k of[-2,-1,0,1,2])f(k*P)};
[[-12,1.9],[-4,2.2],[4,1.8],[12,2.1]].forEach(([x,h],i)=>tour(d=>{const o=add(new T.SphereGeometry(1,90,50),i%2?m.g2:m.grass,x+d,-1.4,-14-(i&1)*3,sc);o.scale.set(13+i,h,5)}));
[[-9,2.5],[1,2.9],[11,2.35]].forEach(([x,h],i)=>tour(d=>{const o=add(new T.SphereGeometry(1,90,50),m.g3,x+d,-2,-25-(i&1)*2,sc);o.scale.set(15,h,5)}));
const loin=new T.Group(),seuls=new T.Group();sc.add(loin,seuls);
for(const[x,z,k]of[[-13.6,-4,1],[-11,-2.5,.75],[12.6,-5,.9],[15,-3,1.05]])tour(d=>tree(x+d,z,k,loin));
for(const[x,z,k]of[[-5.6,-5,.85],[-1,-3,1],[4.4,-4.500,.8]])tree(x,z,k,seuls); // cachés par la maison
// camera
const W=1664,Hh=400,U=7.7,el=.14;const cam=new T.OrthographicCamera(-U*W/Hh/2,U*W/Hh/2,U,0,.1,200);const dir=new T.Vector3(0,Math.sin(el),Math.cos(el));
cam.position.copy(dir).multiplyScalar(80).add(new T.Vector3(0,-1.35,0));cam.lookAt(0,-1.35,0);
const r=new T.WebGLRenderer({antialias:false});r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.setSize(W,Hh);r.outputColorSpace=T.LinearSRGBColorSpace;
const rt=new T.WebGLRenderTarget(W,Hh,{type:T.FloatType});r.setClearColor(0,0);
const l=new T.DirectionalLight('#fff',Math.PI);l.castShadow=true;l.shadow.mapSize.set(4096,2048);Object.assign(l.shadow.camera,{left:-34,right:34,top:22,bottom:-22,near:1,far:160});l.shadow.normalBias=.04;l.shadow.bias=-.0005;sc.add(l,l.target);
const pts=[['living_room',2.45,1.1,2.4,'#ffb050',5],['entrance',-.1,1.8,2.5,'#ffc873',2.6],['kitchen',-2.2,1.5,2.4,'#ffb050',2],['bedroom',-1.4,3.5,2.2,'#ffb95a',.7]].map(([room,x,y,z,c,i])=>{const p=new T.PointLight(c,i,14,1.7);p.position.set(x,y,z);p.visible=false;p.userData.room=room;H.add(p);return p});
const buf=new Float32Array(W*Hh*4);
const pass=(n,fn)=>{const a=new Float32Array(W*Hh*4);for(let i=0;i<n;i++){fn(i,n);cam.setViewOffset(W,Hh,((i*.7548)%1)-.5,((i*.5698)%1)-.5,W,Hh);r.setRenderTarget(rt);r.clear();r.render(sc,cam);r.readRenderTargetPixels(rt,0,0,W,Hh,buf);for(let k=0;k<a.length;k++)a[k]+=buf[k]/n}return a};
const at=(x,y,z)=>l.position.set(x,y,z).normalize().multiplyScalar(70);
const jour=()=>({sun:pass(20,i=>{const t=i*2.4,q=Math.sqrt((i+.5)/20)*.09;at(-.62+Math.cos(t)*q,.72+Math.sin(t)*q,.62)}),dome:pass(56,(i,n)=>{const u=(i+.5)/n,ph=i*2.39996,s=Math.sqrt(u);at(Math.cos(ph)*s,Math.sqrt(1-u)+.03,Math.sin(ph)*s)})});
const enc=x=>{x=Math.max(0,x);x=x<.8?x:.8+.2*(1-Math.exp(-(x-.8)/.2));return x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055};
const DAY=[[1,.9,.74],[.42,.5,.62]],NIGHT=[[.05,.075,.17],[.045,.065,.15]];
const mix=({sun,dome},[a,b],lamp)=>{const o=new Float32Array(W*Hh*4);for(let k=0;k<o.length;k+=4){const al=dome[k+3];for(let j=0;j<3;j++)o[k+j]=enc((sun[k+j]*a[j]+dome[k+j]*b[j]+(lamp?lamp[k+j]:0))/Math.max(al,.001));o[k+3]=al}return o};
const out={};
// feather : bords fondus de l'image posée sur le paysage
const save=(name,px,[x0,y0,w,h],q,feather=0)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=((Hh-1-y-y0)*W+x+x0)*4,o=(y*w+x)*4;for(let j=0;j<3;j++)d.data[o+j]=255*px[s+j];d.data[o+3]=255*px[s+3]*(feather?Math.min(1,(x+.5)/feather,(w-x-.5)/feather):1)}g.putImageData(d,0,0);out[name]={u:c.toDataURL('image/webp',q),b:[x0,y0,w,h]}};
// lumière d'une lampe : couche transparente qui, posée sur la nuit, redonne la nuit éclairée
const light=(N,L)=>{const o=new Float32Array(N.length);for(let k=0;k<o.length;k+=4){let a=0;for(let j=0;j<3;j++)a=Math.max(a,(L[k+j]-N[k+j])/Math.max(.001,1-N[k+j]));a=a<.03?0:Math.min(1,Math.round(a*40)/40);o[k+3]=a;if(a)for(let j=0;j<3;j++)o[k+j]=Math.min(1,Math.max(0,(L[k+j]-N[k+j]*(1-a))/a))}return o};
const box2=(px,pad=2)=>{let a=W,b=Hh,c=0,d=0;for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)if(px[((Hh-1-y)*W+x)*4+3]>.02){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}a=Math.max(0,a-pad);b=Math.max(0,b-pad);return[a,b,Math.min(W,c+pad)-a,Math.min(Hh,d+pad)-b]};
const proj=(x,y,z)=>{H.updateMatrixWorld();cam.clearViewOffset();cam.updateMatrixWorld();const v=new T.Vector3(x,y,z).applyMatrix4(H.matrixWorld).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*Hh]};
const quad=(w,h,x,y,z)=>[[-1,0],[1,0],[1,1],[-1,1]].map(([a,b])=>proj(x+a*w/2,y+b*h,z).map(n=>+n.toFixed(1)));
window.go=async(part)=>{
 const ALL=[0,0,W,Hh],HOUSE=[382,0,960,Hh];
 slats.visible=false;
 if(part=='neige'){for(const k of['grass','g2','g3','roof','leaf','leaf2','dark'])m[k].color.lerp(new T.Color('#f4f8ff'),k[0]=='l'?.55:k=='dark'?.8:.9)}
 const q=part=='neige'?.72:.84,sfx=part=='neige'?'S':'';
 if(part!='lampes'){H.visible=false;const b=jour();save('fondJour'+sfx,mix(b,DAY),ALL,q);save('fondNuit'+sfx,mix(b,NIGHT),ALL,q);H.visible=true;seuls.visible=false;const h=jour();save('maisonJour'+sfx,mix(h,DAY),HOUSE,q,10);save('maisonNuit'+sfx,mix(h,NIGHT),HOUSE,q,10);if(part=='neige')return{out}
 }else{seuls.visible=false;const h=jour(),N=mix(h,NIGHT);l.visible=false;
  for(const room of['living_room','entrance','kitchen','bedroom']){pts.forEach(p=>p.visible=p.userData.room==room);glass.forEach(g=>{const on=g.userData.room==room;g.emissive=on?g.userData.on:new T.Color(0);g.emissiveIntensity=.95;g.needsUpdate=true});const L=light(N,mix(h,NIGHT,pass(6,()=>{})));save('lampe_'+room,L,box2(L),.55)}
  pts.forEach(p=>p.visible=false);glass.forEach(g=>{g.emissive=new T.Color(0)});l.visible=true;
  porte.rotation.y=-1.25;seuil.visible=true;const o=jour(),[[ax,ay]]=quad(.78,1.6,-.1,.12,1.6),D=[Math.round(ax)-46,Math.round(ay)-108,104,128];save('porteJour',mix(o,DAY),D,.86);save('porteNuit',mix(o,NIGHT),D,.86);
  sc.traverse(x=>{if(x.isMesh)x.visible=false});slats.visible=true;slats.traverse(x=>x.visible=true);const v=jour(),J=mix(v,DAY),B=box2(J,1);save('voletJour',J,B,.86);save('voletNuit',mix(v,NIGHT),B,.86)}
 return{out,panes:panes.map(([room,...a])=>[room,quad(...a)]),baie:quad(2.56,1.5,2.45,.18,1.6),course:proj(2.45,.2,1.6)[1]-proj(2.45,1.67,1.6)[1]}};
