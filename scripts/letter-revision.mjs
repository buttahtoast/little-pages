import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';

const content=value=>Array.isArray(value)?value.map(content):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).filter(([key])=>!['id','updatedAt'].includes(key)).map(([key,v])=>[key,content(v)])):value;
// Update the requested letter worksheets without replacing covers, games,
// metadata, extra sections, or changed authored sections from the live book.
export function reviseLetterBook(current,baseline,template){
 const result=structuredClone(current);
 result.pages=result.pages.map(page=>{
  if(page.kind!=='letter')return page;
  const source=template.pages.find(p=>p.kind==='letter'&&p.language===page.language&&p.letter===page.letter);
  const original=baseline.pages.find(p=>p.id===page.id)||baseline.pages.find(p=>p.kind==='letter'&&p.language===page.language&&p.letter===page.letter);
  assert.ok(source&&original,'No reviewed baseline for a letter page');
  const next={...structuredClone(source),...page,layout:'workbook',blocks:structuredClone(source.blocks)},used=new Set();
  if(page.imageStyle===original.imageStyle)next.imageStyle=source.imageStyle;
  for(const block of next.blocks){const old=page.blocks.find(b=>b.type===block.type&&!used.has(b.id));if(old){block.id=old.id;used.add(old.id);}}
  for(const old of page.blocks){
   const before=original.blocks.find(b=>b.id===old.id)||original.blocks.find(b=>b.type===old.type&&isDeepStrictEqual(content(b),content(old)));
   if(before&&isDeepStrictEqual(content(before),content(old)))continue;
   const index=next.blocks.findIndex(b=>b.id===old.id);
   if(index>=0)next.blocks[index]=structuredClone(old);else next.blocks.push(structuredClone(old));
  }
  return next;
 });
 result.updatedAt=Date.now();return result;
}
