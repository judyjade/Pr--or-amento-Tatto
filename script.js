const $=i=>document.getElementById(i),brl=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
let R,cena,cam,corpo,sexo="f",ang=0,dist=4.6,alvo,ponto,normal,reg,decal,tex,ref="";
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
function desenha(){cam.position.set(alvo.x+Math.sin(ang)*dist,alvo.y,alvo.z+Math.cos(ang)*dist);cam.lookAt(alvo);R.render(cena,cam)}
function modelo(k){sexo=k;$("bf").className=k=="f"?"on":"";$("bm").className=k=="m"?"on":"";if(corpo)cena.remove(corpo);
const d=D[k],g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(Float32Array.from(new Int16Array(bin(d.p)),v=>v/16000),3));g.setIndex(new THREE.BufferAttribute(new(d.w==2?Uint16Array:Uint32Array)(bin(d.i)),1));g.computeVertexNormals();
corpo=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xc99a7c,roughness:.75}));cena.add(corpo);corpo.updateMatrixWorld();limpa()}
function limpa(){if(decal)cena.remove(decal);decal=reg=null;alvo=new THREE.Vector3();dist=4.6;$("pn").hidden=true;desenha()}
function vira(a){ang=a;desenha()}
function zoom(f){dist=Math.min(6,Math.max(.45,dist*f));desenha()}
// região e sensibilidade (1 a 3) pela altura, distância do centro e lado
function regiao(p,n){const y=p.y,x=Math.abs(p.x),costas=n.z<0,f=sexo=="f";
const lim=f?(y>.3?.165:y>.15?.175:y>0?.2:.235):(y>.35?.23:y>.2?.265:.3),lado=p.x<0?" (lado direito)":" (lado esquerdo)";
if(y>.73)return["Cabeça",3];if(y>.65&&x<.12)return["Pescoço",3];
if(x>lim&&y>-.22){if(y>(f?.45:.47))return["Ombro"+lado,1];if(y>(f?.27:.3))return["Braço"+lado,1];if(y>(f?.02:.05))return["Antebraço"+lado,1];return["Mão"+lado,3]}
if(y>.35)return[costas?"Costas, parte alta":"Peito",2];
if(y>.12)return Math.abs(n.x)>.65?["Costelas"+lado,3]:[costas?"Lombar":"Barriga",costas?2:3];
if(y>-.05)return[costas?"Glúteo"+lado:"Quadril"+lado,costas?1:2];
if(y>-.44)return[(costas?"Posterior da coxa":"Coxa")+lado,2];
if(y>-.56)return["Joelho"+lado,3];if(y>-.88)return[(costas?"Panturrilha":"Canela")+lado,costas?1:2];return["Pé"+lado,3]}
function toque(e){const b=$("cv").getBoundingClientRect(),r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
const h=r.intersectObject(corpo)[0];if(!h)return;const novo=!reg;ponto=h.point.clone();normal=h.face.normal.clone();reg=regiao(ponto,normal);
if(novo){alvo=ponto.clone();dist=1.1;ang=Math.atan2(normal.x,normal.z)}
$("pn").hidden=false;$("aviso").textContent="";$("sen").textContent=reg[0]+": sensibilidade "+["","baixa","média","alta"][reg[1]]+" "+"●".repeat(reg[1])+"○".repeat(3-reg[1]);arte();val();desenha()}
function padrao(){const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");x.lineWidth=10;x.setLineDash([24,14]);x.strokeStyle="#1d1b1a";x.beginPath();x.arc(128,128,118,0,7);x.stroke();return new THREE.CanvasTexture(c)}
function arte(){const cm=+$("tm").value;$("tl").textContent=cm+" cm";if(!reg)return;if(decal){cena.remove(decal);decal.geometry.dispose()}
const s=cm*2/170,o=new THREE.Object3D();o.position.copy(ponto);o.lookAt(ponto.clone().add(normal));o.rotateZ(+$("gi").value*Math.PI/180);
const im=tex.image,q=im.width/im.height;
decal=new THREE.Mesh(new THREE.DecalGeometry(corpo,ponto,o.rotation,new THREE.Vector3(s*Math.min(1,q),s*Math.min(1,1/q),Math.min(s,.12))),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));cena.add(decal);desenha()}
function carrega(f){if(!f)return;ref=URL.createObjectURL(f);const i=new Image();i.onload=()=>{tex=new THREE.Texture(i);tex.needsUpdate=true;arte()};i.src=ref}
const valor=()=>Math.round((150+$("tm").value*22)*$("es").value*(1+(reg[1]-1)*.1)/10)*10;
function val(){if(reg)$("est").textContent=brl(valor())}
function envia(){if(!reg){$("aviso").textContent="Toque no corpo para escolher o lugar da tattoo antes de enviar.";return}desenha();const img=R.domElement.toDataURL();$("ed").hidden=true;const t=$("fim");t.hidden=false;
t.innerHTML=`<h1>O que o tatuador recebe</h1><div class="c"><h2>${reg[0]}</h2>${$("es").selectedOptions[0].text}, ${$("tm").value} cm<br>Sensibilidade: ${["","baixa","média","alta"][reg[1]]}<br>Estimativa: <b>${brl(valor())}</b><img src="${img}" alt="Posição no corpo" style="width:100%">${ref?`<img src="${ref}" alt="Referência" style="max-width:50%">`:""}</div><div class="c"><label>Valor final (R$)<input type="number" id="vf" value="${valor()}"></label><button class="p" onclick="this.textContent='Aprovado: '+brl(+vf.value)+' (simulação)'">Aprovar orçamento</button></div><button onclick="fim.hidden=true;ed.hidden=false;desenha()">Voltar e ajustar</button>`;scrollTo(0,0)}
try{R=new THREE.WebGLRenderer({canvas:$("cv"),antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(2,devicePixelRatio));
cena=new THREE.Scene();cam=new THREE.PerspectiveCamera(30,1,.05,50);cena.add(new THREE.HemisphereLight(0xffffff,0x554a44,.85));const l=new THREE.DirectionalLight(0xffffff,.45);l.position.set(1,1,2);cena.add(l);const l2=new THREE.DirectionalLight(0xffffff,.3);l2.position.set(-1,.5,-2);cena.add(l2);
const ajusta=()=>{const c=$("cv");if(!c.clientWidth)return;R.setSize(c.clientWidth,c.clientHeight,false);cam.aspect=c.clientWidth/c.clientHeight;cam.updateProjectionMatrix();if(alvo)desenha()};
tex=padrao();ajusta();addEventListener("resize",ajusta);modelo("f");
// 1 dedo gira (ou toca); 2 dedos: pinça amplia e arrastar move
const c=$("cv"),dedos=new Map();let ini=null,multi=false;
const par=()=>{const[a,b]=[...dedos.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
c.onpointerdown=e=>{dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});c.setPointerCapture(e.pointerId);if(dedos.size==1){ini={x:e.clientX,y:e.clientY};multi=false}else multi=true};
c.onpointermove=e=>{const p=dedos.get(e.pointerId);if(!p)return;const antes=dedos.size==2?par():null,dx=e.clientX-p.x;p.x=e.clientX;p.y=e.clientY;
if(antes){const n=par(),k=2*dist*Math.tan(Math.PI/12)/c.clientHeight,mx=(n.x-antes.x)*k,my=(n.y-antes.y)*k;alvo.x-=Math.cos(ang)*mx;alvo.z+=Math.sin(ang)*mx;alvo.y+=my;if(n.d>0)zoom(antes.d/n.d)}
else if(dedos.size==1&&!multi){ang-=dx*.012;desenha()}};
const solta=e=>{if(!dedos.delete(e.pointerId))return;if(e.type=="pointerup"&&!multi&&Math.hypot(e.clientX-ini.x,e.clientY-ini.y)<8)toque(e)};c.onpointerup=c.onpointercancel=solta;
c.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
}catch(e){$("dica").textContent="Não foi possível abrir o 3D neste navegador. Tente no Chrome atualizado."}
