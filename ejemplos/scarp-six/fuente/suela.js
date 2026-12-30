const CONTORNO = (() => {
  const p=[[168,0],[248,16],[318,74],[364,176],[381,288],[366,396],[334,500],[314,600],[318,712],[330,812],[318,914],[272,978],[204,1000],[138,984],[92,924],[76,828],[84,724],[96,630],[86,524],[50,420],[24,304],[18,190],[42,90],[96,22]];
  const s=[], n=p.length;
  for(let i=0;i<n;i++){ const [a,b,c,d]=[p[(i+n-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]];
    for(let k=0;k<12;k++){ const t=k/12,t2=t*t,t3=t2*t;
      s.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3))); } }
  return s;
})();
const TRAZO = 'M'+CONTORNO.map(q=>q.map(v=>v.toFixed(1)).join()).join('L')+'Z';
const bordes = y => { let a=1e9,b=-1e9;
  for(let i=0,n=CONTORNO.length;i<n;i++){ const p=CONTORNO[i],q=CONTORNO[(i+1)%n];
    if((p[1]<=y)!==(q[1]<=y)){ const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]); a=Math.min(a,x); b=Math.max(b,x); } }
  return [a,b]; };

// Tacos en chevrón. sentido 1 = apunta a la punta; -1 = apunta al talón (frena)
const TACOS = (() => { const t=[];
  const fila=(y,n,sentido,mueve=0)=>{ const [a,b]=bordes(y), m=11, paso=(b-a-2*m)/n;
    for(let i=0;i<n+(mueve?1:0);i++){ const x=a+m+paso*(i+(mueve?0:.5)), u=(x-(a+b)/2)/((b-a)/2);
      t.push({x,y:y+u*u*(y<270?9:-5),a:Math.min(paso*.41,34),giro:u*.22*sentido,sentido}); } };
  fila(43,2,1); fila(99,3,1); fila(155,4,1); fila(211,4,1,1);
  fila(292,4,-1); fila(347,4,-1,1); fila(402,4,-1); fila(455,3,-1,1);
  fila(742,3,-1); fila(797,3,-1,1); fila(852,3,-1); fila(907,3,-1,1); fila(957,2,-1);
  return t; })();
const chevron = (c,k,crece=0) => { c.save(); c.translate(k.x,k.y); c.rotate(k.giro); c.scale(1,k.sentido);
  const a=k.a+crece, r=15, g=25+crece; c.beginPath();
  for(const [x,y] of [[-a,-r+a*.62],[-a*.17,-r-4],[a*.17,-r-4],[a,-r+a*.62],[a,-r+a*.62+g*.86],[a*.1,-r+g+2],[-a*.1,-r+g+2],[-a,-r+a*.62+g*.86]]) c.lineTo(x,y);
  c.closePath(); c.fill(); c.stroke(); c.restore(); };
const ventana = (c,m) => { c.beginPath();
  for(let y=520;y<=684;y+=4) c.lineTo(bordes(y)[0]+m,y);
  for(let y=684;y>=520;y-=4) c.lineTo(bordes(y)[1]-m,y);
  c.closePath(); };
const contorno = c => { c.beginPath(); for(const [x,y] of CONTORNO) c.lineTo(x,y); c.closePath(); };

// Desenfoque de caja, dos pasadas por eje
function difumina(A,w,h,r,veces=2){ r=Math.max(1,Math.round(r)); let a=A,b=new Float32Array(A.length); const k=1/(2*r+1); let propio=false;
  for(let v=0;v<veces;v++){
    for(let y=0;y<h;y++){ const o=y*w; let s=a[o]*(r+1); for(let i=1;i<=r;i++) s+=a[o+Math.min(i,w-1)];
      for(let x=0;x<w;x++){ b[o+x]=s*k; s+=a[o+Math.min(x+r+1,w-1)]-a[o+Math.max(x-r,0)]; } }
    const c=propio?a:new Float32Array(A.length), s=new Float32Array(w);
    for(let x=0;x<w;x++) s[x]=b[x]*(r+1);
    for(let i=1;i<=r;i++){ const o=Math.min(i,h-1)*w; for(let x=0;x<w;x++) s[x]+=b[o+x]; }
    for(let y=0;y<h;y++){ const o=y*w,m=Math.min(y+r+1,h-1)*w,n=Math.max(y-r,0)*w; for(let x=0;x<w;x++){ c[o+x]=s[x]*k; s[x]+=b[m+x]-b[n+x]; } }
    a=c; propio=true; }
  return a; }

// Distancia exacta al borde (Felzenszwalb). Devuelve px hasta el primer punto donde dentro() es falso
function distancia(M,w,h,dentro){ const G=new Float32Array(w*h), n=Math.max(w,h), f=new Float32Array(n), v=new Int32Array(n), z=new Float32Array(n+1);
  for(let i=0;i<G.length;i++) G[i]=dentro(M[i])?1e9:0;
  const linea=(o,paso,m)=>{ for(let i=0;i<m;i++) f[i]=G[o+i*paso]; let k=0; v[0]=0; z[0]=-1e20; z[1]=1e20;
    for(let q=1;q<m;q++){ let s; do{ const p=v[k]; s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p); }while(s<=z[k]&&--k>=0); v[++k]=q; z[k]=s; z[k+1]=1e20; }
    k=0; for(let q=0;q<m;q++){ while(z[k+1]<q) k++; G[o+q*paso]=(q-v[k])**2+f[v[k]]; } };
  for(let x=0;x<w;x++) linea(x,w,h);
  for(let y=0;y<h;y++) linea(y*w,1,w);
  for(let i=0;i<G.length;i++) G[i]=Math.sqrt(G[i]);
  return G; }

