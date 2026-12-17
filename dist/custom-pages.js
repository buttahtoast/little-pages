// Portable, book-owned graphics. No external URLs or active image formats.
export const MAX_GRAPHIC_CHARS=300000;
export const MAX_GRAPHICS_CHARS=2000000;
export const DESIGN_FONTS={rounded:'Nunito, sans-serif',serif:'Georgia, serif',handwritten:'cursive',plain:'Arial, sans-serif'};
const designId=()=>globalThis.crypto?.randomUUID?.()||`design-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const color=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
const text=(value,max)=>typeof value==='string'&&value.length<=max;
const number=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;
const requireDesign=condition=>{if(!condition)throw new Error('invalidFile');};
export function designHeight(paper='a4'){return paper==='letter'?640*11/8.5:640*297/210;}
export function graphicDataValid(data){
  if(typeof data!=='string'||data.length>MAX_GRAPHIC_CHARS)return false;
  const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
  if(!match||match[2].length%4)return false;
  let bytes;try{bytes=atob(match[2].slice(0,32));}catch{return false;}
  return match[1]==='png'?bytes.startsWith('\x89PNG\r\n\x1a\n'):match[1]==='jpeg'?bytes.startsWith('\xff\xd8\xff'):bytes.startsWith('RIFF')&&bytes.slice(8,12)==='WEBP';
}
export function validateGraphics(book,unique){
  requireDesign(book.graphics===undefined||Array.isArray(book.graphics)&&book.graphics.length<=30);
  let size=0;
  for(const graphic of book.graphics||[]){unique(graphic.id);requireDesign(text(graphic.name,120)&&graphicDataValid(graphic.data)&&number(graphic.width,1,2400)&&number(graphic.height,1,2400));size+=graphic.data.length;}
  return size;
}
export function validateDesign(page,book,unique){
  requireDesign(color(page.background)&&['blank','cover'].includes(page.designTemplate)&&page.blocks.length===0&&Array.isArray(page.elements)&&page.elements.length<=40);
  for(const e of page.elements){
    unique(e.id);requireDesign(['text','image','shape'].includes(e.type)&&number(e.x,0,100)&&number(e.y,0,100)&&number(e.width,1,100)&&number(e.height,1,100)&&e.x+e.width<=100.001&&e.y+e.height<=100.001&&number(e.rotation,-180,180)&&number(e.opacity,0,1));
    if(e.type==='image')requireDesign((book.graphics||[]).some(g=>g.id===e.graphicId)&&text(e.alt,200)&&['contain','cover'].includes(e.fit));
    if(e.type==='shape')requireDesign(['rectangle','ellipse'].includes(e.shape)&&color(e.fill)&&number(e.radius,0,50));
    if(e.type==='text')requireDesign(text(e.text,2000)&&color(e.fill)&&Object.hasOwn(DESIGN_FONTS,e.font)&&number(e.fontSize,6,160)&&typeof e.bold==='boolean'&&typeof e.italic==='boolean'&&['left','center','right'].includes(e.align));
  }
}
export function makeDesignElement(type,options={}){
  const e={id:designId(),type,x:15,y:18,width:70,height:24,rotation:0,opacity:1};
  if(type==='text')Object.assign(e,{text:options.text||'',font:'rounded',fontSize:36,bold:true,italic:false,align:'center',fill:'#655084'});
  else if(type==='shape')Object.assign(e,{shape:options.shape||'rectangle',fill:'#e6eee4',radius:8});
  else if(type==='image')Object.assign(e,{graphicId:options.graphicId,alt:options.alt||'',fit:'contain',height:45});
  else throw new Error('invalidFile');
  return e;
}
export function designGeometry(element,values){
  const next={...element,...values},clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  next.width=clamp(next.width,1,100);next.height=clamp(next.height,1,100);
  next.x=clamp(next.x,0,100-next.width);next.y=clamp(next.y,0,100-next.height);
  return next;
}
export function remapBookGraphics(book,newId=designId){
  const ids=new Map((book.graphics||[]).map(g=>[g.id,newId()]));
  for(const g of book.graphics||[])g.id=ids.get(g.id);
  for(const p of book.pages)for(const e of p.elements||[])if(e.type==='image')e.graphicId=ids.get(e.graphicId);
}
export function copyDesignGraphics(page,source,destination,newId=designId){
  const ids=new Map();
  for(const e of page.elements||[]){if(e.type!=='image')continue;
    if(!ids.has(e.graphicId)){const g=(source.graphics||[]).find(g=>g.id===e.graphicId);requireDesign(g);destination.graphics??=[];
      let copy=destination.graphics.find(item=>item.data===g.data);
      if(!copy){copy={...g,id:newId()};destination.graphics.push(copy);}ids.set(g.id,copy.id);
    }e.graphicId=ids.get(e.graphicId);
  }
}
export async function prepareGraphic(file){
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)throw new Error('graphicInvalid');
  let image;try{image=await createImageBitmap(file);}catch{throw new Error('graphicInvalid');}
  try{
    if(!image.width||!image.height||image.width*image.height>40000000)throw new Error('graphicInvalid');
    let scale=Math.min(1,2400/Math.max(image.width,image.height));
    for(let attempt=0;attempt<10;attempt++){
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      const context=canvas.getContext('2d');if(!context)throw new Error('graphicInvalid');context.drawImage(image,0,0,canvas.width,canvas.height);
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',attempt<2?.88:.76));
      if(blob&&blob.size<=180*1024){
        const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('graphicInvalid'));reader.readAsDataURL(blob);});
        if(!graphicDataValid(data))throw new Error('graphicInvalid');
        return {id:designId(),name:file.name.slice(0,120),data,width:canvas.width,height:canvas.height};
      }scale*=.78;
    }throw new Error('graphicInvalid');
  }finally{image.close?.();}
}
