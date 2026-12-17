import { LANGUAGES, getWord, label, initialLetter, alphabet, searchWords } from './vocabulary.js';
import { t } from './i18n.js';
import { StudioStore, STORAGE_KEY, BLOCK_TYPES, uid, makeBook, makePage, makeBlock, cloneBook, clonePage, pageTitle, letterWords, copyPageToBook, importBackup, exportBackup } from './model.js';
import { pageMarkup } from './page-renderer.js';
import { questionFor, practiceDefaults, isCorrect, freePracticePage } from './activities.js';
import { ActivityStore, ACTIVITY_STORAGE_KEY, dailyPuzzle, dailyStatus, dailyText } from './daily-word.js';
import { randomSeed } from './numeracy.js';
import { makeDesignElement, designGeometry, designHeight, prepareGraphic, MAX_GRAPHICS_CHARS } from './custom-pages.js';
import { attachDesignPointers, designKeyboard } from './design-editor.js';
import { designPageMarkup, designElementLabel } from './custom-design.js';
import { TODDLER_ALPHABET_TEMPLATE, STARTER_BOOK_TEMPLATE, makeToddlerAlphabetBook, bookFromTemplate, randomizeBookWords } from './book-templates.js';
import { phraseParts } from './phrases.js';
import { installTracing } from './tracing.js';
import { clockReading, calendarWords } from './time-learning.js';
import { GEO_ACTIVITIES, geographyRegions, normalizeGlobeZoom, GLOBE_ZOOM_MIN, GLOBE_ZOOM_MAX } from './geography.js';
import { esc, icon } from './ui-utils.js';
import { renderHeader, renderSidebar, renderWorkspace, renderInspector, renderLibrary, renderVocabulary, renderDialog, renderPractice, renderActivities, renderHome, renderDaily, dailyDraftCells, catalogResults, sidebarWords, pickerResults } from './views.js';

const $=(selector,root=document)=>root.querySelector(selector);
const updateTracing=installTracing(document);
let storage;
try{storage=window.littlePagesStorage||window.localStorage;}catch{storage=null;}
const store=new StudioStore(storage);
const activityStore=new ActivityStore(storage);
if(storage?.status==='serverConflict'){store.stale=true;store.error='serverConflict';}
const freshFilter=lang=>({lang,query:'',pos:'',topic:'',letter:''});
const routes={home:'#home',books:'#books',editor:'#editor',vocabulary:'#words',activities:'#activities',daily:'#daily'};
const routeView=()=>Object.keys(routes).find(view=>routes[view]===window.location?.hash)||'home';
const ui={serverBacked:!!storage?.status,view:routeView(),tab:'elements',selected:store.page.blocks.find(b=>b.type==='words')?.id||null,zoom:window.innerWidth<=650?Math.min(60,Math.floor((window.innerWidth-34)/640*20)*5):70,catalogFilter:freshFilter(store.page.language),sidebarFilter:freshFilter(store.page.language),pickerFilter:freshFilter(store.page.language),catalogLimit:36,sidebarLimit:24,pickerLimit:24,drag:null,editingElement:null,practice:null,question:null,recoveryDownloaded:false,daily:null,dailyDraft:'',dailyMessage:'',activityError:activityStore.error,discovered:0};
const tr=(key,params)=>t(store.state.uiLocale,key,params);
const currentBlock=()=>store.page.blocks.find(b=>b.id===ui.selected);
const currentDesign=()=>store.page.elements?.find(e=>e.id===ui.selectedDesign);
let modal=null,lastFocused=null,toastTimer,resizeTimer;

function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3800);}
function errorToast(error){const key=['otherTab','tooFewWords','noLetterWords','matchNeedLanguages','storageError'].includes(error.message)?error.message:'invalidFile';toast(tr(key,{letter:store.page.letter}));}
function sizePaper(){const viewport=$('.paper-viewport'),paper=$('.paper-viewport>.learning-page');if(viewport&&paper)viewport.style.minHeight=`${paper.offsetHeight*ui.zoom/100}px`;}
function renderPaper(){const viewport=$('.paper-viewport');if(!viewport)return;viewport.innerHTML=pageMarkup(store.page,store.book,{interactive:true,index:store.book.pages.findIndex(p=>p.id===store.page.id),selected:ui.selected,selectedDesign:ui.selectedDesign,locale:store.state.uiLocale});
  if(store.page.kind==='custom'){
    const thumbnail=$(`.page-filmstrip [data-id="${store.page.id}"] .custom-thumbnail`);if(thumbnail)thumbnail.innerHTML=designPageMarkup(store.page,store.book);
    for(const e of store.page.elements){const label=$(`.design-layers [data-id="${e.id}"] span`);if(label)label.textContent=designElementLabel(e,store.book,store.state.uiLocale);}
  }updateTracing();requestAnimationFrame(sizePaper);}
