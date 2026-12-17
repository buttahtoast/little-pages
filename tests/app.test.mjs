import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import * as views from '../dist/views.js';
import { StudioStore,makeBlock,BLOCK_TYPES,STORAGE_KEY } from '../dist/model.js';
import { pageMarkup } from '../dist/page-renderer.js';
import { practiceDefaults,questionFor,ACTIVITY_TYPES } from '../dist/activities.js';

let source=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
const dependencies={};
for(const match of [...source.matchAll(/^import\s*\{([^}]+)\}\s*from\s*['"]([^'"]+)['"];?\s*$/gm)]){
  dependencies[match[2]]=await import(new URL(`../dist/${match[2]}`,import.meta.url));
  source=source.replace(match[0],`const {${match[1]}}=dependencies[${JSON.stringify(match[2])}];`);
}
function appHarness({width=1440,raw=null,savedValues=null,hash=''}={}){
  const nodes=new Map(),events={},windowEvents={},values=new Map(savedValues|| (raw?[[STORAGE_KEY,raw]]:[])),downloads=[];
  const element=()=>({innerHTML:'',textContent:'',inert:false,dataset:{},classList:{add(){},remove(){}},focus(){},scrollIntoView(){},click(){if(this.download)downloads.push(this.download);}});
  for(const id of ['#app','#modal-root','#toast','#print-root','#catalog-results','#sidebar-results','#picker-results'])nodes.set(id,element());
  const document={title:'Little Pages',documentElement:{lang:'en'},activeElement:null,body:element(),querySelector:s=>nodes.get(s)||null,querySelectorAll:()=>[],createElement:element,addEventListener:(name,fn)=>events[name]=fn};
  const window={innerWidth:width,location:{hash},history:{replaceState(state,title,value){window.location.hash=value;}},localStorage:{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)},addEventListener:(name,fn)=>windowEvents[name]=fn,print(){this.prints=(this.prints||0)+1;}};
  class Form {constructor(form){this.fields=form.fields;}get(key){const value=this.fields[key];return Array.isArray(value)?value[0]:value??null;}getAll(key){const value=this.fields[key];return value===undefined?[]:Array.isArray(value)?value:[value];}}
  const context={dependencies,window,document,FormData:Form,console,crypto:webcrypto,structuredClone,URL,Blob,requestAnimationFrame:fn=>fn(),setTimeout:()=>1,clearTimeout(){}};
  vm.createContext(context);vm.runInContext(source+'\nglobalThis.api={store,activityStore,ui,actions,openModal,closeModal,preparePrint};',context);
  return {api:context.api,nodes,events,windowEvents,window,values,downloads,submit:(id,fields)=>events.submit({preventDefault(){},target:{id,fields}})};
}
const fake=dataset=>({dataset});
test('Parents add picture-to-word matching, edit its choices/layout, print answers, undo and reload compact pages',()=>{
 const h=appHarness();h.api.actions.editor();h.api.actions['add-block'](fake({type:'picture-match'}));const block=h.api.store.page.blocks.at(-1);assert.equal(block.type,'picture-match');
 const change=(field,value,type='select-one')=>h.events.change({target:{dataset:{property:field},value,type,matches:()=>false}});
 change('pictureCount','1');change('arrangement','cards');assert.equal(block.pictureCount,1);assert.equal(block.arrangement,'cards');
 h.events.change({target:{dataset:{pageProperty:'layout'},value:'workbook'}});assert.equal(h.api.store.page.layout,'workbook');
 h.api.actions['shuffle-pictures']();assert.ok(Number.isInteger(block.layoutSeed));h.api.preparePrint();assert.match(h.nodes.get('#print-root').innerHTML,/picture-match-choices/);assert.match(h.nodes.get('#print-root').innerHTML,/workbook-page/);assert.doesNotMatch(h.nodes.get('#print-root').innerHTML,/picture-match-solution/);
 h.api.actions['preview']();h.events.change({target:{id:'preview-answers',dataset:{},checked:true}});h.api.preparePrint();assert.match(h.nodes.get('#print-root').innerHTML,/picture-match-solution/);
 const restored=appHarness({savedValues:h.values,hash:'#editor'});assert.equal(restored.api.store.page.layout,'workbook');assert.equal(restored.api.store.page.blocks.at(-1).pictureCount,1);assert.equal(restored.api.store.page.blocks.at(-1).arrangement,'cards');
});
test('Parents add a custom cover, design and layer elements, undo edits, and restore it after reload',()=>{
  const h=appHarness();h.api.actions['add-page']();h.api.actions['page-category'](fake({category:'custom'}));
  assert.match(h.nodes.get('#modal-root').innerHTML,/data-design-template="cover"/);
  h.api.actions['create-page'](fake({kind:'custom',letter:'A',designTemplate:'cover'}));
  assert.equal(h.api.store.book.pages[0].kind,'custom');assert.equal(h.api.store.page.elements.length,3);assert.match(h.nodes.get('#app').innerHTML,/design-sidebar/);
  h.api.actions['add-design'](fake({type:'text'}));let id=h.api.ui.selectedDesign;const count=h.api.store.page.elements.length;
  const layer={textContent:''},thumb={innerHTML:''};h.nodes.set(`.design-layers [data-id="${id}"] span`,layer);h.nodes.set(`.page-filmstrip [data-id="${h.api.store.page.id}"] .custom-thumbnail`,thumb);h.nodes.set('.paper-viewport',{innerHTML:''});
  h.events.input({target:{dataset:{designProperty:'text'},value:'For little discoveries <3',type:'textarea'}});assert.equal(h.api.store.page.elements.at(-1).text,'For little discoveries <3');assert.equal(layer.textContent,'For little discoveries <3');assert.match(thumb.innerHTML,/For little discoveries &lt;3/);
  h.events.change({target:{dataset:{designProperty:'width'},value:'150',type:'number'}});assert.equal(h.api.store.page.elements.at(-1).width,100);assert.equal(h.api.store.page.elements.at(-1).x,0);
  h.api.actions['design-layer'](fake({direction:'back'}));assert.equal(h.api.store.page.elements[0].id,id);
  h.api.actions['duplicate-design']();assert.equal(h.api.store.page.elements.length,count+1);assert.notEqual(h.api.ui.selectedDesign,id);
  h.api.actions['delete-design']();assert.equal(h.api.store.page.elements.length,count);h.api.actions.undo();assert.equal(h.api.store.page.elements.length,count+1);
  const restored=appHarness({savedValues:h.values,hash:'#editor'});assert.equal(restored.api.store.page.kind,'custom');assert.ok(restored.api.store.page.elements.some(e=>e.text==='For little discoveries <3'));assert.match(restored.nodes.get('#app').innerHTML,/custom-page/);
});
test('Parents create a complete toddler alphabet book, save it as a template, and make an independent child’s copy',()=>{
  const h=appHarness(),original=JSON.stringify(h.api.store.book);h.api.actions['new-book']();
  assert.match(h.nodes.get('#modal-root').innerHTML,/template-word-mode/);
  h.submit('book-form',{title:'Unser ABC',language:'de',languages:['en','de'],paper:'a4',childName:'First child',wordMode:'keep'});
  assert.equal(h.api.store.book.pages.length,29);assert.equal(h.api.store.page.language,'de');assert.equal(JSON.stringify(h.api.store.state.books[0]),original);
  h.api.actions['book-settings']();h.submit('book-form',{title:'Unser ABC',language:'de',languages:['en','de'],paper:'a4',childName:'First child',isTemplate:'on'});
  const template=h.api.store.book,before=JSON.stringify(template),count=h.api.store.state.books.length;
  assert.match(h.nodes.get('#app').innerHTML,/editing-template-note/);h.api.actions.library();assert.match(h.nodes.get('#app').innerHTML,/saved-template-card/);
  h.api.actions.home();assert.equal(h.nodes.get('#app').innerHTML.includes(`data-action="open-book" data-id="${template.id}"`),false);
  h.api.actions['use-book-template'](fake({id:template.id}));assert.match(h.nodes.get('#modal-root').innerHTML,/template-language-note/);
  h.submit('book-form',{title:'For Mia',paper:'letter',childName:'Mia',wordMode:'keep'});
  const copy=h.api.store.book;assert.equal(copy.isTemplate,false);assert.equal(copy.childName,'Mia');assert.equal(copy.paper,'letter');assert.equal(copy.language,'de');assert.deepEqual([...copy.languages],['de','en']);assert.equal(copy.pages.length,29);assert.notEqual(copy.pages[0].id,template.pages[0].id);assert.equal(JSON.stringify(template),before);
  assert.equal(h.api.store.state.books.length,count+1);h.api.actions.undo();assert.equal(h.api.store.state.books.length,count);assert.equal(h.api.store.book.isTemplate,true);h.api.actions.redo();assert.equal(h.api.store.book.title,'For Mia');
  const restored=appHarness({savedValues:h.values,hash:'#books'});assert.ok(restored.api.store.state.books.some(book=>book.id===template.id&&book.isTemplate));assert.equal(restored.api.store.book.title,'For Mia');
});
test('Template chooser and randomized copies work in all five interface and learning languages',()=>{
  for(const language of ['en','de','it','fr','es']){
    const h=appHarness();h.events.change({target:{id:'ui-language',value:language,dataset:{}}});h.api.actions['choose-book-template']();
    assert.equal(h.nodes.get('#modal-root').innerHTML.includes('undefined'),false);assert.match(h.nodes.get('#modal-root').innerHTML,/data-id="toddler-alphabet"/);
    h.api.actions['use-book-template'](fake({id:'toddler-alphabet'}));h.submit('book-form',{title:'Pictures',language,languages:[language],paper:'a4',wordMode:'random',isTemplate:'on'});
    const source=h.api.store.book,before=JSON.stringify(source);assert.ok(source.pages.length>=26);
    h.api.actions['use-book-template'](fake({id:source.id}));h.submit('book-form',{title:'New words',paper:'a4',wordMode:'random'});
    assert.equal(h.api.store.book.isTemplate,false);assert.equal(h.api.store.book.language,language);assert.equal(JSON.stringify(source),before);assert.equal(h.nodes.get('#app').innerHTML.includes('undefined'),false);
    h.api.actions['use-book-template'](fake({id:'starter-book'}));h.submit('book-form',{title:'Small',language,languages:[language],paper:'a4',wordMode:'random'});assert.equal(h.api.store.book.pages.length,3);
  }
});
test('Home is the default and presents the daily word, books, then every activity',()=>{
  for(const hash of ['', '#home', '#unknown']){
    const h=appHarness({hash}),html=h.nodes.get('#app').innerHTML;
    assert.equal(h.api.ui.view,'home');assert.equal(h.window.location.hash,'#home');
    assert.ok(html.indexOf('class="daily-feature"')<html.indexOf('class="home-books"'));
    assert.ok(html.indexOf('class="home-books"')<html.indexOf('class="home-activities"'));
    for(const type of ACTIVITY_TYPES)assert.ok(html.includes(`data-action="free-practice" data-type="${type}"`),type);
    assert.equal(html.includes('data-action="editor"'),false);assert.equal(html.includes('editor-layout'),false);
    assert.equal(html.includes('data-action="print"'),false);assert.equal(html.includes('data-action="preview"'),false);
    h.api.actions.print();assert.equal(h.nodes.get('#print-root').innerHTML,'');
  }
});
test('Books owns the editor navigation while existing direct editor links still work',()=>{
  const h=appHarness();h.api.actions.library();assert.equal(h.window.location.hash,'#books');
  assert.match(h.nodes.get('#app').innerHTML,/class="book-grid"/);assert.equal(h.nodes.get('#app').innerHTML.includes('editor-layout'),false);
  const id=h.api.store.book.id;h.api.actions['open-book'](fake({id}));assert.equal(h.window.location.hash,'#editor');
  let html=h.nodes.get('#app').innerHTML;assert.match(html,/class="active" data-action="library"[^>]*aria-current="page"/);
  assert.match(html,/class="editor-books-back" data-action="library"/);assert.equal(html.includes('data-action="editor"'),false);
  h.api.actions.home();assert.equal(h.window.location.hash,'#home');
  const restored=appHarness({savedValues:h.values,hash:'#editor'});assert.equal(restored.api.ui.view,'editor');assert.match(restored.nodes.get('#app').innerHTML,/editor-layout/);
  restored.window.location.hash='#books';restored.windowEvents.hashchange();assert.equal(restored.api.ui.view,'books');
});
test('Home supports every interface locale and an independent learning language without editing a book',()=>{
  const h=appHarness(),books=JSON.stringify(h.api.store.state.books);
  h.events.change({target:{id:'activity-language',value:'it',dataset:{}}});
  for(const locale of ['en','de','it','fr','es']){
    h.events.change({target:{id:'ui-language',value:locale,dataset:{}}});const html=h.nodes.get('#app').innerHTML;
    assert.equal(html.includes('undefined'),false);assert.equal(h.api.ui.daily.puzzle.lang,'it');
    assert.match(html,/<option value="it" selected>/);assert.equal(h.api.store.page.language,'en');
  }
  assert.equal(JSON.stringify(h.api.store.state.books),books);assert.equal(h.api.store.undoStack.length,0);
});
test('Both nature games allow retries, count a correct match once, and preserve all book data',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);h.events.change({target:{id:'activity-language',value:'fr',dataset:{}}});
  for(const type of ['leaves','tracks']){
    h.api.actions['free-practice'](fake({type}));const q=h.api.ui.question;
    assert.equal(q.lang,'fr');assert.equal(h.api.ui.practice.independent,true);
    h.api.actions['answer-practice'](fake({answer:q.options.find(word=>word.id!==q.answer).id}));
    assert.equal(h.api.ui.practice.score,0);assert.equal(h.api.ui.practice.solved,false);assert.match(h.nodes.get('#modal-root').innerHTML,/nature-retry/);
    h.api.actions['answer-practice'](fake({answer:q.answer}));h.api.actions['answer-practice'](fake({answer:q.answer}));
    assert.equal(h.api.ui.practice.score,1);assert.equal(h.api.ui.practice.solved,true);assert.match(h.nodes.get('#modal-root').innerHTML,/nature-discovery/);
    h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,1);assert.equal(h.api.ui.practice.solved,false);assert.notEqual(h.api.ui.question.pair.id,q.pair.id);
    h.api.actions['close-modal']();
  }
  assert.equal(JSON.stringify(h.api.store.state),before);assert.equal(h.api.store.undoStack.length,0);
});
test('A failed nature photo reveals its drawing and availability message without changing game or book data',()=>{
  const h=appHarness();h.api.actions['free-practice'](fake({type:'leaves'}));const before=JSON.stringify(h.api.store.state),answer=h.api.ui.question.answer;
  const fallback={hidden:true},classes=[],wrapper={querySelector:()=>fallback,classList:{add:value=>classes.push(value)}};
  const image={hidden:false,matches:selector=>selector==='img[data-nature-photo]',closest:()=>wrapper};
  h.events.error({target:image});assert.equal(image.hidden,true);assert.equal(fallback.hidden,false);assert.deepEqual(classes,['photo-unavailable']);
  assert.equal(h.api.ui.question.answer,answer);assert.equal(h.api.ui.practice.score,0);assert.equal(JSON.stringify(h.api.store.state),before);
});
test('Nature vocabulary cards return to the solved game and language changes reset only the round',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);h.api.actions['free-practice'](fake({type:'leaves'}));
  h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));const id=h.api.ui.question.answer;
  h.api.actions['nature-word']();let html=h.nodes.get('#modal-root').innerHTML;
  assert.match(html,/data-action="practice-return"/);assert.equal(html.includes('data-action="detail-add-word"'),false);
  h.api.actions['practice-return']();assert.equal(h.api.ui.question.answer,id);assert.equal(h.api.ui.practice.score,1);assert.match(h.nodes.get('#modal-root').innerHTML,/nature-discovery/);
  h.events.change({target:{dataset:{practiceProperty:'lang'},value:'de'}});assert.equal(h.api.ui.question.lang,'de');assert.equal(h.api.ui.practice.solved,false);
  assert.equal(h.api.store.page.language,'en');assert.equal(JSON.stringify(h.api.store.state),before);
  h.events.keydown({key:'Escape',target:{tagName:'BUTTON'},preventDefault(){}});assert.equal(h.nodes.get('#app').inert,false);
});
test('Plant filters reset the round, handle unavailable clues, and keep find-word cards linked to the game',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);h.api.actions['free-practice'](fake({type:'leaves'}));
  const change=(property,value)=>h.events.change({target:{dataset:{practiceProperty:property},value}});
  change('natureGroup','bushes');change('natureClue','nuts-fruit');
  assert.equal(h.api.ui.question.pair.plantGroup,'bushes');assert.ok(['nut','fruit'].includes(h.api.ui.question.pair.clueKind));
  h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));const clue=h.api.ui.question.pair.clueWordId,id=h.api.ui.question.pair.id;
  h.api.actions['nature-clue-word']();assert.match(h.nodes.get('#modal-root').innerHTML,/data-action="practice-return"/);
  assert.ok(h.nodes.get('#modal-root').innerHTML.includes(clue));h.api.actions['practice-return']();assert.equal(h.api.ui.question.pair.id,id);assert.equal(h.api.ui.practice.solved,true);
  h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,1);change('natureClue','bark');
  assert.equal(h.api.ui.practice.index,0);assert.equal(h.api.ui.question,null);assert.equal(h.api.ui.practice.solved,false);assert.equal(h.api.ui.practice.score,1);assert.match(h.nodes.get('#modal-root').innerHTML,/No photo clues for this combination/);
  change('natureGroup','trees');assert.equal(h.api.ui.question.pair.id,'bark.birch');
  change('lang','es');assert.equal(h.api.ui.question.lang,'es');assert.equal(h.api.ui.practice.natureClue,'bark');assert.equal(h.api.store.page.language,'en');
  assert.equal(JSON.stringify(h.api.store.state),before);assert.equal(h.api.store.undoStack.length,0);
});
test('Calendar and clock tasks retry, score once, reset settings, and preserve every book',()=>{
  const h=appHarness(),books=JSON.stringify(h.api.store.state.books),change=(property,value)=>h.events.change({target:{dataset:{practiceProperty:property},value}});
  for(const type of ['weekdays','months','clock']){
    h.api.actions['free-practice'](fake({type}));const q=h.api.ui.question;
    h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,0);
    h.api.actions['answer-practice'](fake({answer:q.options.find(option=>option.id!==q.answer).id}));assert.equal(h.api.ui.practice.score,0);assert.match(h.nodes.get('#modal-root').innerHTML,/time-retry/);
    h.api.actions['answer-practice'](fake({answer:q.answer}));h.api.actions['answer-practice'](fake({answer:q.answer}));assert.equal(h.api.ui.practice.score,1);
    h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,1);assert.equal(h.api.ui.practice.solved,false);
    change(type==='clock'?'clockLevel':'calendarMode',type==='clock'?'quarters':'before');assert.equal(h.api.ui.practice.index,0);assert.equal(h.api.ui.practice.score,1);assert.equal(h.api.ui.practice.feedback,null);
    const answer=h.api.ui.question.answer;change('lang','de');assert.equal(h.api.ui.question.lang,'de');assert.equal(h.api.ui.question.answer,answer);assert.equal(h.api.store.page.language,'en');
    h.api.actions['close-modal']();
  }
  assert.equal(JSON.stringify(h.api.store.state.books),books);assert.equal(h.api.store.undoStack.length,0);
});
test('Calendar words and linked clock numerals return to the same game without editing the book',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state.books);
  h.api.actions['free-practice'](fake({type:'weekdays'}));const answer=h.api.ui.question.answer;
  h.api.actions['time-word'](fake({wordId:'noun.monday'}));assert.match(h.nodes.get('#modal-root').innerHTML,/data-action="practice-return"/);assert.equal(h.nodes.get('#modal-root').innerHTML.includes('data-action="detail-add-word"'),false);
  h.api.actions['practice-return']();assert.equal(h.api.ui.question.answer,answer);assert.equal(h.api.ui.practice.score,0);
  h.api.actions['free-practice'](fake({type:'clock'}));h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));const clock=h.api.ui.question.answer,id=h.api.ui.question.reading.translations.en.links[0].wordId;
  h.api.actions['time-word'](fake({wordId:id}));assert.match(h.nodes.get('#modal-root').innerHTML,/word-detail-title/);h.api.actions['practice-return']();assert.equal(h.api.ui.question.answer,clock);assert.equal(h.api.ui.practice.solved,true);assert.equal(h.api.ui.practice.score,1);
  assert.equal(JSON.stringify(h.api.store.state.books),before);
});
test('Geography rounds retry, score once, rotate without changing questions, and never edit books',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state.books),change=(property,value)=>h.events.change({target:{dataset:{practiceProperty:property},value}});
  for(const type of ['cantons','countries']){
    h.api.actions['free-practice'](fake({type}));const q=h.api.ui.question;
    h.api.actions['answer-practice'](fake({answer:q.options.find(word=>word.id!==q.answer).id}));assert.equal(h.api.ui.practice.score,0);assert.match(h.nodes.get('#modal-root').innerHTML,/geo-retry/);
    if(type==='countries'){h.api.actions['geo-rotate'](fake({direction:'east'}));assert.equal(h.api.ui.practice.globeLon,30);assert.equal(h.api.ui.question.answer,q.answer);assert.equal(h.api.ui.practice.score,0);h.api.actions['geo-rotate'](fake({direction:'reset'}));assert.equal(h.api.ui.practice.globeLon,0);}
    h.api.actions['answer-practice'](fake({answer:q.answer}));h.api.actions['answer-practice'](fake({answer:q.answer}));assert.equal(h.api.ui.practice.score,1);
    h.api.actions['geo-word'](fake({wordId:q.answer}));assert.match(h.nodes.get('#modal-root').innerHTML,/data-action="practice-return"/);assert.equal(h.nodes.get('#modal-root').innerHTML.includes('data-action="detail-add-word"'),false);h.api.actions['practice-return']();assert.equal(h.api.ui.question.answer,q.answer);assert.equal(h.api.ui.practice.solved,true);
    h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,1);assert.equal(h.api.ui.practice.globeLon,0);if(type==='countries'){change('geoContinent','Oceania');assert.equal(h.api.ui.practice.index,0);assert.equal(h.api.ui.question.region.continent,'Oceania');}
    const id=h.api.ui.question.answer;change('lang','fr');assert.equal(h.api.ui.question.answer,id);assert.equal(h.api.ui.question.lang,'fr');assert.equal(h.api.store.page.language,'en');h.api.actions['close-modal']();
  }
  assert.equal(JSON.stringify(h.api.store.state.books),before);assert.equal(h.api.store.undoStack.length,0);
});
test('Globe zoom preserves rounds, feedback, rotation, and books; only a new round resets its scale',()=>{
  const h=appHarness(),books=JSON.stringify(h.api.store.state.books),zoom=direction=>h.api.actions['geo-zoom'](fake({direction}));
  h.api.actions['free-practice'](fake({type:'cantons'}));zoom('in');assert.equal(h.api.ui.practice.globeZoom,1);assert.equal(h.nodes.get('#modal-root').innerHTML.includes('data-action="geo-zoom"'),false);
  h.api.actions['free-practice'](fake({type:'countries'}));const q=h.api.ui.question,options=q.options.map(word=>word.id).join(',');
  zoom('in');assert.equal(h.api.ui.practice.globeZoom,2);zoom('in');zoom('in');zoom('in');assert.equal(h.api.ui.practice.globeZoom,8);assert.match(h.nodes.get('#modal-root').innerHTML,/data-direction="in"[^>]*disabled/);
  assert.equal(h.api.ui.question.answer,q.answer);assert.equal(h.api.ui.question.options.map(word=>word.id).join(','),options);assert.equal(h.api.ui.practice.score,0);
  h.api.actions['answer-practice'](fake({answer:q.options.find(word=>word.id!==q.answer).id}));zoom('out');assert.equal(h.api.ui.practice.globeZoom,4);assert.equal(h.api.ui.practice.feedback,'tryAgain');assert.equal(h.api.ui.practice.index,0);
  h.api.actions['geo-rotate'](fake({direction:'east'}));assert.equal(h.api.ui.practice.globeZoom,4);h.api.actions['geo-rotate'](fake({direction:'reset'}));assert.equal(h.api.ui.practice.globeZoom,4);assert.equal(h.api.ui.practice.globeLon,0);
  h.api.actions['answer-practice'](fake({answer:q.answer}));zoom('in');assert.equal(h.api.ui.practice.score,1);assert.equal(h.api.ui.practice.solved,true);
  h.api.actions['geo-word'](fake({wordId:q.answer}));h.api.actions['practice-return']();assert.equal(h.api.ui.practice.globeZoom,8);assert.equal(h.api.ui.question.answer,q.answer);
  zoom('reset');zoom('out');assert.equal(h.api.ui.practice.globeZoom,1);assert.match(h.nodes.get('#modal-root').innerHTML,/data-direction="out"[^>]*disabled/);assert.equal(h.api.ui.practice.score,1);
  zoom('in');h.api.actions['next-practice']();assert.equal(h.api.ui.practice.globeZoom,1);assert.equal(h.api.ui.practice.index,1);assert.equal(JSON.stringify(h.api.store.state.books),books);assert.equal(h.api.store.undoStack.length,0);
});
test('All views, dialogs, and activities render in every UI locale without missing keys',()=>{
  const store=new StudioStore({getItem(){return null},setItem(){}}),filter={lang:'en',query:'',pos:'',topic:'',letter:''};
  const ui={view:'editor',tab:'elements',selected:store.page.blocks[1].id,zoom:70,sidebarFilter:filter,catalogFilter:filter,pickerFilter:filter,catalogLimit:36,sidebarLimit:24,pickerLimit:24};
  for(const locale of ['en','de','it','fr','es']){
    store.state.uiLocale=locale;
    for(const name of ['renderHeader','renderSidebar','renderWorkspace','renderInspector','renderLibrary','renderVocabulary'])assert.equal(views[name](store,ui).includes('undefined'),false,`${locale}:${name}`);
    for(const kind of ['add-page','page-languages','new-book','book-settings','word-picker','custom-word','word-detail','preview','copy-page','confirm','recovery'])assert.ok(views.renderDialog(store,ui,{kind,language:'en',index:0,name:'Test',wordId:'verb.eat'}));
    for(const type of ACTIVITY_TYPES){const session={...practiceDefaults(store.page),type};assert.ok(views.renderPractice(store,session,questionFor(type,{...session,page:store.page,book:store.book})));}
  }
});
test('A phrase opens an inflected word’s base card and returns without changing the book',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);h.api.ui.view='vocabulary';h.api.ui.catalogFilter.lang='fr';
  h.api.actions['word-detail'](fake({wordId:'expression.where-is-toilet'}));
  assert.match(h.nodes.get('#modal-root').innerHTML,/data-action="phrase-part"/);
  h.api.actions['phrase-part'](fake({phraseId:'expression.where-is-toilet',language:'en',parentLanguage:'fr',tokenIndex:'1'}));
  const base=h.nodes.get('#modal-root').innerHTML;assert.match(base,/<h2 class="word-detail-title" lang="en">be<\/h2>/);assert.match(base,/<td>is<\/td>/);
  h.api.actions['phrase-back'](fake({wordId:'expression.where-is-toilet',language:'fr'}));
  assert.match(h.nodes.get('#modal-root').innerHTML,/Où sont les toilettes/);assert.equal(JSON.stringify(h.api.store.state),before);assert.equal(h.api.store.undoStack.length,0);
});
test('Contractions offer their constituent base words and remain keyboard-closeable',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);
  h.api.actions['word-detail'](fake({wordId:'expression.im-hungry'}));
  h.api.actions['phrase-part'](fake({phraseId:'expression.im-hungry',language:'en',parentLanguage:'en',tokenIndex:'0'}));
  const chooser=h.nodes.get('#modal-root').innerHTML;assert.match(chooser,/I’m/);assert.match(chooser,/data-word-id="pronoun.i"/);assert.match(chooser,/data-word-id="verb.be"/);
  h.api.actions['phrase-base'](fake({wordId:'verb.be',phraseId:'expression.im-hungry',language:'en',parentLanguage:'en'}));
  assert.match(h.nodes.get('#modal-root').innerHTML,/<h2 class="word-detail-title" lang="en">be<\/h2>/);
  h.events.keydown({key:'Escape',target:{tagName:'BUTTON'},preventDefault(){}});
  assert.equal(h.nodes.get('#app').inert,false);assert.equal(JSON.stringify(h.api.store.state),before);
});
test('Parent UI language changes independently of the learning content',()=>{
  const h=appHarness();h.api.actions.editor();h.events.change({target:{id:'ui-language',value:'fr',dataset:{}}});assert.equal(h.api.store.state.uiLocale,'fr');assert.equal(h.api.store.page.language,'en');assert.equal(h.window.localStorage.getItem(STORAGE_KEY).includes('"uiLocale":"fr"'),true);assert.match(h.nodes.get('#app').innerHTML,/Mes livres/);assert.match(h.nodes.get('#app').innerHTML,/Let’s write A/);assert.match(h.nodes.get('#app').innerHTML,/<h1 class="hero-letter">[\s\S]*?<svg[^>]*aria-label="Aa"/);
});
test('A new German book starts with German letter words and a German vocabulary filter',()=>{
  const h=appHarness();h.api.actions['new-book']();h.submit('book-form',{title:'Meine Welt',language:'de',languages:['de','it','fr','es'],childName:'Sam',paper:'a4'});assert.equal(h.api.store.book.title,'Meine Welt');assert.equal(h.api.store.page.language,'de');assert.equal(h.api.store.page.blocks[1].wordIds[0],'noun.apple');assert.equal(h.api.ui.catalogFilter.lang,'de');assert.match(h.nodes.get('#app').innerHTML,/Apfel/);
});
test('Changing a page language preserves the chosen concepts and custom headings',()=>{
  const h=appHarness();h.api.actions.editor();const ids=[...h.api.store.page.blocks[1].wordIds];h.api.store.page.blocks[0].title='A special heading';h.api.actions['page-languages']();h.submit('page-language-form',{language:'it',languages:['it','fr']});assert.equal(h.api.store.page.language,'it');assert.deepEqual(h.api.store.page.blocks[1].wordIds,ids);assert.equal(h.api.store.page.blocks[0].title,'A special heading');assert.match(h.nodes.get('#app').innerHTML,/mela/);
});
test('Multilingual car cards display all selected language equivalents',()=>{
  const h=appHarness();h.api.actions['detail-add-translation'](fake({wordId:'noun.car'}));const block=h.api.store.page.blocks.at(-1);assert.equal(block.type,'translate');const html=pageMarkup(h.api.store.page,h.api.store.book);for(const text of ['car','Auto','automobile','voiture','coche'])assert.ok(html.includes(text),text);
});
test('Any word type can be added and custom multilingual words survive reload',()=>{
  const h=appHarness();h.api.actions['add-word'](fake({wordId:'verb.run'}));assert.equal(h.api.store.page.blocks[1].wordIds.at(-1),'verb.run');h.api.actions['custom-word']();h.submit('custom-word-form',{en:'sparkle',de:'funkeln',it:'scintillare',fr:'scintiller',es:'brillar',pos:'verb',emoji:'✨'});const word=h.api.store.book.customWords[0];assert.equal(word.pos,'verb');assert.equal(word.translations.fr,'scintiller');const restored=appHarness({raw:h.values.get(STORAGE_KEY)});assert.equal(restored.api.store.book.customWords[0].translations.de,'funkeln');
});
test('Adding duplicate words or more than 12 words does not corrupt the section',()=>{
  const h=appHarness(),b=h.api.store.page.blocks[1];h.api.actions['add-word'](fake({wordId:'noun.apple'}));assert.equal(b.wordIds.length,4);for(const id of ['verb.run','verb.eat','adjective.red','adjective.big','noun.dog','noun.bear','noun.house','noun.book','noun.chair'])h.api.actions['add-word'](fake({wordId:id}));assert.equal(h.api.store.page.blocks[1].wordIds.length,12);
});
test('Custom word text is rendered as escaped text rather than HTML',()=>{
  const h=appHarness();h.api.actions.editor();h.api.actions['custom-word']();h.submit('custom-word-form',{en:'<img src=x onerror=alert(1)>',pos:'noun',emoji:'<svg>'});const html=h.nodes.get('#app').innerHTML;assert.match(html,/&lt;img/);assert.equal(html.includes('<img src=x'),false);assert.equal(h.api.store.book.customWords[0].emoji.includes('<'),false);
});
test('Typing keeps the editing control intact and groups the field into one undo step',()=>{
  const h=appHarness(),el={id:'section-title',dataset:{property:'title'},value:'My heading',matches:s=>s.includes('textarea')};h.events.input({target:el});el.value='My edited heading';h.events.input({target:el});assert.equal(h.api.store.page.blocks[1].title,'My edited heading');assert.equal(h.api.store.undoStack.length,1);h.api.actions.undo();assert.equal(h.api.store.page.blocks[1].title,'');
});
test('Counting cards replace their picture instead of appending multiple concepts',()=>{
  const h=appHarness();h.api.actions['add-block'](fake({type:'count'}));h.api.actions['add-word'](fake({wordId:'noun.cat'}));const b=h.api.store.page.blocks.at(-1);assert.equal(b.type,'count');assert.equal(b.wordIds.length,1);assert.equal(b.wordIds[0],'noun.cat');
});
test('Native drag-and-drop action handlers reorder sections and pages',()=>{
  const h=appHarness(),transfer={setData(){}};
  const start=dataset=>h.events.dragstart({target:{closest:()=>fake(dataset)},dataTransfer:transfer});
  const drop=dataset=>h.events.drop({preventDefault(){},target:{closest:()=>fake(dataset)}});
  const ids=h.api.store.book.pages.map(p=>p.id);start({dragType:'page',id:ids[0]});drop({pageDrop:ids[2]});assert.equal(h.api.store.book.pages.at(-1).id,ids[0]);
  const first=h.api.store.page.blocks[0].id,last=h.api.store.page.blocks.at(-1).id;start({dragType:'block',id:last});drop({blockDrop:first});assert.equal(h.api.store.page.blocks[0].id,last);
  start({dragType:'palette',type:'sentence'});drop({blockDrop:'end'});assert.equal(h.api.store.page.blocks.at(-1).type,'sentence');
});
test('Sentence practice accepts a correct sentence and cannot count it twice',()=>{
  const h=appHarness();h.api.actions.practice(fake({type:'sentence'}));const q=h.api.ui.question;for(let id=0;id<q.solution.length;id++)h.api.actions['pick-token'](fake({tokenId:String(id)}));h.api.actions['check-sentence']();assert.equal(h.api.ui.practice.score,1);assert.equal(h.api.ui.practice.solved,true);h.api.actions['clear-tokens']();h.api.actions['check-sentence']();assert.equal(h.api.ui.practice.score,1);h.api.actions['next-practice']();assert.equal(h.api.ui.practice.index,1);assert.equal(h.api.ui.practice.solved,false);
});
test('Wrong quiz answers invite another attempt and correct answers advance once',()=>{
  const h=appHarness();h.api.actions.practice(fake({type:'verb'}));h.api.actions['answer-practice'](fake({answer:'wrong'}));assert.equal(h.api.ui.practice.feedback,'tryAgain');assert.equal(h.api.ui.practice.score,0);h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));assert.equal(h.api.ui.practice.score,1);h.api.actions['answer-practice'](fake({answer:h.api.ui.question.answer}));assert.equal(h.api.ui.practice.score,1);
});
test('Modal backgrounds are inert and close restores editor interactions',()=>{
  const h=appHarness();h.api.actions.preview();assert.equal(h.nodes.get('#app').inert,true);assert.match(h.nodes.get('#modal-root').innerHTML,/aria-modal="true"/);h.api.actions['close-modal']();assert.equal(h.nodes.get('#app').inert,false);assert.equal(h.nodes.get('#modal-root').innerHTML,'');
});
test('Print output contains all pages and no editing actions in either paper format',()=>{
  const h=appHarness();h.api.actions.editor();for(const paper of ['a4','letter']){h.api.store.book.paper=paper;h.api.actions.print();const root=h.nodes.get('#print-root');assert.equal(root.dataset.paper,paper);assert.equal((root.innerHTML.match(/class="learning-page"/g)||[]).length,3);assert.equal(root.innerHTML.includes('data-action='),false);assert.match(root.innerHTML,new RegExp(`size:${paper==='a4'?'A4':'letter'}`));}assert.equal(h.window.prints,2);
});
test('Every printable activity renders with translated instructions in all five languages',()=>{
  const h=appHarness();for(const language of ['en','de','it','fr','es']){h.api.store.page.language=language;h.api.store.page.blocks=BLOCK_TYPES.map(type=>makeBlock(type,h.api.store.page));const html=pageMarkup(h.api.store.page,h.api.store.book,{answers:true});assert.equal(html.includes('undefined'),false);assert.equal(html.includes('data-action='),false);assert.ok(html.includes(`lang="${language}"`));assert.ok(html.includes('conjugation-table'));}
});
test('Narrow viewports start with a page that fits their width',()=>{
  for(const width of [320,375,390,430,640]){const h=appHarness({width});assert.ok(640*h.api.ui.zoom/100<=width-34,`${width}:${h.api.ui.zoom}`);}
});
test('Bulk alphabet creation skips existing pages and includes German umlauts',()=>{
  const h=appHarness();h.api.store.book.language='de';h.api.actions['add-page']();h.api.actions['full-alphabet']();const pages=h.api.store.book.pages.filter(p=>p.language==='de');assert.equal(pages.length,29);assert.ok(pages.some(p=>p.letter==='Ä'));h.api.actions['add-page']();h.api.actions['full-alphabet']();assert.equal(h.api.store.book.pages.filter(p=>p.language==='de').length,29);
});
test('Storage events block further content writes from a stale tab',()=>{
  const h=appHarness(),before=h.values.get(STORAGE_KEY);h.windowEvents.storage({key:STORAGE_KEY,newValue:'changed'});assert.equal(h.api.store.stale,true);assert.throws(()=>h.api.actions['add-block'](fake({type:'text'})),/otherTab/);assert.equal(h.values.get(STORAGE_KEY),before);
});
test('New-page language and number categories preserve all existing letter and activity templates',()=>{
  const h=appHarness();h.api.actions['add-page']();let html=h.nodes.get('#modal-root').innerHTML;assert.match(html,/Language pages/);assert.match(html,/Number pages/);assert.match(html,/data-letter="A"/);for(const type of ['words','trace','find','draw','text','translate','match','sentence','conjugate','sort'])assert.ok(html.includes(`data-section="${type}"`),type);
  h.api.actions['page-category'](fake({category:'numbers'}));html=h.nodes.get('#modal-root').innerHTML;for(const mode of ['trace','choose','color','sequence','more'])assert.ok(html.includes(`data-number-mode="${mode}"`),mode);assert.equal(html.includes('data-letter="Z"'),false);
});
test('A number page opens its editable task without adding language sections',()=>{
  const h=appHarness();h.api.actions['add-page']();h.api.actions['create-page'](fake({letter:'A',template:'numbers',numberMode:'choose'}));assert.equal(h.api.store.page.template,'numbers');assert.equal(h.api.store.page.kind,'activity');assert.equal(h.api.store.page.blocks.length,1);assert.equal(h.api.store.page.blocks[0].mode,'choose');assert.equal(h.api.ui.selected,h.api.store.page.blocks[0].id);
});
test('Coloring style changes apply to the canvas and print output and can be undone',()=>{
  const h=appHarness();h.api.actions.editor();h.events.change({target:{dataset:{pageProperty:'imageStyle'},value:'outline',matches:()=>false}});assert.equal(h.api.store.page.imageStyle,'outline');assert.match(h.nodes.get('#app').innerHTML,/learning-page outline-mode/);h.api.actions.print();assert.match(h.nodes.get('#print-root').innerHTML,/outline-art/);h.api.actions.undo();assert.equal(h.api.store.page.imageStyle,'color');
});
test('Shuffling counting pictures changes their saved seed without changing quantity',()=>{
  const h=appHarness();h.api.actions['add-block'](fake({type:'count'}));const original=h.api.store.page.blocks.at(-1).layoutSeed;h.api.actions['shuffle-pictures']();const b=h.api.store.page.blocks.at(-1);assert.equal(b.count,3);assert.equal(typeof b.layoutSeed,'number');h.api.actions.undo();assert.equal(h.api.store.page.blocks.at(-1).layoutSeed,original);
});
test('Number activities support zero and replacing their single picture',()=>{
  const h=appHarness();h.api.actions['add-block'](fake({type:'numbers'}));h.events.change({target:{dataset:{property:'number'},type:'number',min:'0',value:'0',matches:()=>false}});let b=h.api.store.page.blocks.at(-1);assert.equal(b.number,0);h.api.actions['add-word'](fake({wordId:'noun.duck'}));b=h.api.store.page.blocks.at(-1);assert.equal(b.wordIds.length,1);assert.equal(b.wordIds[0],'noun.duck');
});

