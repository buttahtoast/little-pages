import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';

// Revise only reviewed counting fields. Keep identities, added content and any
// parent changes that differ from the previous edition.
export function reviseCountingBook(current,baseline,template){
 const result=structuredClone(current),activities=template.pages.filter(p=>p.kind==='activity');let activityIndex=0;
 for(const before of baseline.pages){
  const source=before.kind==='letter'?template.pages.find(p=>p.kind==='letter'&&p.language===before.language&&p.letter===before.letter):before.kind==='activity'?activities[activityIndex++]:null;
  if(!source)continue;
  const page=result.pages.find(p=>p.id===before.id);if(!page)continue;
  const counting=before.blocks.some(b=>{const current=page.blocks.find(item=>item.id===b.id);return current&&current.type===b.type&&(b.type==='count'&&current.count===b.count||b.type==='numbers'&&b.mode==='more'&&current.mode==='more'&&current.number===b.number);});
  if(!counting)continue;
  const update=(target,old,next,fields)=>{for(const field of fields)if(isDeepStrictEqual(target[field],old[field])&&!isDeepStrictEqual(old[field],next[field]))target[field]=structuredClone(next[field]);};
  const authoredPage=before.kind==='activity';
  if(authoredPage)update(page,before,source,['title']);
  before.blocks.forEach((old,index)=>{
   const block=page.blocks.find(b=>b.id===old.id),next=source.blocks[index];
   if(!block||!next||old.type!==next.type||block.type!==old.type)return;
   assert.equal(source.language,before.language,'Counting language changed');
   if(old.type==='count'&&block.count===old.count)update(block,old,next,['count','title']);
   else if(old.type==='numbers'&&old.mode==='more'&&block.mode==='more'&&next.mode==='more'&&block.number===old.number)update(block,old,next,['number','title']);
   else if(authoredPage&&old.type==='text')update(block,old,next,['title','text']);
  });
 }
 if(!isDeepStrictEqual(result,current))result.updatedAt=Date.now();
 return result;
}