function serverNotice(){return `<span>${tr(storage.status)}</span>${storage.status==='serverConflict'?`<button data-action="download-workspace-copy">${tr('downloadDeviceCopy')}</button><button data-action="use-server-copy" ${ui.serverBackupDownloaded?'':'disabled'}>${tr('useServerCopy')}</button>`:storage.status==='serverOffline'?`<button data-action="retry-server">${tr('retryServer')}</button>`:''}`;}
function render(){
  if(!store.page.elements?.some(e=>e.id===ui.selectedDesign))ui.selectedDesign=null;
  const stage=$('.canvas-stage'),position=stage?{top:stage.scrollTop,left:stage.scrollLeft}:null;
  if(window.location&&window.location.hash!==routes[ui.view])window.history?.replaceState(null,'',routes[ui.view]);
  document.documentElement.lang=store.state.uiLocale;
  ui.sidebarFilter.lang=store.page.language;ui.pickerFilter.lang=store.page.language;
  if(!store.page.blocks.some(b=>b.id===ui.selected))ui.selected=null;
  if(['home','activities','daily'].includes(ui.view))syncDaily();
  const body=ui.view==='home'?renderHome(store,ui):ui.view==='books'?renderLibrary(store):ui.view==='vocabulary'?renderVocabulary(store,ui):ui.view==='activities'?renderActivities(store,ui):ui.view==='daily'?renderDaily(store,ui):`<div class="editor-layout">${renderSidebar(store,ui)}${renderWorkspace(store,ui)}${renderInspector(store,ui)}</div>`;
  $('#app').innerHTML=renderHeader(store,ui)+(storage?.status?`<div id="server-storage-status" class="save-alert server-storage-note" data-state="${storage.status}" role="status">${serverNotice()}</div>`:'')+(store.error&&store.error!=='serverConflict'?`<div class="save-alert" role="status"><span>${tr(store.error)}</span><button data-action="${store.recoveryRaw!==null?'recovery':'backup'}">${tr(store.recoveryRaw!==null?'recoverData':'backup')}</button></div>`:'')+body;
  if(position&&$('.canvas-stage')){$('.canvas-stage').scrollTop=position.top;$('.canvas-stage').scrollLeft=position.left;}
  updateTracing();requestAnimationFrame(sizePaper);
}
function commit(fn,{repaint=true,recordHistory=true}={}){store.commit(fn,{recordHistory});if(repaint)render();if(store.error)toast(tr(store.error));}
function closeModal(){modal=null;$('#modal-root').innerHTML='';$('#app').inert=false;document.body.classList.remove('has-modal');if(lastFocused?.isConnected)lastFocused.focus();else $('.main-nav .active')?.focus();}
function renderModal(focus=true){
  if(!modal)return;$('#app').inert=true;
  const body=modal.kind==='practice'?renderPractice(practiceContext(),ui.practice,ui.question):renderDialog(store,ui,modal);
  const title=modal.kind==='practice'?tr('play'):modal.kind==='preview'?tr('preview'):['word-detail','phrase-part'].includes(modal.kind)?tr('vocabulary'):tr('editor');
  $('#modal-root').innerHTML=`<div class="modal-backdrop" data-action="backdrop-close"><section class="modal ${modal.kind==='preview'?'modal-preview':modal.kind==='practice'?'modal-practice':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><button class="icon-button modal-close" data-action="close-modal" aria-label="${tr('close')}">${icon('close')}</button>${body}</section></div>`;
  updateTracing();
  if(focus)requestAnimationFrame(()=>((typeof focus==='string'?$(focus):null)||$('#modal-root [autofocus]')||$('#modal-root .practice-feedback .button')||(modal?.kind==='practice'&&ui.question?.type==='sentence'?$('#modal-root [data-action="check-sentence"]:not(:disabled)')||$('#modal-root .practice-tiles button:not(:disabled)'):null)||$('#modal-root .modal-close'))?.focus());
}
function openModal(kind,options={}){lastFocused=document.activeElement;modal={kind,...options};document.body.classList.add('has-modal');renderModal();}
function revealSelection(){requestAnimationFrame(()=>$('.learning-block.selected')?.scrollIntoView({behavior:'smooth',block:'nearest'}));}
function addBlock(type,at=store.page.blocks.length){
  if(store.page.kind==='custom'){toast(tr('customLearningHint'));return;}
  if(!BLOCK_TYPES.includes(type))return;if(store.page.blocks.length>=30){toast(tr('pageFull'));return;}
  const b=makeBlock(type,store.page);commit(()=>{store.page.blocks.splice(at,0,b);ui.selected=b.id;});revealSelection();
}
function wordDestination(){return (currentBlock()?.wordIds?currentBlock():store.page.blocks.find(b=>b.type==='words'))||null;}
function addWord(id){
  if(store.page.kind==='custom'){toast(tr('customLearningHint'));return false;}
  if(!getWord(id,store.book.customWords))return false;let target=wordDestination();
  if(!['count','numbers'].includes(target?.type)&&target?.wordIds.includes(id)){toast(tr('alreadyAdded'));return false;}
  if(!['count','numbers'].includes(target?.type)&&target?.wordIds.length>=12){toast(tr('sectionFull'));return false;}
  if(!target&&store.page.blocks.length>=30){toast(tr('pageFull'));return false;}
  commit(()=>{if(!target){target=makeBlock('words',store.page);target.wordIds=[];store.page.blocks.push(target);}if(['count','numbers'].includes(target.type))target.wordIds=[id];else target.wordIds.push(id);ui.selected=target.id;});revealSelection();toast(tr('wordAdded'));return true;
}
function moveBlock(id,delta){const list=store.page.blocks,from=list.findIndex(b=>b.id===id),to=from+delta;if(from<0||to<0||to>=list.length)return;commit(()=>{const [b]=list.splice(from,1);list.splice(to,0,b);});}
function practiceContext(){return ui.practice?.independent?{state:store.state,page:freePracticePage(ui.practice.lang,ui.practice.letter),book:{customWords:[]}}:store;}
function newPractice(type,independent=false){
  ui.practice=practiceDefaults(independent?freePracticePage(activityStore.state.language):store.page);ui.practice.independent=independent;ui.practice.letter='A';const b=independent?null:currentBlock();
  if(type==='verb'&&b?.type==='conjugate')ui.practice.verbId=b.verbId;
  if(type==='sentence'&&b?.type==='sentence')ui.practice.sceneId=b.sentenceId;
  if(['count','more','sequence'].includes(type)&&b?.wordIds?.length)ui.practice.wordId=b.wordIds[0];
  if(type){ui.practice.type=type;updateQuestion();}openModal('practice');
}
function updateQuestion(){
  const s=ui.practice;s.selected=[];s.feedback=null;s.solved=false;s.lastAnswer=null;
  if(GEO_ACTIVITIES.includes(s.type)){s.globeLon=0;s.globeLat=0;s.globeZoom=1;}
  if(s.independent)s.scope='all';
  const context=practiceContext();
  try{ui.question=questionFor(s.type,{...s,page:context.page,book:context.book});s.error=null;}catch(error){ui.question=null;s.error=error.message;}
}
function answerPractice(answer){const s=ui.practice;if(!ui.question||s.solved)return;s.lastAnswer=answer;if(isCorrect(ui.question,answer)){s.feedback='correct';s.solved=true;s.score++;}else s.feedback='tryAgain';renderModal();}
function syncDaily(){
  activityStore.refresh();const puzzle=dailyPuzzle(activityStore.state.language);
  if(ui.daily?.puzzle.key!==puzzle.key){ui.dailyDraft='';ui.dailyMessage=ui.daily&&ui.daily.puzzle.day!==puzzle.day?'dailyNewDay':'';}
  ui.daily={puzzle,game:activityStore.game(puzzle)};ui.activityError=activityStore.error;ui.discovered=activityStore.discovered(puzzle.lang);
}
function currentDaily(){const key=ui.daily?.puzzle.key;syncDaily();if(key!==ui.daily.puzzle.key){render();return false;}return true;}
function updateDailyDraft(value){
  if(ui.view!=='daily'||!currentDaily()||dailyStatus(ui.daily.puzzle,ui.daily.game)!=='playing')return;
  ui.dailyDraft=dailyText(value,ui.daily.puzzle.lang).replace(/[^\p{L}]/gu,'').slice(0,5);
  const input=$('#daily-guess');if(input)input.value=ui.dailyDraft;
  const row=$('[data-daily-draft]');if(row)row.innerHTML=dailyDraftCells(ui.dailyDraft,ui.daily.puzzle.lang);
}
function submitDaily(){
  if(ui.view!=='daily'||!currentDaily())return;
  try{activityStore.submit(ui.daily.puzzle,$('#daily-guess')?.value??ui.dailyDraft);ui.dailyDraft='';ui.dailyMessage='';}
  catch(error){ui.dailyMessage=['dailyLength','dailyUnknown','dailyRepeated','dailyFinished'].includes(error.message)?error.message:'dailySaveError';}
  render();$('#daily-guess')?.focus();
}
function download(data,name,type='application/json'){const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function backup(){download(JSON.stringify(exportBackup(store.book),null,2),`${store.book.title.normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/gi,'-').toLowerCase()||'little-pages'}.json`);toast(tr('downloaded'));}
function preparePrint(){const root=$('#print-root');if(['home','activities','daily'].includes(ui.view)){root.innerHTML='';document.body.classList.add('printing-activity');return;}const book=store.book,answers=modal?.kind==='preview'&&modal.answers;root.dataset.paper=book.paper;root.innerHTML=`<style>@page{size:${book.paper==='letter'?'letter':'A4'};margin:0}</style>${book.pages.map((p,index)=>pageMarkup(p,book,{index,answers})).join('')}`;updateTracing();document.title=`${book.title} — Little Pages`;}
async function speakWord(id,lang){
  const word=getWord(id,store.book.customWords),text=label(word,lang);if(!text){toast(tr('missingTranslation'));return;}
  return speakText(text,lang);
}
async function speakText(text,lang){
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){toast(tr('audioUnavailable'));return;}
  const synth=window.speechSynthesis;let voices=synth.getVoices();
  if(!voices.length){await new Promise(resolve=>{const done=()=>{synth.removeEventListener('voiceschanged',done);resolve();};synth.addEventListener('voiceschanged',done,{once:true});setTimeout(done,450);});voices=synth.getVoices();}
  const voice=voices.find(v=>v.lang.toLowerCase()===LANGUAGES[lang].speech.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(`${lang}-`));
  if(!voice){toast(tr('voiceUnavailable'));return;}synth.cancel();const utterance=new window.SpeechSynthesisUtterance(text);utterance.lang=LANGUAGES[lang].speech;utterance.voice=voice;utterance.rate=.8;synth.speak(utterance);
}
function updateResults(scope){const target=$(`#${scope}-results`);if(target)target.innerHTML=scope==='catalog'?catalogResults(store,ui):scope==='sidebar'?sidebarWords(store,ui):pickerResults(store,ui);}
function readFilter(el){const scope=el.dataset.filterScope,filter=ui[`${scope}Filter`];if(!filter)return;filter[el.dataset.filter]=el.value;ui[`${scope}Limit`]=scope==='catalog'?36:24;if(el.dataset.filter==='lang'&&!alphabet(filter.lang).includes(filter.letter))filter.letter='';updateResults(scope);if(el.dataset.filter==='lang')render();}

