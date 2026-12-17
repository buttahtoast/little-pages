import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeBook,makeBlock,validateBooks} from '../dist/model.js';
import {makeToddlerAlphabetBook} from '../dist/book-templates.js';
import {playPlans,playPage,variedLetter} from '../scripts/toddler-play.mjs';
import {reviseCountingBook} from '../scripts/counting-revision.mjs';
import {practiceDefaults,questionFor} from '../dist/activities.js';

test('New number practice defaults to ten and cycles through every quantity before repeating',()=>{
 const book=makeBook('Practice'),page=book.pages[0],settings=practiceDefaults(page);assert.equal(settings.maxNumber,10);
 const counts=Array.from({length:10},(_,index)=>questionFor('count',{...settings,seed:13,index,page,book}).count);assert.deepEqual([...counts].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9,10]);
 for(let index=0;index<10;index++)assert.ok(questionFor('count',{...settings,seed:13,index,page,book,maxNumber:5}).count<=5);
});

test('All six book plans offer varied larger counts and comparisons; letter counts span 3–10',()=>{
 for(const key of ['en','de','it','fr','es','mixed']){
  const book=makeBook('Counts',key==='mixed'?'en':key),activities=playPlans[key].map((entry,index)=>playPage(book,key,entry,index).page),counts=activities.flatMap(p=>p.blocks.filter(b=>b.type==='count').map(b=>b.count));
  assert.ok(counts.every(n=>n>=3&&n<=10));assert.ok(new Set(counts).size>=5);assert.ok(Math.max(...counts)>=8);
  for(const page of activities)for(const block of page.blocks.filter(b=>b.type==='numbers'))assert.ok(block.number>=3&&block.number<=8);
  const alphabet=makeToddlerAlphabetBook('Letters',book.language);alphabet.pages.forEach((page,index)=>variedLetter(page,index,key));const letterCounts=alphabet.pages.flatMap(p=>p.blocks.filter(b=>b.type==='count').map(b=>b.count));assert.ok(new Set(letterCounts).size>=5);assert.equal(Math.max(...letterCounts),10);validateBooks([alphabet]);
 }
});
test('Counting revision updates reviewed quantities while preserving parent edits, added sections and page identities',()=>{
 const baseline=makeBook('Original'),letter=baseline.pages[0],count=makeBlock('count',letter);count.count=2;letter.blocks=[makeBlock('hero',letter),count];
 baseline.pages=[letter];const play=playPage(baseline,'en',['tap',1,'cow'],0).page,more=playPage(baseline,'en',['more',1,'bear'],1).page;baseline.pages.push(play,more);
 const template=structuredClone(baseline);template.pages[0].blocks[1].count=8;Object.assign(template.pages[1],playPage(baseline,'en',['tap',6,'cow'],0).page);Object.assign(template.pages[2],playPage(baseline,'en',['more',5,'bear'],1).page);
 const current=structuredClone(baseline),extra=makeBlock('text',letter);extra.text='Our game';current.pages[0].blocks.unshift(extra);current.pages[0].title='Our letter';current.pages[1].blocks[0].text='Count these our way';const before=structuredClone(current);
 const revised=reviseCountingBook(current,baseline,template);assert.deepEqual(current,before);assert.equal(revised.id,current.id);assert.deepEqual(revised.pages.map(p=>p.id),current.pages.map(p=>p.id));assert.equal(revised.pages[0].title,'Our letter');assert.deepEqual(revised.pages[0].blocks[0],extra);assert.equal(revised.pages[0].blocks[2].count,8);assert.equal(revised.pages[1].blocks[1].count,6);assert.equal(revised.pages[1].blocks[0].text,'Count these our way');assert.equal(revised.pages[2].blocks[1].number,5);assert.equal(revised.pages[1].title,template.pages[1].title);validateBooks([revised]);
 current.pages[0].blocks[2].count=9;current.pages[1].blocks[1].count=7;current.pages[2].blocks[1].mode='trace';const parentVersion=reviseCountingBook(current,baseline,template);assert.deepEqual(parentVersion.pages[0],current.pages[0]);assert.deepEqual(parentVersion.pages[1],current.pages[1]);assert.deepEqual(parentVersion.pages[2],current.pages[2]);
});