test('Activities is a separate area with a daily game and all ten independent practice games',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);
  h.api.actions.activities();const html=h.nodes.get('#app').innerHTML;
  assert.equal(h.api.ui.view,'activities');assert.match(html,/data-action="daily-play"/);
  for(const type of ACTIVITY_TYPES)assert.ok(html.includes(`data-action="free-practice" data-type="${type}"`),type);
  assert.equal(html.includes('data-action="print"'),false);assert.equal(html.includes('editor-layout'),false);assert.equal(JSON.stringify(h.api.store.state),before);
});
test('Daily game accepts touch letters, saves a win, and leaves books and undo history untouched',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);h.api.actions['daily-play']();
  const answer=h.api.ui.daily.puzzle.answer;
  for(const key of answer)h.api.actions['daily-key'](fake({key}));h.api.actions['daily-submit']();
  assert.equal(h.api.ui.daily.game.guesses.length,1);assert.equal(h.api.ui.daily.game.guesses[0],answer);assert.match(h.nodes.get('#app').innerHTML,/Word discovered!/);
  assert.equal(JSON.stringify(h.api.store.state),before);assert.equal(h.api.store.undoStack.length,0);
  const restored=appHarness({savedValues:h.values});restored.api.actions['daily-play']();assert.equal(restored.api.ui.daily.game.guesses[0],answer);assert.equal(restored.api.ui.discovered,1);
});
test('Activity learning language is independent from both interface language and book content',()=>{
  const h=appHarness();h.api.actions.activities();h.events.change({target:{id:'activity-language',value:'es',dataset:{}}});
  h.events.change({target:{id:'ui-language',value:'de',dataset:{}}});h.api.actions['daily-play']();
  assert.equal(h.api.ui.daily.puzzle.lang,'es');assert.equal(h.api.store.page.language,'en');assert.equal(h.api.store.state.uiLocale,'de');assert.match(h.nodes.get('#app').innerHTML,/Aktivitäten/);assert.match(h.nodes.get('#app').innerHTML,/lang="es"/);
  h.events.change({target:{id:'activity-language',value:'fr',dataset:{}}});assert.equal(h.api.ui.daily.puzzle.lang,'fr');assert.equal(h.api.ui.daily.game.guesses.length,0);
});
test('Independent practice uses its own language and letter without changing the active page',()=>{
  const h=appHarness(),before=JSON.stringify(h.api.store.state);h.api.actions.activities();
  h.events.change({target:{id:'activity-language',value:'es',dataset:{}}});
  for(const type of ACTIVITY_TYPES){h.api.actions['free-practice'](fake({type}));assert.equal(h.api.ui.practice.independent,true);assert.equal(h.api.ui.question.lang,'es');assert.ok(h.api.ui.question);h.api.actions['close-modal']();}
  h.api.actions['free-practice'](fake({type:'letter'}));h.events.change({target:{dataset:{practiceProperty:'letter'},value:'Ñ'}});assert.equal(h.api.ui.question.letter,'Ñ');assert.equal(h.api.store.page.letter,'A');assert.equal(JSON.stringify(h.api.store.state),before);
});
test('Daily views render all locales, preserve accessible non-color feedback, and hide answers until completion',()=>{
  const h=appHarness();for(const locale of ['en','de','it','fr','es']){
    h.api.store.state.uiLocale=locale;h.events.change({target:{id:'activity-language',value:locale,dataset:{}}});h.api.actions.activities();assert.equal(h.nodes.get('#app').innerHTML.includes('undefined'),false);
    h.api.actions['daily-play']();const html=h.nodes.get('#app').innerHTML;assert.equal((html.match(/class="daily-row"/g)||[]).length,6);assert.equal((html.match(/class="daily-tile/g)||[]).length,30);assert.equal(html.includes(`data-word-id="${h.api.ui.daily.puzzle.conceptId}"`),false);assert.match(html,/aria-live="polite"/);assert.match(html,/daily-legend/);
    h.api.actions['daily-hint']();assert.match(h.nodes.get('#app').innerHTML,/daily-picture-hint/);
  }
});

test('Activities and daily links open directly and preserve the route after reload',()=>{
  for(const [hash,view] of [['#activities','activities'],['#daily','daily']]){
    const h=appHarness({hash});assert.equal(h.api.ui.view,view);assert.ok(h.nodes.get('#app').innerHTML.includes(view==='daily'?'daily-board':'daily-feature'));
    h.api.actions.editor();assert.equal(h.window.location.hash,'#editor');h.api.actions['daily-play']();assert.equal(h.window.location.hash,'#daily');
    const restored=appHarness({savedValues:h.values,hash:h.window.location.hash});assert.equal(restored.api.ui.view,'daily');
    restored.window.location.hash='#activities';restored.windowEvents.hashchange();assert.equal(restored.api.ui.view,'activities');
  }
});
test('Changing a free-game language updates the hub and cannot accidentally use page words',()=>{
  const h=appHarness({hash:'#activities'});h.api.actions['free-practice'](fake({type:'translation'}));
  h.events.change({target:{dataset:{practiceProperty:'lang'},value:'fr'}});assert.equal(h.api.ui.daily.puzzle.lang,'fr');
  h.events.change({target:{dataset:{practiceProperty:'scope'},value:'page'}});assert.equal(h.api.ui.practice.scope,'all');assert.ok(h.api.ui.question);
  h.api.actions['close-modal']();assert.match(h.nodes.get('#app').innerHTML,/<option value="fr" selected>/);
});
test('Printing from Activities cannot populate the output with a book',()=>{
  const h=appHarness({hash:'#daily'});h.api.actions.print();assert.equal(h.nodes.get('#print-root').innerHTML,'');assert.equal(h.window.prints,1);
});