function addDesign(type,options={}){
  if(store.page.kind!=='custom')return;
  if(store.page.elements.length>=40){toast(tr('designLimit'));return;}
  commit(()=>{const e=makeDesignElement(type,{text:tr('coverTitle'),...options});
    if(type==='image'){const g=store.book.graphics.find(g=>g.id===e.graphicId);e.height=Math.min(65,Math.max(5,70*640/designHeight(store.book.paper)*g.height/g.width));}
    store.page.elements.push(e);ui.selectedDesign=e.id;});
}
async function uploadDesignGraphic(file){
  if(ui.designUploading||!file||store.page.kind!=='custom')return;
  if(store.page.elements.length>=40){toast(tr('designLimit'));return;}
  const pageId=store.page.id,bookId=store.book.id;ui.designUploading=true;toast(tr('graphicUploading'));
  try{
    const graphic=await prepareGraphic(file);
    if(store.page.id!==pageId||store.book.id!==bookId){toast(tr('graphicCancelled'));return;}
    const existing=store.book.graphics?.find(g=>g.data===graphic.data);
    const total=store.state.books.reduce((n,b)=>n+(b.graphics||[]).reduce((sum,g)=>sum+g.data.length,0),0);
    if(!existing&&(total+graphic.data.length>MAX_GRAPHICS_CHARS||(store.book.graphics?.length||0)>=30)){toast(tr('graphicBudget'));return;}
    commit(()=>{store.book.graphics??=[];if(!existing)store.book.graphics.push(graphic);
      const g=existing||graphic,e=makeDesignElement('image',{graphicId:g.id,alt:g.name});e.height=Math.min(65,Math.max(5,70*640/designHeight(store.book.paper)*g.height/g.width));store.page.elements.push(e);ui.selectedDesign=e.id;});toast(tr('changed'));
  }catch{toast(tr('graphicInvalid'));}finally{ui.designUploading=false;}
}
function editDesignProperty(el){
  const e=currentDesign();if(!e)return;const field=el.dataset.designProperty;
  let value=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;
  if(el.type==='number'&&(!Number.isFinite(value)||el.value===''))return;
  if(['x','y','width','height'].includes(field))Object.assign(e,designGeometry(e,{[field]:value}));
  else {if(field==='opacity')value=Math.max(0,Math.min(100,value))/100;if(field==='rotation')value=Math.max(-180,Math.min(180,value));if(field==='fontSize')value=Math.max(6,Math.min(160,value));if(field==='radius')value=Math.max(0,Math.min(50,value));e[field]=value;}
}
const actions={
  'add-design'(el){addDesign(el.dataset.type,{shape:el.dataset.shape});},
  'reuse-graphic'(el){addDesign('image',{graphicId:el.dataset.id});},
  'delete-graphic'(el){if(store.book.pages.some(p=>p.elements?.some(e=>e.graphicId===el.dataset.id)))return;commit(()=>store.book.graphics=store.book.graphics.filter(g=>g.id!==el.dataset.id));},
  'select-design'(el){ui.selectedDesign=el.dataset.id;render();$(`[data-design-element="${ui.selectedDesign}"]`)?.focus({preventScroll:true});},
  'deselect-design'(){ui.selectedDesign=null;render();},
  'delete-design'(){const e=currentDesign();if(e)commit(()=>{store.page.elements=store.page.elements.filter(item=>item.id!==e.id);ui.selectedDesign=null;});},
  'duplicate-design'(){const e=currentDesign();if(!e)return;if(store.page.elements.length>=40){toast(tr('designLimit'));return;}commit(()=>{const copy=designGeometry({...structuredClone(e),id:uid()},{x:e.x+2,y:e.y+2});store.page.elements.splice(store.page.elements.indexOf(e)+1,0,copy);ui.selectedDesign=copy.id;});},
  'design-layer'(el){const e=currentDesign();if(!e)return;commit(()=>{const list=store.page.elements,i=list.indexOf(e),direction=el.dataset.direction;list.splice(i,1);list.splice(direction==='front'?list.length:direction==='back'?0:direction==='forward'?Math.min(i+1,list.length):Math.max(i-1,0),0,e);});},
  'design-fill-page'(){const e=currentDesign();if(e?.type!=='image')return;commit(()=>{Object.assign(e,{x:0,y:0,width:100,height:100,rotation:0,fit:'cover'});const list=store.page.elements;list.splice(list.indexOf(e),1);list.unshift(e);});},
  'retry-server'(){storage?.flush?.();},
  'download-workspace-copy'(){download(JSON.stringify({format:'little-pages',version:2,books:store.state.books,state:store.state,activities:activityStore.state},null,2),'little-pages-device-workspace.json');ui.serverBackupDownloaded=true;render();},
  async 'use-server-copy'(){if(!ui.serverBackupDownloaded||!storage?.useServerCopy)return;try{await storage.useServerCopy();window.location.reload();}catch{toast(tr('serverOffline'));}},
  home(){ui.view='home';render();},
  library(){ui.view='books';render();},editor(){ui.view='editor';render();if(ui.selected)revealSelection();},vocabulary(){ui.view='vocabulary';render();},
  activities(){ui.view='activities';render();},
  'daily-play'(){ui.view='daily';render();$('#daily-guess')?.focus();},
  'daily-key'(el){updateDailyDraft(ui.dailyDraft+el.dataset.key);},
  'daily-backspace'(){updateDailyDraft([...ui.dailyDraft].slice(0,-1).join(''));},
  'daily-submit'(){submitDaily();},
  'daily-hint'(){if(!currentDaily())return;activityStore.hint(ui.daily.puzzle);render();},
  'free-practice'(el){newPractice(el.dataset.type,true);},
  'nature-word'(){if(ui.practice?.solved&&['leaves','tracks'].includes(ui.question?.type))openModal('word-detail',{wordId:ui.question.word.id,language:ui.question.lang,fromPractice:true});},
  'nature-clue-word'(){if(ui.practice?.solved&&ui.question?.type==='leaves')openModal('word-detail',{wordId:ui.question.pair.clueWordId,language:ui.question.lang,fromPractice:true});},
  'practice-return'(){if(ui.practice&&ui.question)openModal('practice');},
  'geo-word'(el){const q=ui.question,id=el.dataset.wordId;if(q&&GEO_ACTIVITIES.includes(q.type)&&geographyRegions(q.type,ui.practice.geoContinent).some(region=>region.id===id))openModal('word-detail',{wordId:id,language:q.lang,fromPractice:true});},
  'geo-rotate'(el){const s=ui.practice;if(ui.question?.type!=='countries')return;const direction=el.dataset.direction;if(direction==='reset'){s.globeLon=0;s.globeLat=0;}else if(['west','east','north','south'].includes(direction)){if(direction==='west'||direction==='east')s.globeLon=((s.globeLon+(direction==='west'?-30:30)+540)%360)-180;else s.globeLat=Math.max(-170,Math.min(170,s.globeLat+(direction==='north'?15:-15)));}else return;renderModal(`[data-action="geo-rotate"][data-direction="${direction}"]`);},
  'geo-zoom'(el){const s=ui.practice;if(ui.question?.type!=='countries')return;const direction=el.dataset.direction;if(!['in','out','reset'].includes(direction))return;const current=normalizeGlobeZoom(s.globeZoom);s.globeZoom=normalizeGlobeZoom(direction==='reset'?1:direction==='in'?current*2:current/2);const focus=direction==='in'&&s.globeZoom===GLOBE_ZOOM_MAX?'out':direction==='out'&&s.globeZoom===GLOBE_ZOOM_MIN?'in':direction;renderModal(`[data-action="geo-zoom"][data-direction="${focus}"]`);},
  'time-word'(el){const q=ui.question,id=el.dataset.wordId;if(!q)return;const allowed=q.type==='clock'&&ui.practice.solved?Object.values(q.reading.translations).flatMap(phrase=>phrase.links.map(link=>link.wordId)):['weekdays','months'].includes(q.type)?calendarWords(q.type).map(word=>word.id):[];if(allowed.includes(id))openModal('word-detail',{wordId:id,language:q.lang,fromPractice:true});},
  'speak-clock'(el){const q=ui.question,reading=clockReading(Number(el.dataset.hour),Number(el.dataset.minute));if(q?.type==='clock'&&reading)speakText(reading.translations[q.lang].text,q.lang).catch(()=>toast(tr('audioUnavailable')));},
  'open-book'(el){const b=store.state.books.find(b=>b.id===el.dataset.id);if(!b)return;store.state.activeBookId=b.id;store.state.activePageId=b.pages[0].id;ui.selected=null;ui.view='editor';store.persist();render();},
  tab(el){ui.tab=el.dataset.tab;render();},'book-settings'(){openModal('book-settings');},
  'new-book'(){if(store.state.books.length>=100){toast(tr('limitBooks'));return;}openModal('new-book',{templateId:TODDLER_ALPHABET_TEMPLATE});},
  'choose-book-template'(){openModal('choose-book-template');},
  'use-book-template'(el){if(store.state.books.length>=100){toast(tr('limitBooks'));return;}const id=el.dataset.id;if(![TODDLER_ALPHABET_TEMPLATE,STARTER_BOOK_TEMPLATE].includes(id)&&!store.state.books.some(book=>book.id===id&&book.isTemplate))return;openModal('new-book',{templateId:id});},
  'page-languages'(){openModal('page-languages');},
  'page-settings'(){ui.selected=null;ui.selectedDesign=null;render();if(window.innerWidth<=900)$('.inspector')?.scrollIntoView({behavior:'smooth',block:'start'});},
  'add-page'(){if(store.book.pages.length>=100){toast(tr('limitPages'));return;}openModal('add-page',{language:store.book.language});},
  'page-category'(el){modal.category=el.dataset.category;renderModal();},
  'create-page'(el){if(store.book.pages.length>=100){toast(tr('limitPages'));return;}const p=makePage(el.dataset.letter,{language:modal.language,languages:store.book.languages,blank:el.dataset.blank==='true',kind:el.dataset.kind||'letter',template:el.dataset.template||'',designTemplate:el.dataset.designTemplate||'blank'});if(el.dataset.section)p.blocks=[makeBlock(el.dataset.section,p)];if(el.dataset.numberMode)p.blocks[0].mode=el.dataset.numberMode;commit(()=>{if(p.kind==='custom'&&p.designTemplate==='cover')store.book.pages.unshift(p);else store.book.pages.push(p);store.state.activePageId=p.id;ui.selectedDesign=null;ui.selected=p.template==='numbers'?p.blocks[0]?.id:null;ui.view='editor';});closeModal();},
  'full-alphabet'(){const language=modal.language,missing=alphabet(language).filter(letter=>!store.book.pages.some(p=>p.kind==='letter'&&p.language===language&&p.letter===letter));if(!missing.length){toast(tr('alphabetComplete'));return;}if(store.book.pages.length+missing.length>100){toast(tr('limitPages'));return;}commit(()=>{const pages=missing.map(letter=>makePage(letter,{language,languages:store.book.languages}));store.book.pages.push(...pages);store.state.activePageId=pages[0].id;ui.selected=null;ui.view='editor';});closeModal();toast(tr('changed'));},
  'select-page'(el){store.choosePage(el.dataset.id);ui.selected=null;render();$('.canvas-stage')?.scrollTo(0,0);},
  'add-block'(el){addBlock(el.dataset.type);},
  'delete-block'(el){commit(()=>{store.page.blocks=store.page.blocks.filter(b=>b.id!==el.dataset.id);if(ui.selected===el.dataset.id)ui.selected=null;});},
  'duplicate-block'(el){if(store.page.blocks.length>=30){toast(tr('pageFull'));return;}const i=store.page.blocks.findIndex(b=>b.id===el.dataset.id);if(i<0)return;commit(()=>{const b={...structuredClone(store.page.blocks[i]),id:uid()};store.page.blocks.splice(i+1,0,b);ui.selected=b.id;});},
  'move-block-up'(el){moveBlock(el.dataset.id,-1);},'move-block-down'(el){moveBlock(el.dataset.id,1);},
  'duplicate-page'(el){if(store.book.pages.length>=100){toast(tr('limitPages'));return;}const original=store.book.pages.find(p=>p.id===el.dataset.id);if(!original)return;commit(()=>{const p=clonePage(original);store.book.pages.splice(store.book.pages.indexOf(original)+1,0,p);store.state.activePageId=p.id;ui.selected=null;});},
  'delete-page'(el){if(store.book.pages.length===1){toast(tr('keepPage'));return;}const p=store.book.pages.find(pg=>pg.id===el.dataset.id);if(p)openModal('confirm',{targetType:'page',targetId:p.id,name:pageTitle(p)});},
  'duplicate-book'(el){if(store.state.books.length>=100){toast(tr('limitBooks'));return;}const b=store.state.books.find(b=>b.id===el.dataset.id);if(b)commit(()=>store.state.books.push(cloneBook(b,store.state.uiLocale)));},
  'delete-book'(el){if(store.state.books.length===1){toast(tr('keepBook'));return;}const b=store.state.books.find(b=>b.id===el.dataset.id);if(b)openModal('confirm',{targetType:'book',targetId:b.id,name:b.title});},
  'confirm-delete'(){const {targetType,targetId}=modal;commit(()=>{if(targetType==='page'){store.book.pages=store.book.pages.filter(p=>p.id!==targetId);store.state.activePageId=store.book.pages[0].id;}else{store.state.books=store.state.books.filter(b=>b.id!==targetId);store.state.activeBookId=store.state.books[0].id;store.state.activePageId=store.book.pages[0].id;}ui.selected=null;});closeModal();},
  'copy-page'(){if(store.state.books.length<2){toast(tr('noOtherBooks'));return;}openModal('copy-page');},
  theme(el){commit(()=>store.page.theme=el.dataset.theme);},columns(el){const b=currentBlock();if(b?.type==='words')commit(()=>b.columns=Number(el.dataset.columns));},deselect(){ui.selected=null;render();},
  'shuffle-pictures'(){const b=currentBlock();if(b&&['count','numbers','picture-match'].includes(b.type))commit(()=>b.layoutSeed=randomSeed());},
  'remove-word'(el){const b=currentBlock();if(b?.wordIds&&!['count','numbers'].includes(b.type))commit(()=>b.wordIds.splice(Number(el.dataset.index),1));},
  'fill-letter'(){const b=currentBlock();if(b?.type==='words'){const ids=letterWords(store.page.letter,store.page.language);if(!ids.length){toast(tr('noLetterWords',{letter:store.page.letter}));return;}commit(()=>b.wordIds=ids);}},
  'word-picker'(){ui.pickerFilter=freshFilter(store.page.language);ui.pickerLimit=24;openModal('word-picker');},
  'custom-word'(){if(store.book.customWords.length>=1000){toast(tr('invalidFile'));return;}openModal('custom-word');},
  'add-word'(el){addWord(el.dataset.wordId);},'pick-word'(el){const count=['count','numbers'].includes(currentBlock()?.type);if(addWord(el.dataset.wordId)){if(count)closeModal();else renderModal();}},
  'word-detail'(el){openModal('word-detail',{wordId:el.dataset.wordId,language:ui.view==='vocabulary'?ui.catalogFilter.lang:store.page.language});},
  'phrase-part'(el){const {phraseId,language,parentLanguage}=el.dataset,tokenIndex=Number(el.dataset.tokenIndex),part=phraseParts(getWord(phraseId),language)?.[tokenIndex];if(!part?.wordIds.length)return;if(part.wordIds.length===1)openModal('word-detail',{wordId:part.wordIds[0],language,fromPhrase:{id:phraseId,language:parentLanguage}});else openModal('phrase-part',{phraseId,language,parentLanguage,tokenIndex});},
  'phrase-base'(el){const {wordId,phraseId,language,parentLanguage}=el.dataset;if(getWord(wordId))openModal('word-detail',{wordId,language,fromPhrase:{id:phraseId,language:parentLanguage}});},
  'phrase-back'(el){openModal('word-detail',{wordId:el.dataset.wordId,language:el.dataset.language});},
  'detail-add-word'(el){if(addWord(el.dataset.wordId))closeModal();},
  'detail-add-translation'(el){if(store.page.blocks.length>=30){toast(tr('pageFull'));return;}commit(()=>{const b=makeBlock('translate',store.page);b.wordIds=[el.dataset.wordId];store.page.blocks.push(b);ui.selected=b.id;});closeModal();revealSelection();toast(tr('wordAdded'));},
  'more-catalog'(){ui.catalogLimit+=36;updateResults('catalog');},'more-sidebar'(){ui.sidebarLimit+=24;updateResults('sidebar');},'more-picker'(){ui.pickerLimit+=24;updateResults('picker');},
  'reset-filters'(){ui.catalogFilter=freshFilter(ui.catalogFilter.lang);ui.catalogLimit=36;render();},
  undo(){if(store.undo()){render();toast(tr('undone'));}},redo(){if(store.undo(true)){render();toast(tr('redone'));}},
  'zoom-in'(){ui.zoom=Math.min(125,ui.zoom+10);render();},'zoom-out'(){ui.zoom=Math.max(30,ui.zoom-10);render();},
  'zoom-reset'(){const stage=$('.canvas-stage');if(stage){const height=$('.paper-viewport>.learning-page')?.offsetHeight||828;ui.zoom=Math.max(30,Math.min(100,Math.floor(Math.min((stage.clientWidth-40)/640,(stage.clientHeight-42)/height)*20)*5));render();}},
  preview(){openModal('preview',{index:store.book.pages.findIndex(p=>p.id===store.page.id),answers:false});},
  'preview-prev'(){modal.index=Math.max(0,modal.index-1);renderModal();},'preview-next'(){modal.index=Math.min(store.book.pages.length-1,modal.index+1);renderModal();},
  print(){preparePrint();window.print();},backup,'close-modal'(){closeModal();},'backdrop-close'(el,event){if(event.target===el)closeModal();},
  practice(el){newPractice(el?.dataset.type);},'start-practice'(el){ui.practice.type=el.dataset.type;updateQuestion();renderModal();},
  'practice-menu'(){if(ui.practice.independent){closeModal();render();return;}ui.practice.type=null;ui.question=null;renderModal();},'answer-practice'(el){answerPractice(el.dataset.answer);},
  'pick-token'(el){const s=ui.practice,token=ui.question?.tiles.find(token=>token.id===Number(el.dataset.tokenId));if(!token||s.solved||s.selected.some(t=>t.id===token.id))return;s.selected.push(token);s.feedback=null;renderModal();},
  'unpick-token'(el){if(ui.practice.solved)return;ui.practice.selected.splice(Number(el.dataset.index),1);ui.practice.feedback=null;renderModal();},
  'clear-tokens'(){if(ui.practice.solved)return;ui.practice.selected=[];ui.practice.feedback=null;renderModal();},
  'check-sentence'(){answerPractice(ui.practice.selected);},'next-practice'(){if(!ui.practice.solved)return;ui.practice.index++;updateQuestion();renderModal();},
  speak(el){speakWord(el.dataset.wordId,el.dataset.language).catch(()=>toast(tr('audioUnavailable')));},
  'export-vocabulary'(){const words=searchWords({...ui.catalogFilter,customWords:store.book.customWords});const csvCell=value=>{let str=String(value);if(/^[\s]*[=+@\-]/.test(str))str=`'${str}`;return `"${str.replaceAll('"','""')}"`;};const rows=[['id','type','topic',...Object.keys(LANGUAGES)],...words.map(w=>[w.id,w.pos,w.topic,...Object.keys(LANGUAGES).map(l=>label(w,l))])];download('\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n'),'little-pages-vocabulary.csv','text/csv;charset=utf-8');},
  import(){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>5*1024*1024)throw new Error('invalidFile');const books=importBackup(JSON.parse(await file.text()));if(store.state.books.length+books.length>100){toast(tr('limitBooks'));return;}commit(()=>books.forEach(source=>{const b=cloneBook(source,store.state.uiLocale);b.title=source.title;store.state.books.push(b);}));toast(tr('imported',{n:books.length}));}catch(error){errorToast(error);}};input.click();},
  recovery(){openModal('recovery');},'recover-data'(){download(store.recoveryRaw||'','little-pages-preserved-data.json');ui.recoveryDownloaded=true;renderModal();},
  'start-fresh'(){if(!ui.recoveryDownloaded)return;store.recoveryRaw=null;store.persist();closeModal();render();},
};

