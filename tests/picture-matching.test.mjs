import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeBook,makePage,makeBlock,validateBooks,exportBackup,importBackup,copyPageToBook} from '../dist/model.js';
import {makeToddlerAlphabetBook,bookFromTemplate} from '../dist/book-templates.js';
import {pictureMatching,pictureMatchingMarkup} from '../dist/picture-matching.js';
import {pageMarkup} from '../dist/page-renderer.js';
import {variedLetter} from '../scripts/toddler-play.mjs';
import {reviseLetterBook} from '../scripts/letter-revision.mjs';
import {label,getWord,initialLetter} from '../dist/vocabulary.js';

test('Picture matching uses stable concept pairs in every language, with separate shuffled words and optional answers',()=>{
 for(const language of ['en','de','it','fr','es']){
  const book=makeBook('Pictures',language),page=book.pages[0],block=makeBlock('picture-match',page);
  Object.assign(block,{wordIds:['noun.apple','noun.ant','noun.cat'],pictureCount:2,layoutSeed:31});page.blocks=[block];page.layout='workbook';validateBooks([book]);
  const pairs=pictureMatching(block,page,book);assert.deepEqual(pairs.pictures.map(w=>w.id),block.wordIds.slice(0,2));assert.deepEqual(new Set(pairs.choices.map(w=>w.id)),new Set(block.wordIds));
  assert.deepEqual(pictureMatching(block,page,structuredClone(book)),pairs);
  const html=pictureMatchingMarkup(block,page,book);assert.ok(html.includes(label(getWord('noun.apple'),language)));assert.doesNotMatch(html,/picture-match-solution|answer-line|undefined/);
  assert.doesNotMatch(html,/match-endpoint|<i>|<li>|<b>\d+<\/b>/);
  const answerHtml=pictureMatchingMarkup(block,page,book,{answers:true});assert.match(answerHtml,/picture-match-solution/);for(const picture of pairs.pictures)assert.ok(answerHtml.includes(`>${label(picture,language)}</small>`));
  block.arrangement='cards';assert.match(pageMarkup(page,book),/match-cards/);assert.match(pageMarkup(page,book),/workbook-page/);
 }
});
test('Letter headings contain only the letter pair, including accented initials',()=>{
 const book=makeBook('Letters','es'),page=book.pages[0];page.letter='Ñ';page.blocks=[makeBlock('hero',page)];page.blocks[0].title='A parent heading';
 const html=pageMarkup(page,book);assert.match(html,/<h1 class="hero-letter">[\s\S]*?<svg[^>]*aria-label="Ññ"/);assert.match(html,/hero-spark[^>]+aria-hidden="true"/);assert.doesNotMatch(html,/hero-eyebrow|A parent heading/);assert.equal(page.blocks[0].title,'A parent heading');
});
test('Missing translations and duplicate labels do not promote distractors into picture targets; custom text is escaped',()=>{
 const book=makeBook('Custom'),page=book.pages[0],block=makeBlock('picture-match',page);page.blocks=[block];
 book.customWords=[{id:'custom.apple',pos:'noun',emoji:'✨',translations:{en:'apple'}},{id:'custom.empty',pos:'noun',emoji:'✨',translations:{fr:'image'}},{id:'custom.markup',pos:'noun',emoji:'✨',translations:{en:'<img src=x onerror=alert(1)>'}}];
 block.wordIds=['noun.apple','custom.apple','noun.cat'];block.pictureCount=2;
 assert.deepEqual(pictureMatching(block,page,book).pictures.map(w=>w.id),['noun.apple']);
 block.wordIds=['custom.empty','custom.markup','noun.cat'];block.pictureCount=2;validateBooks([book]);
 assert.deepEqual(pictureMatching(block,page,book).pictures.map(w=>w.id),['custom.markup']);
 const html=pictureMatchingMarkup(block,page,book);assert.match(html,/&lt;img/);assert.doesNotMatch(html,/<img src=x/);
 block.wordIds=[];assert.match(pictureMatchingMarkup(block,page,book),/Add picture words/);validateBooks([book]);
});
test('Matching controls and workbook layout survive backups, independent templates and custom-word page copies',()=>{
 const book=makeBook('Source'),page=book.pages[0],block=makeBlock('picture-match',page);page.blocks=[block];page.layout='workbook';
 book.customWords=[{id:'custom.toy',pos:'noun',emoji:'✨',translations:{en:'My toy'}}];block.wordIds=['custom.toy','noun.cat'];block.pictureCount=1;block.arrangement='cards';block.layoutSeed=77;
 assert.deepEqual(importBackup(exportBackup(book))[0],book);
 const copy=bookFromTemplate(book,{randomize:true,seed:8});validateBooks([book,copy]);assert.equal(copy.pages[0].layout,'workbook');assert.equal(copy.pages[0].blocks[0].layoutSeed,77);assert.notEqual(copy.pages[0].blocks[0].wordIds[0],'custom.toy');assert.equal(copy.customWords[0].translations.en,'My toy');
 const destination=makeBook('Destination');const moved=copyPageToBook(page,book,destination);assert.equal(moved.layout,'workbook');assert.ok(destination.customWords.some(w=>w.id===moved.blocks[0].wordIds[0]));validateBooks([book,destination]);
 for(const mutate of [b=>b.pages[0].layout='evil',b=>b.pages[0].blocks[0].pictureCount=0,b=>b.pages[0].blocks[0].pictureCount=5,b=>b.pages[0].blocks[0].pictureCount=1.5,b=>b.pages[0].blocks[0].arrangement='evil',b=>b.pages[0].blocks[0].wordIds=['noun.missing']]){const invalid=structuredClone(book);mutate(invalid);assert.throws(()=>validateBooks([invalid]),/invalidFile/);}
});
test('Workbook tracing leaves room for independent marks and follows the book paper size without changing saved content',()=>{
 for(const language of ['en','de','it','fr','es']){
  const book=makeBook('Room to learn',language),page=book.pages[0],trace=makeBlock('trace',page);
  page.blocks=[trace];page.layout='workbook';trace.case='both';const before=structuredClone(book);
  const html=pageMarkup(page,book);
  assert.equal(html.match(/<div class="tracing-line"[^>]*>(.*?)<\/div>/)[1].match(/<svg /g).length,4);
  assert.match(html,/trace-free-line" role="img" aria-label="[^"]+"/);assert.doesNotMatch(html,/undefined/);
  assert.match(html,/data-paper="a4"/);assert.match(html,/--sheet-height:905\.1428571428571px/);assert.deepEqual(book,before);
  book.paper='letter';assert.match(pageMarkup(page,book),/data-paper="letter"/);assert.match(pageMarkup(page,book),/--sheet-height:828\.2352941176471px/);
  page.layout='standard';const standard=pageMarkup(page,book);assert.doesNotMatch(standard,/trace-free-line/);
  assert.equal(standard.match(/<div class="tracing-line"[^>]*>(.*?)<\/div>/)[1].match(/<svg /g).length,6);
 }
});
test('Every reviewed alphabet letter receives tracing, genuine picture-to-word matching and a varied third task on that page',()=>{
 for(const language of ['en','de','it','fr','es']){
  const book=makeToddlerAlphabetBook('Activities',language,[language]);book.pages.forEach((page,index)=>variedLetter(page,index,language));validateBooks([book]);
  const orders=new Set(),cases=new Set(),arrangements=new Set(),choices=new Set();
  for(const page of book.pages){assert.equal(page.layout,'workbook');assert.equal(page.blocks.length,4);const trace=page.blocks.find(b=>b.type==='trace'),match=page.blocks.find(b=>b.type==='picture-match');assert.ok(trace&&match);assert.ok(page.blocks.some(b=>['count','find','draw'].includes(b.type)));cases.add(trace.case);arrangements.add(match.arrangement);orders.add(page.blocks.map(b=>b.type).join(':'));const q=pictureMatching(match,page,book);assert.ok(q.pictures.length>=1);assert.ok(q.choices.length>q.pictures.length);for(const word of q.pictures)assert.equal(initialLetter(label(word,language),language),page.letter);choices.add(q.choices.map(w=>match.wordIds.indexOf(w.id)).join(','));assert.match(pageMarkup(page,book),/tracing-line/);assert.match(pageMarkup(page,book),/picture-match-choices/);}
  assert.ok(orders.size>=4);assert.equal(cases.size,3);assert.equal(arrangements.size,2);assert.ok(choices.size>=2);
  const x=book.pages.find(p=>p.letter==='X').blocks.find(b=>b.type==='picture-match');assert.equal(x.pictureCount,1);assert.equal(x.wordIds[0],'noun.xylophone');
 }
});
test('Revising letter activities preserves added sections, authored changes, non-letter pages and book identities',()=>{
 const baseline=makeToddlerAlphabetBook('German','de',['de']),current=structuredClone(baseline),template=structuredClone(baseline);
 const cover=makePage('A',{kind:'custom',designTemplate:'cover',language:'de',languages:['de']});baseline.pages.unshift(cover);current.pages.unshift(structuredClone(cover));
 const v=current.pages.find(p=>p.letter==='V'),extra=makeBlock('match',v);v.blocks.push(extra);v.title='Unser V';v.theme='peach';
 const a=current.pages.find(p=>p.kind==='letter'&&p.letter==='A');a.blocks[0].title='A für uns';
 current.childName='Learner';template.pages.forEach((p,i)=>variedLetter(p,i,'de'));const before=structuredClone(current),revised=reviseLetterBook(current,baseline,template);
 assert.deepEqual(current,before);assert.equal(revised.id,current.id);assert.equal(revised.childName,'Learner');assert.deepEqual(revised.pages[0],cover);
 const changed=revised.pages.find(p=>p.letter==='V');assert.equal(changed.id,v.id);assert.equal(changed.title,'Unser V');assert.equal(changed.theme,'peach');assert.deepEqual(changed.blocks.find(b=>b.id===extra.id),extra);assert.ok(changed.blocks.some(b=>b.type==='picture-match'));assert.ok(changed.blocks.some(b=>b.type==='trace'));
 assert.equal(revised.pages.find(p=>p.kind==='letter'&&p.letter==='A').blocks[0].title,'A für uns');validateBooks([revised]);
});
