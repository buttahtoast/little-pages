import { LANGUAGES, PARTS, getWord, searchWords, legacyConcept, alphabet, initialLetter } from './vocabulary.js';
import { conjugations, sentences } from './grammar.js';
import { t } from './i18n.js';
import { NUMBER_MODES, randomSeed } from './numeracy.js';
import { MAX_GRAPHICS_CHARS, validateGraphics, validateDesign, makeDesignElement, remapBookGraphics, copyDesignGraphics } from './custom-pages.js';

export const STORAGE_KEY='little-pages-studio-v1';
export const BLOCK_TYPES=['hero','words','trace','find','draw','text','picture-match','translate','match','sentence','conjugate','sort','count','numbers'];
export const themes={
  lavender:{light:'#eee8fa',accent:'#9476c9',soft:'#f6f3fb',ink:'#655084'},
  sage:{light:'#e6eee4',accent:'#83a17e',soft:'#f2f6f0',ink:'#56744f'},
  peach:{light:'#f9e6dc',accent:'#d39477',soft:'#fff6ef',ink:'#aa7054'},
  sky:{light:'#e2edf4',accent:'#80a5bd',soft:'#f0f6fa',ink:'#527d98'},
  butter:{light:'#f8efcf',accent:'#c8ad61',soft:'#fdf9eb',ink:'#98823f'},
};
export const uid=()=>globalThis.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const blockKey=type=>({words:'wordCards',hero:'hero',trace:'trace',find:'find',draw:'draw',text:'text','picture-match':'pictureMatch',translate:'translate',match:'match',sentence:'sentence',conjugate:'conjugate',sort:'sort',count:'count',numbers:'numberPlay'})[type];
export function letterWords(letter,lang){
  const preferred=({en:{A:['apple','ant','airplane','avocado'],B:['bear','banana','butterfly','ball'],C:['cat','car','carrot','cloud']},de:{A:['apple','ant','car','monkey'],B:['bear','banana','ball','flower'],C:['chameleon','computer','clown','cello']},it:{A:['car','orange','duck','tree'],B:['banana','whale','bicycle','cookie'],C:['house','dog','horse','carrot']},fr:{A:['airplane','bee','tree','pineapple'],B:['banana','boat','ball','whale'],C:['cat','dog','carrot','gift']},es:{A:['tree','airplane','bee','avocado'],B:['whale','bicycle','boat','balloon'],C:['car','rabbit','house','horse']}})[lang]?.[letter];
  const ids=preferred?.map(id=>`noun.${id}`).filter(id=>initialLetter(getWord(id)?.translations[lang]||'',lang)===letter)||[];
  if(ids.length)return [...ids,...searchWords({lang,letter,pos:'noun'}).map(w=>w.id).filter(id=>!ids.includes(id))].slice(0,4);
  return searchWords({lang,letter,pos:'noun',limit:4}).map(w=>w.id);
}
export function makeBlock(type,p={letter:'A',language:'en',kind:'letter'}){
  if(!BLOCK_TYPES.includes(type))throw new Error('invalidFile');
  const b={id:uid(),type,title:''};
  if(type==='words')Object.assign(b,{wordIds:p.kind==='letter'?letterWords(p.letter,p.language):['noun.cat','verb.run','adjective.red','noun.apple'],columns:2,showLabels:true,showTranslations:false});
  if(type==='translate')Object.assign(b,{wordIds:['noun.car'],columns:2});
  if(type==='match')Object.assign(b,{wordIds:['noun.cat','noun.dog','noun.apple','noun.car'],showAnswers:false});
  if(type==='picture-match'){const wordIds=p.kind==='letter'?letterWords(p.letter,p.language).slice(0,3):['noun.cat','noun.dog','noun.apple'];Object.assign(b,{wordIds,pictureCount:Math.max(1,Math.min(2,wordIds.length)),arrangement:'lines',layoutSeed:randomSeed(),showAnswers:false,showTranslations:false});}
  if(type==='sort')Object.assign(b,{wordIds:['noun.cat','verb.run','adjective.red','noun.apple','verb.eat','adjective.big'],showAnswers:false});
  if(type==='trace')b.case='both';
  if(type==='text')b.text='';
  if(type==='sentence')Object.assign(b,{sentenceId:'apple',mode:'picture',showAnswers:false});
  if(type==='conjugate')Object.assign(b,{verbId:'verb.eat',showAnswers:false});
  if(type==='count')Object.assign(b,{wordIds:['noun.apple'],count:3,layoutSeed:randomSeed(),showAnswers:false});
  if(type==='numbers')Object.assign(b,{wordIds:['noun.apple'],number:3,mode:'trace',layoutSeed:randomSeed(),showAnswers:false});
  return b;
}
export function makePage(letter='A',options={}){
  const {language='en',languages=Object.keys(LANGUAGES),blank=false,kind='letter',template='',designTemplate='blank'}=options;
  const p={id:uid(),letter,kind:template==='numbers'?'activity':kind,title:'',language,languages:[...new Set([language,...languages])],theme:'lavender',imageStyle:'color',template,blocks:[]};
  if(kind==='custom'){
    Object.assign(p,{background:designTemplate==='cover'?'#eee8fa':'#ffffff',designTemplate,elements:[]});
    if(designTemplate==='cover')p.elements=[{...makeDesignElement('shape',{shape:'ellipse'}),x:12,y:12,width:76,height:52,fill:'#f9e6dc'}, {...makeDesignElement('text',{text:t(language,'coverTitle')}),x:10,y:24,width:80,height:22,fontSize:54}, {...makeDesignElement('text',{text:t(language,'coverSubtitle')}),x:16,y:65,width:68,height:12,fontSize:24,bold:false}];
    return p;
  }
  p.blocks=blank?[]:(template==='numbers'?['numbers']:kind==='letter'?['hero','words','trace']:['translate','sentence']).map(type=>makeBlock(type,p));
  return p;
}
export function makeBook(title,language='en',languages=Object.keys(LANGUAGES)){
  const pages=['A','B','C'].map(letter=>makePage(letter,{language,languages}));pages[1].theme='sage';pages[2].theme='peach';
  return {id:uid(),title:title||t(language,'bookDefault'),childName:'',paper:'a4',language,languages:[...new Set([language,...languages])],customWords:[],pages,updatedAt:Date.now()};
}
export function makeState(){const b=makeBook('My first ABC');return {schemaVersion:2,uiLocale:'en',books:[b],activeBookId:b.id,activePageId:b.pages[0].id};}
export function activeBook(state){return state.books.find(b=>b.id===state.activeBookId)||state.books[0];}
export function activePage(state){const b=activeBook(state);return b.pages.find(p=>p.id===state.activePageId)||b.pages[0];}
export function pageTitle(p){return p.title||t(p.language,p.kind==='custom'?(p.designTemplate==='cover'?'coverPage':'customPage'):p.template==='numbers'?'numberPage':p.kind==='letter'?'letterPage':'activityPage',{letter:p.letter});}
export function sectionTitle(b,p){const key={hero:'heroHeading',words:'wordsHeading',trace:'traceHeading',find:'findHeading',draw:'drawHeading',text:'noteHeading','picture-match':'pictureMatch',translate:'translateHeading',match:'matchHeading',sentence:'sentenceHeading',conjugate:'conjugateHeading',sort:'sortHeading',count:'countHeading',numbers:'numberPlay'}[b.type];return b.title||t(p.language,key,{letter:p.letter});}
export function clonePage(p){const copy=structuredClone(p);copy.id=uid();copy.blocks.forEach(b=>b.id=uid());copy.elements?.forEach(e=>e.id=uid());return copy;}
export function cloneBook(b,locale='en'){const copy=structuredClone(b);copy.id=uid();copy.title=`${b.title.slice(0,105)} (${t(locale,'copy')})`;copy.pages=b.pages.map(clonePage);remapBookGraphics(copy,uid);return copy;}

