// Dibuja los iconos PNG de la app en cada publicación de Netlify (sin dependencias).
const fs=require('fs'),zlib=require('zlib');
const T=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=0xffffffff;for(const x of b)c=T[(c^x)&255]^(c>>>8);return (c^0xffffffff)>>>0};
const chunk=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function icon(size,pad){
  const px=Buffer.alloc(size*size*3),bg=hex('#141210');
  for(let i=0;i<size*size;i++)px.set(bg,i*3);
  const m=Math.round(size*(0.22+pad)),w=Math.floor((size-2*m)/5),base=size-m,r=Math.max(2,Math.floor(w/4));
  [['#2e7d6b',.45],['#c07d0e',.7],['#c8371e',1]].forEach(([c,h],i)=>{
    const x0=m+i*2*w,x1=x0+w+Math.floor(w/3),top=base-Math.round((size-2*m)*h),col=hex(c);
    for(let y=top;y<=base;y++)for(let x=x0;x<=x1;x++){
      const cx=x<x0+r?x0+r:x>x1-r?x1-r:x,cy=y<top+r?top+r:y>base-r?base-r:y;
      if((x-cx)**2+(y-cy)**2<=r*r)px.set(col,(y*size+x)*3)}});
  const raw=Buffer.alloc((size*3+1)*size);for(let y=0;y<size;y++){raw[y*(size*3+1)]=0;px.copy(raw,y*(size*3+1)+1,y*size*3,(y+1)*size*3)}
  const ih=Buffer.alloc(13);ih.writeUInt32BE(size,0);ih.writeUInt32BE(size,4);ih[8]=8;ih[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
fs.mkdirSync('icons',{recursive:true});
[['icon-192.png',192,0],['icon-512.png',512,0],['maskable-512.png',512,.08],['apple-touch-icon.png',180,0]].forEach(([n,s,p])=>fs.writeFileSync('icons/'+n,icon(s,p)));
console.log('Iconos generados');