document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]');if(el&&!el.disabled){const handler=actions[el.dataset.action];if(handler){try{handler(el,event);}catch(error){errorToast(error);}return;}}
  if(store.page.kind==='custom'&&event.target.closest('[data-design-canvas]')){const item=event.target.closest('[data-design-element]');const id=item?.dataset.designElement||null;if(ui.selectedDesign!==id){ui.selectedDesign=id;render();}return;}
  const block=event.target.closest('[data-block-id]');if(block&&!event.target.closest('button')&&ui.selected!==block.dataset.blockId){ui.selected=block.dataset.blockId;render();}else if(event.target.closest('[data-page-canvas]')&&!block){ui.selected=null;render();}
});
document.addEventListener('input',event=>{
  const el=event.target;if(el.id==='daily-guess'){updateDailyDraft(el.value);return;}if(el.dataset.filter==='query'){readFilter(el);return;}
  if(el.dataset.designProperty&&['text','alt'].includes(el.dataset.designProperty)){
    try{const group=ui.editingElement===el;ui.editingElement=el;commit(()=>editDesignProperty(el),{repaint:false,recordHistory:!group});renderPaper();}catch(error){errorToast(error);}return;
  }
  if(!el.matches('input[type="text"],input:not([type]),textarea')||!el.dataset.property&&!el.dataset.pageProperty)return;
  try{const group=ui.editingElement===el;ui.editingElement=el;commit(()=>{if(el.dataset.property){const b=currentBlock();if(b)b[el.dataset.property]=el.value;}else store.page[el.dataset.pageProperty]=el.value;},{repaint:false,recordHistory:!group});renderPaper();if(el.dataset.pageProperty==='title'){const title=$('.page-title [data-action="page-settings"]');if(title)title.innerHTML=`${esc(pageTitle(store.page))}${icon('pencil')}`;}}catch(error){errorToast(error);}
});
document.addEventListener('focusout',event=>{if(ui.editingElement===event.target)ui.editingElement=null;});
document.addEventListener('change',event=>{
  const el=event.target;try{
    if(el.dataset.designUpload){uploadDesignGraphic(el.files?.[0]);el.value='';return;}
    if(el.dataset.designProperty){if(!['text','alt'].includes(el.dataset.designProperty))commit(()=>editDesignProperty(el));return;}
    if(el.dataset.designBackground){commit(()=>store.page.background=el.value);return;}
    if(el.id==='ui-language'){store.changeLocale(el.value);render();if(modal)renderModal();return;}
    if(el.id==='activity-language'){activityStore.setLanguage(el.value);ui.daily=null;ui.dailyDraft='';ui.dailyMessage='';render();return;}
    if(el.dataset.filter){if(el.dataset.filter!=='query')readFilter(el);return;}
    if(el.dataset.property&&!el.matches('textarea,input:not([type]),input[type="text"]')){const b=currentBlock();if(b)commit(()=>b[el.dataset.property]=el.type==='checkbox'?el.checked:el.dataset.property==='pictureCount'?Number(el.value):el.type==='number'?Math.max(el.min==='0'?0:1,Math.min(10,Math.round(Number(el.value)||0))):el.value);}
    if(['letter','imageStyle','layout'].includes(el.dataset.pageProperty))commit(()=>store.page[el.dataset.pageProperty]=el.value);
    if(el.dataset.modalProperty){modal[el.dataset.modalProperty]=el.value;renderModal();}
    if(el.id==='preview-answers'){modal.answers=el.checked;renderModal();}
    if(el.dataset.practiceProperty){const s=ui.practice;s[el.dataset.practiceProperty]=el.dataset.practiceProperty==='maxNumber'?Number(el.value):el.value;if(['natureGroup','natureClue','calendarMode','clockLevel','geoContinent'].includes(el.dataset.practiceProperty))s.index=0;if(s.targetLang===s.lang)s.targetLang=Object.keys(LANGUAGES).find(l=>l!==s.lang);if(s.independent&&el.dataset.practiceProperty==='lang'){activityStore.setLanguage(s.lang);if(!alphabet(s.lang).includes(s.letter))s.letter='A';render();}updateQuestion();renderModal();}
  }catch(error){errorToast(error);}
});
document.addEventListener('submit',event=>{
  event.preventDefault();const form=event.target,data=new FormData(form);try{
    if(form.id==='daily-guess-form'){submitDaily();return;}
    if(form.id==='book-form'){
      const isNew=modal.kind==='new-book',language=String(data.get('language')),languages=[...new Set([language,...data.getAll('languages')])],title=String(data.get('title')).trim();if(!title)return;if(isNew&&store.state.books.length>=100){toast(tr('limitBooks'));return;}
      const source=isNew?store.state.books.find(book=>book.id===modal.templateId&&book.isTemplate):null,randomize=data.get('wordMode')==='random';
      if(isNew&&![TODDLER_ALPHABET_TEMPLATE,STARTER_BOOK_TEMPLATE].includes(modal.templateId)&&!source)throw new Error('invalidFile');
      commit(()=>{if(isNew){const b=source?bookFromTemplate(source,{title,randomize}):modal.templateId===TODDLER_ALPHABET_TEMPLATE?makeToddlerAlphabetBook(title,language,languages,{randomize}):makeBook(title,language,languages);if(randomize&&modal.templateId===STARTER_BOOK_TEMPLATE)randomizeBookWords(b);store.state.books.push(b);store.state.activeBookId=b.id;store.state.activePageId=b.pages[0].id;ui.view='editor';ui.selected=null;ui.catalogFilter=freshFilter(b.language);}Object.assign(store.book,{title,...(!source?{language,languages}:{}),isTemplate:data.get('isTemplate')==='on',childName:String(data.get('childName')||'').trim(),paper:data.get('paper')});});closeModal();
    }
    if(form.id==='page-language-form'){const language=String(data.get('language')),languages=[...new Set([language,...data.getAll('languages')])];commit(()=>{store.page.language=language;store.page.languages=languages;if(!alphabet(language).includes(store.page.letter))store.page.letter=initialLetter(store.page.letter,language);});closeModal();}
    if(form.id==='custom-word-form'){
      const translations=Object.fromEntries(Object.keys(LANGUAGES).map(l=>[l,String(data.get(l)||'').trim()]).filter(([,value])=>value));if(!translations[store.page.language]){toast(tr('customRequired'));return;}
      const word={id:`custom.${uid()}`,pos:String(data.get('pos')),topic:'everyday',emoji:String(data.get('emoji')||'✧').replace(/[<>&"']/g,'').slice(0,32)||'✧',translations};let target=wordDestination();
      if(!['count','numbers'].includes(target?.type)&&target?.wordIds.length>=12){toast(tr('sectionFull'));return;}if(!target&&store.page.blocks.length>=30){toast(tr('pageFull'));return;}
      commit(()=>{store.book.customWords.push(word);if(!target){target=makeBlock('words',store.page);target.wordIds=[];store.page.blocks.push(target);}if(['count','numbers'].includes(target.type))target.wordIds=[word.id];else target.wordIds.push(word.id);ui.selected=target.id;});closeModal();revealSelection();toast(tr('wordAdded'));
    }
    if(form.id==='copy-page-form'){const destination=store.state.books.find(b=>b.id===data.get('destination'));if(!destination)return;if(destination.pages.length>=100){toast(tr('limitPages'));return;}commit(()=>copyPageToBook(store.page,store.book,destination));closeModal();toast(tr('changed'));}
  }catch(error){errorToast(error);}
});
document.addEventListener('keydown',event=>{
  const editing=/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)||event.target.isContentEditable;
  if(!editing&&!modal&&ui.view==='editor'&&designKeyboard(event,{store,ui,commit}))return;
  if(event.key==='Escape'&&modal){event.preventDefault();closeModal();return;}
  if(modal&&event.key==='Tab'){const items=[...$('#modal-root').querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')].filter(el=>el.offsetParent!==null),first=items[0],last=items.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}return;}
  if(ui.view==='daily'&&!modal&&!editing&&!event.ctrlKey&&!event.metaKey&&!event.altKey){if(event.key==='Enter'&&event.target.tagName!=='BUTTON'){event.preventDefault();submitDaily();return;}if(event.key==='Backspace'){event.preventDefault();actions['daily-backspace']();return;}if(/^\p{L}$/u.test(event.key)){event.preventDefault();updateDailyDraft(ui.dailyDraft+event.key);return;}}
  if(ui.view==='editor'&&!editing&&!modal&&(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){event.preventDefault();try{store.undo(event.shiftKey);render();}catch(error){errorToast(error);}}
  if(!modal&&(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='p'){event.preventDefault();preparePrint();window.print();}
  if(!editing&&!modal&&['Enter',' '].includes(event.key)&&event.target.matches('[data-block-id]')){event.preventDefault();ui.selected=event.target.dataset.blockId;render();}
});
function clearDrag(){ui.drag=null;document.body.classList.remove('dragging-palette','dragging-block','dragging-page');document.querySelectorAll('.drop-target').forEach(el=>el.classList.remove('drop-target'));}
document.addEventListener('dragstart',event=>{const el=event.target.closest('[data-drag-type]');if(!el)return;ui.drag={type:el.dataset.dragType,id:el.dataset.id,blockType:el.dataset.type};event.dataTransfer.setData('text/plain',JSON.stringify(ui.drag));event.dataTransfer.effectAllowed=ui.drag.type==='palette'?'copy':'move';setTimeout(()=>{if(ui.drag)document.body.classList.add(`dragging-${ui.drag.type}`);},0);});
document.addEventListener('dragover',event=>{if(!ui.drag)return;const target=ui.drag.type==='page'?event.target.closest('[data-page-drop]'):event.target.closest('[data-block-drop],[data-page-canvas]');if(target){event.preventDefault();event.dataTransfer.dropEffect=ui.drag.type==='palette'?'copy':'move';document.querySelectorAll('.drop-target').forEach(el=>{if(el!==target)el.classList.remove('drop-target');});target.classList.add('drop-target');}});
document.addEventListener('drop',event=>{
  if(!ui.drag)return;event.preventDefault();const drag=ui.drag;try{
    if(drag.type==='page'){const target=event.target.closest('[data-page-drop]');if(target&&target.dataset.pageDrop!==drag.id)commit(()=>{const pages=store.book.pages,from=pages.findIndex(p=>p.id===drag.id),to=pages.findIndex(p=>p.id===target.dataset.pageDrop);if(from<0||to<0)return;const [p]=pages.splice(from,1);pages.splice(to,0,p);});}
    else{const target=event.target.closest('[data-block-drop],[data-page-canvas]');if(target){const id=target.dataset.blockDrop,list=store.page.blocks,at=id&&id!=='end'?list.findIndex(b=>b.id===id):list.length;if(drag.type==='palette')addBlock(drag.blockType,Math.max(0,at));else if(drag.id!==id)commit(()=>{const from=list.findIndex(b=>b.id===drag.id);if(from<0)return;const [b]=list.splice(from,1),to=id&&id!=='end'?list.findIndex(b=>b.id===id):list.length;list.splice(to<0?list.length:to,0,b);ui.selected=b.id;});}}
  }catch(error){errorToast(error);}finally{clearDrag();}
});
document.addEventListener('dragend',clearDrag);
document.addEventListener('error',event=>{
  const image=event.target;if(!image.matches?.('img[data-nature-photo]'))return;
  const wrapper=image.closest('.nature-photo'),fallback=wrapper?.querySelector('.nature-photo-fallback');
  if(fallback){image.hidden=true;fallback.hidden=false;wrapper.classList.add('photo-unavailable');}
},true);
window.addEventListener('beforeprint',preparePrint);window.addEventListener('afterprint',()=>{document.title='Little Pages';document.body.classList.remove('printing-activity');});
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{const width=$('.canvas-stage')?.clientWidth;if(width&&640*ui.zoom/100>width-34){ui.zoom=Math.max(30,Math.floor((width-34)/640*20)*5);render();}else sizePaper();},100);});
window.addEventListener('storage',event=>{if(event.key===STORAGE_KEY&&event.newValue!==JSON.stringify(store.state)){store.stale=true;store.error='otherTab';render();toast(tr('otherTab'));}if(event.key===ACTIVITY_STORAGE_KEY&&['home','activities','daily'].includes(ui.view))render();});
function refreshDailyDate(){if(['home','activities','daily'].includes(ui.view))render();}
window.addEventListener('focus',refreshDailyDate);document.addEventListener('visibilitychange',refreshDailyDate);
window.addEventListener('workspace-sync',()=>{if(storage?.status==='serverConflict'){store.stale=true;store.error='serverConflict';render();}else{const notice=$('#server-storage-status');if(notice){notice.innerHTML=serverNotice();notice.dataset.state=storage.status;}}});
window.addEventListener('hashchange',()=>{const next=routeView();if(next!==ui.view){if(modal)closeModal();ui.view=next;render();}});
function scheduleDailyRollover(){const now=new Date(),next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);setTimeout(()=>{refreshDailyDate();scheduleDailyRollover();},next-now+100);}
scheduleDailyRollover();
attachDesignPointers({document,store,ui,commit,render});
render();if(store.recoveryRaw!==null)openModal('recovery');else if(!store.error&&!store.persist())render();