const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(id);
function requireValue(condition){if(!condition)throw new Error('invalidFile');}
function validText(value,max){return typeof value==='string'&&value.length<=max;}
function validateLanguages(languages,primary){requireValue(Array.isArray(languages)&&languages.length>=1&&languages.length<=5&&languages.every(l=>Object.hasOwn(LANGUAGES,l))&&new Set(languages).size===languages.length&&languages.includes(primary));}
export function validateBooks(books,{catalogIds=null}={}){
  requireValue(Array.isArray(books)&&books.length>=1&&books.length<=100);
  const ids=new Set();const unique=id=>{requireValue(validId(id)&&!ids.has(id));ids.add(id);};
  let graphicChars=0;
  for(const b of books){
    unique(b.id);requireValue(validText(b.title,120)&&b.title.trim()&&validText(b.childName,60)&&['a4','letter'].includes(b.paper));validateLanguages(b.languages,b.language);
    requireValue(b.isTemplate===undefined||typeof b.isTemplate==='boolean');
    graphicChars+=validateGraphics(b,unique);requireValue(graphicChars<=MAX_GRAPHICS_CHARS);
    requireValue(Array.isArray(b.customWords)&&b.customWords.length<=1000);
    const customIds=new Set();
    for(const w of b.customWords){
      requireValue(validId(w.id)&&w.id.startsWith('custom.')&&!customIds.has(w.id)&&PARTS.includes(w.pos)&&validText(w.emoji,32)&&!/[<>&"']/.test(w.emoji)&&w.translations&&typeof w.translations==='object');
      customIds.add(w.id);requireValue(Object.keys(w.translations).every(l=>Object.hasOwn(LANGUAGES,l))&&Object.values(w.translations).every(value=>validText(value,80))&&Object.values(w.translations).some(value=>value.trim()));
    }
    requireValue(Array.isArray(b.pages)&&b.pages.length>=1&&b.pages.length<=100);
    for(const p of b.pages){
      unique(p.id);requireValue(['letter','activity','custom'].includes(p.kind)&&validText(p.title,120)&&Object.hasOwn(themes,p.theme)&&alphabet(p.language).includes(p.letter));validateLanguages(p.languages,p.language);
      requireValue((p.imageStyle===undefined||['color','outline'].includes(p.imageStyle))&&(p.template===undefined||['','numbers'].includes(p.template)));
      requireValue(p.layout===undefined||['standard','workbook'].includes(p.layout));
      requireValue(Array.isArray(p.blocks)&&p.blocks.length<=30);
      if(p.kind==='custom'){validateDesign(p,b,unique);continue;}
      requireValue(p.elements===undefined&&p.background===undefined&&p.designTemplate===undefined);
      for(const s of p.blocks){
        unique(s.id);requireValue(BLOCK_TYPES.includes(s.type)&&validText(s.title,200));
        if(['words','translate','match','picture-match','sort','count','numbers'].includes(s.type)){
          requireValue(Array.isArray(s.wordIds)&&s.wordIds.length<=12&&new Set(s.wordIds).size===s.wordIds.length&&s.wordIds.every(id=>typeof id==='string'&&(catalogIds?catalogIds.has(id)||b.customWords.some(word=>word.id===id):getWord(id,b.customWords))));
        }
        if(s.type==='words')requireValue([2,3].includes(s.columns)&&typeof s.showLabels==='boolean'&&typeof s.showTranslations==='boolean');
        if(s.type==='trace')requireValue(['both','upper','lower'].includes(s.case));
        if(s.type==='picture-match')requireValue(Number.isInteger(s.pictureCount)&&s.pictureCount>=1&&s.pictureCount<=4&&['lines','cards'].includes(s.arrangement)&&typeof s.showTranslations==='boolean'&&typeof s.showAnswers==='boolean');
        if(s.type==='text')requireValue(validText(s.text,1000));
        if(s.type==='sentence')requireValue(sentences.some(scene=>scene.id===s.sentenceId)&&['picture','order'].includes(s.mode));
        if(s.type==='conjugate')requireValue(Object.hasOwn(conjugations,s.verbId));
        if(s.type==='count')requireValue(Number.isInteger(s.count)&&s.count>=1&&s.count<=10&&s.wordIds.length===1);
        if(s.type==='numbers')requireValue(Number.isInteger(s.number)&&s.number>=0&&s.number<=10&&NUMBER_MODES.includes(s.mode)&&s.wordIds.length===1);
        if(s.layoutSeed!==undefined)requireValue(Number.isInteger(s.layoutSeed)&&s.layoutSeed>=0&&s.layoutSeed<=4294967295);
        if(['sentence','conjugate','match','sort','count','numbers'].includes(s.type))requireValue(typeof s.showAnswers==='boolean');
      }
    }
  }
  return books;
}
function migrateV1Books(input){
  requireValue(Array.isArray(input)&&input.length>=1&&input.length<=100);
  return input.map(raw=>{
    requireValue(raw&&Array.isArray(raw.pages));
    const b={...raw,childName:raw.childName||'',language:'en',languages:Object.keys(LANGUAGES),customWords:[]};
    b.pages=raw.pages.map(old=>{
      const p={...old,kind:'letter',language:'en',languages:[...b.languages],title:old.title===`Letter ${old.letter}`?'':old.title};
      requireValue(Array.isArray(old.blocks));
      p.blocks=old.blocks.map(s=>{
        requireValue(s&&['hero','words','trace','find','draw','text'].includes(s.type));
        const defaultTitle=s.type==='hero'&&/^[A-Z] is for .*!$/.test(s.title)||s.title==='Little words, big discoveries'||s.title===`Let’s write ${old.letter}`||s.title===`Can you find every ${old.letter}?`||s.title===`Draw something that starts with ${old.letter}`||s.title==='A little moment together';
        const block={...s,title:defaultTitle?'':s.title};
        if(s.type==='words'){
          requireValue(Array.isArray(s.words));
          block.wordIds=[...new Set(s.words.map(word=>{
            requireValue(validText(word,40));let id=legacyConcept(word);if(id)return id;
            const existing=b.customWords.find(w=>w.translations.en===word);if(existing)return existing.id;
            const custom={id:`custom.${uid()}`,pos:'noun',topic:'everyday',emoji:'✧',translations:{en:word}};b.customWords.push(custom);return custom.id;
          }))];block.showTranslations=false;delete block.words;
        }
        if(s.type==='text'&&s.text==='Say each word out loud. What else can you find around you that starts with this letter?')block.text='';
        return block;
      });return p;
    });return b;
  });
}
export function normalizeState(raw,options={}){
  requireValue(raw&&typeof raw==='object');
  const state=structuredClone(raw);
  if(state.schemaVersion===undefined){state.books=migrateV1Books(state.books);state.schemaVersion=2;state.uiLocale='en';}
  requireValue(state.schemaVersion===2&&Object.hasOwn(LANGUAGES,state.uiLocale));validateBooks(state.books,options);
  state.activeBookId=activeBook(state).id;state.activePageId=activePage(state).id;return state;
}
export function importBackup(payload){
  requireValue(payload?.format==='little-pages'&&[1,2].includes(payload.version));
  const books=payload.version===1?migrateV1Books(payload.books):structuredClone(payload.books);return validateBooks(books);
}
export function exportBackup(book){return {format:'little-pages',version:2,exportedAt:new Date().toISOString(),books:[structuredClone(book)]};}
export function copyPageToBook(sourcePage,sourceBook,destination){
  requireValue(destination.pages.length<100);
  const p=clonePage(sourcePage),map=new Map();
  copyDesignGraphics(p,sourceBook,destination,uid);
  for(const s of p.blocks)for(const id of s.wordIds||[]){
    if(!id.startsWith('custom.')||map.has(id))continue;
    const original=sourceBook.customWords.find(w=>w.id===id);if(!original)throw new Error('invalidFile');
    const copy={...structuredClone(original),id:`custom.${uid()}`};map.set(id,copy.id);destination.customWords.push(copy);
  }
  p.blocks.forEach(s=>{if(s.wordIds)s.wordIds=s.wordIds.map(id=>map.get(id)||id);});destination.pages.push(p);return p;
}

export class StudioStore {
  constructor(storage){
    this.storage=storage;this.undoStack=[];this.redoStack=[];this.recoveryRaw=null;this.error=null;this.stale=false;
    let raw=null;
    try{raw=storage?.getItem(STORAGE_KEY);this.state=raw?normalizeState(JSON.parse(raw)):makeState();}
    catch{this.state=makeState();this.recoveryRaw=raw;this.error=raw?'storageRecovery':'storageError';}
    this.savedRaw=raw??null;
  }
  get book(){return activeBook(this.state);}
  get page(){return activePage(this.state);}
  persist(){
    if(this.recoveryRaw!==null){this.error='storageRecovery';return false;}
    if(this.stale){this.error='otherTab';return false;}
    try{
      if((this.storage.getItem(STORAGE_KEY)??null)!==this.savedRaw){this.stale=true;this.error='otherTab';return false;}
      const raw=JSON.stringify(this.state);this.storage.setItem(STORAGE_KEY,raw);this.savedRaw=raw;this.error=null;return true;
    }catch{this.error='storageError';return false;}
  }
  commit(fn,{recordHistory=true}={}){
    if(this.stale)throw new Error('otherTab');
    const before=structuredClone(this.state);
    try{fn(this.state);this.book.updatedAt=Date.now();validateBooks(this.state.books);}
    catch(error){this.state=before;throw error;}
    if(recordHistory){this.undoStack.push(before);if(this.undoStack.length>40)this.undoStack.shift();}this.redoStack=[];this.persist();
  }
  undo(redo=false){
    if(this.stale)throw new Error('otherTab');
    const from=redo?this.redoStack:this.undoStack,to=redo?this.undoStack:this.redoStack;if(!from.length)return false;
    const locale=this.state.uiLocale;to.push(structuredClone(this.state));this.state=from.pop();this.state.uiLocale=locale;this.persist();return true;
  }
  choosePage(id){if(this.book.pages.some(p=>p.id===id)){this.state.activePageId=id;this.persist();}}
  changeLocale(locale){if(Object.hasOwn(LANGUAGES,locale)){this.state.uiLocale=locale;this.persist();}}
}
