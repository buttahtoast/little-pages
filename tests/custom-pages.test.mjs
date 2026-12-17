import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeBook,makePage,clonePage,cloneBook,copyPageToBook,validateBooks,makeState,normalizeState,exportBackup,importBackup,StudioStore,STORAGE_KEY} from '../dist/model.js';
import {makeDesignElement,graphicDataValid,designGeometry,designHeight} from '../dist/custom-pages.js';
import {attachDesignPointers,designKeyboard} from '../dist/design-editor.js';
import {bookFromTemplate} from '../dist/book-templates.js';
import {pageMarkup} from '../dist/page-renderer.js';
import {renderSidebar,renderInspector,renderLibrary} from '../dist/views.js';
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6M6sAAAAASUVORK5CYII=';
function designed(){const book=makeBook('Our discoveries');const page=makePage('A',{kind:'custom',designTemplate:'cover'});book.pages.unshift(page);book.graphics=[{id:'graphic.family',name:'Our picture.png',data:png,width:1,height:1}];page.elements.push(makeDesignElement('image',{graphicId:'graphic.family',alt:'A <family> & friends'}));return book;}
test('Custom covers and blank designs work in every language without changing legacy pages',()=>{
 for(const language of ['en','de','it','fr','es']){const book=makeBook('Cover',language);for(const designTemplate of ['cover','blank']){const page=makePage('A',{kind:'custom',designTemplate,language});book.pages.unshift(page);validateBooks([book]);const html=pageMarkup(page,book,{locale:language,interactive:true});assert.match(html,/custom-page/);assert.doesNotMatch(html,/paper-footer|block-tools|undefined/);assert.equal(page.blocks.length,0);assert.equal(page.elements.length,designTemplate==='cover'?3:0);}}
 const state=makeState();assert.deepEqual(normalizeState(state),state);
});
test('Graphics and custom designs survive backups, independent templates, page transfer and undo',()=>{
 const source=designed(),before=structuredClone(source),state={...makeState(),books:[source],activeBookId:source.id,activePageId:source.pages[0].id};
 assert.deepEqual(importBackup(exportBackup(source))[0],source);assert.deepEqual(normalizeState(state),state);
 const page=clonePage(source.pages[0]);assert.notEqual(page.elements[0].id,source.pages[0].elements[0].id);assert.equal(page.elements.at(-1).graphicId,'graphic.family');
 for(const copy of [cloneBook(source),bookFromTemplate({...source,isTemplate:true},{randomize:true})]){validateBooks([source,copy]);assert.notEqual(copy.graphics[0].id,source.graphics[0].id);assert.equal(copy.pages[0].elements.at(-1).graphicId,copy.graphics[0].id);assert.equal(copy.graphics[0].data,png);assert.equal(copy.pages[0].elements[1].text,source.pages[0].elements[1].text);}
 const destination=makeBook('Another book');const transferred=copyPageToBook(source.pages[0],source,destination);copyPageToBook(source.pages[0],source,destination);validateBooks([source,destination]);assert.equal(destination.graphics.length,1);assert.equal(transferred.elements.at(-1).graphicId,destination.graphics[0].id);assert.deepEqual(source,before);
 const values=new Map([[STORAGE_KEY,JSON.stringify(state)]]),store=new StudioStore({getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)});store.commit(()=>store.page.elements[1].text='A special title');store.undo();assert.equal(store.page.elements[1].text,before.pages[0].elements[1].text);store.undo(true);assert.equal(store.page.elements[1].text,'A special title');
});
test('Unsafe uploads, broken references, invalid geometry and HTML are rejected or escaped',()=>{
 assert.ok(graphicDataValid(png));for(const data of ['https://example.com/photo.png','data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIi8+','data:image/png;base64,PHNjcmlwdD4=','javascript:alert(1)'])assert.equal(graphicDataValid(data),false);
 for(const mutate of [b=>b.graphics[0].data='https://example.com/picture',b=>b.pages[0].elements.at(-1).graphicId='missing',b=>b.pages[0].elements[0].x=NaN,b=>b.pages[0].elements[0].width=101,b=>b.pages[0].elements[0].opacity=2,b=>b.pages[0].background='red;position:fixed',b=>b.pages[0].elements[1].font='url(evil)',b=>b.pages[0].elements.push({...b.pages[0].elements[0]})]){const b=designed();mutate(b);assert.throws(()=>validateBooks([b]),/invalidFile/);}
 const b=designed();b.pages[0].elements[1].text='<img src=x onerror="alert(1)">';validateBooks([b]);const markup=pageMarkup(b.pages[0],b);assert.match(markup,/&lt;img/);assert.doesNotMatch(markup,/<img src=x/);assert.match(markup,/A &lt;family&gt; &amp; friends/);assert.doesNotMatch(markup,/data-design-element|design-resize/);
});
test('Custom tool panels, real cover thumbnails and print layout render in all five interface languages',()=>{
 const book=designed(),state={...makeState(),books:[book],activeBookId:book.id,activePageId:book.pages[0].id};
 for(const locale of ['en','de','it','fr','es']){state.uiLocale=locale;const store={state,book,page:book.pages[0]},ui={selectedDesign:book.pages[0].elements.at(-1).id};for(const html of [renderSidebar(store,ui),renderInspector(store,ui),renderLibrary(store)])assert.doesNotMatch(html,/undefined/);assert.match(renderLibrary(store),/library-design-cover/);}
 assert.equal(designHeight('a4'),640*297/210);assert.equal(designHeight('letter'),640*11/8.5);
});
test('A scaled pointer gesture commits once; cancellation keeps the original design, and keyboard moves are bounded',()=>{
 const book=designed(),page=book.pages[0],e=page.elements[1];e.x=10;e.y=20;e.width=60;e.height=25;
 const events={},node={style:{},focus(){}},canvas={setPointerCapture(){},getBoundingClientRect:()=>({width:320,height:designHeight()/2})},document={addEventListener:(name,fn)=>events[name]=fn,querySelector:s=>s==='[data-design-canvas]'?canvas:node},store={book,page},ui={selectedDesign:e.id};let commits=0;
 const commit=fn=>{fn();commits++;},render=()=>{};attachDesignPointers({document,store,ui,commit,render});
 const target={closest:selector=>selector==='[data-design-element]'?{dataset:{designElement:e.id}}:null},event={target,pointerId:1,button:0,clientX:20,clientY:20,preventDefault(){}};
 events.pointerdown(event);events.pointermove({...event,clientX:52});assert.equal(commits,0);assert.equal(e.x,10);events.pointerup({...event,clientX:52});assert.equal(commits,1);assert.equal(e.x,20);
 events.pointerdown(event);events.pointermove({...event,clientX:84});events.pointercancel(event);assert.equal(commits,1);assert.equal(e.x,20);
 ui.selectedDesign=page.elements.at(-1).id;const imageX=page.elements.at(-1).x;
 assert.equal(designKeyboard({key:'ArrowRight',target,preventDefault(){},shiftKey:true},{store,ui,commit}),true);assert.equal(commits,2);assert.ok(e.x>20);assert.equal(ui.selectedDesign,e.id);assert.equal(page.elements.at(-1).x,imageX);const clamped=designGeometry(e,{x:200,width:60});assert.equal(clamped.x,40);
});
