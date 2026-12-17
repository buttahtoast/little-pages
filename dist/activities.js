import { vocabulary, getWord, label, searchWords, initialLetter, PARTS, LANGUAGES } from './vocabulary.js';
import { conjugations, conjugate, sentences, getSentence, sentenceTokens, shuffled } from './grammar.js';
import { numberChoices, numberSequence } from './numeracy.js';
import { natureQuestion } from './nature.js';
import { TIME_ACTIVITIES, timeQuestion } from './time-learning.js';
import { GEO_ACTIVITIES, geographyQuestion } from './geography.js';

export const ACTIVITY_TYPES=['cantons','countries','weekdays','months','clock','leaves','tracks','count','more','sequence','translation','sentence','verb','sort','letter'];
export const activityKey=type=>({cantons:'cantonsGame',countries:'countriesGame',weekdays:'weekdaysGame',months:'monthsGame',clock:'clockGame',leaves:'leavesGame',tracks:'tracksGame',count:'countGame',more:'moreGame',sequence:'sequenceGame',translation:'translationGame',sentence:'sentenceGame',verb:'verbGame',sort:'sortGame',letter:'letterGame'})[type];
export function freePracticePage(lang,letter='A'){return {language:lang,languages:[lang,...Object.keys(LANGUAGES).filter(l=>l!==lang)],letter,blocks:[],imageStyle:'color'};}
export function questionFor(type,{page,book,lang=page.language,targetLang=page.languages.find(l=>l!==lang),scope='all',index=0,seed=1,sceneId='',verbId='',maxNumber=10,wordId='noun.apple',natureGroup='all',natureClue='all',calendarMode='after',clockLevel='hours',geoContinent='all'}={}){
  if(GEO_ACTIVITIES.includes(type))return geographyQuestion(type,{lang,index,seed,geoContinent});
  if(TIME_ACTIVITIES.includes(type))return timeQuestion(type,{lang,index,seed,calendarMode,clockLevel});
  if(['leaves','tracks'].includes(type))return natureQuestion(type,{lang,index,seed,natureGroup,natureClue});
  const pageIds=[...new Set(page.blocks.flatMap(b=>b.wordIds||[]))];
  const pool=scope==='page'?pageIds.map(id=>getWord(id,book.customWords)).filter(Boolean):vocabulary;
  if(['count','more','sequence'].includes(type)){
    const limit=maxNumber===10?10:5,number=((seed+index*3)%limit)+1,word=getWord(wordId,book.customWords)||getWord('noun.apple');
    const common={type,lang,word,seed:seed+index*71};
    if(type==='count')return {...common,count:number,answer:String(number),options:numberChoices(number,limit,seed+index)};
    if(type==='sequence')return {...common,sequence:numberSequence(number,limit),answer:String(number),options:numberChoices(number,limit,seed+index)};
    const other=((number-1+1+seed%(limit-1))%limit)+1;
    return {...common,counts:[number,other],answer:number>other?'left':'right',options:['left','right']};
  }
  if(type==='sentence'){
    const scene=sceneId?getSentence(sceneId):sentences[index%sentences.length];
    const solution=sentenceTokens(scene,lang);
    return {type,scene,lang,solution,tiles:shuffled(solution.map((text,id)=>({text,id})),seed+index),answer:solution.join(' ')};
  }
  if(type==='verb'){
    const ids=Object.keys(conjugations),id=verbId||ids[index%ids.length],forms=conjugate(id,lang),person=index%6;
    const row=forms[person],options=shuffled([...new Set(forms.map(r=>r.form))],seed+index);
    return {type,lang,word:getWord(id),pronoun:row.pronoun,answer:row.form,options,phrase:row.phrase};
  }
  if(type==='sort'){
    const eligible=pool.filter(w=>['noun','verb','adjective'].includes(w.pos)&&label(w,lang));
    if(!eligible.length)throw new Error('tooFewWords');
    const ordered=shuffled(eligible,seed),word=ordered[index%ordered.length];
    return {type,lang,word,answer:word.pos,options:shuffled(['noun','verb','adjective'],seed+index)};
  }
  if(type==='letter'){
    const eligible=searchWords({lang,letter:page.letter,customWords:book.customWords});
    if(!eligible.length)throw new Error('noLetterWords');
    const word=eligible[index%eligible.length],others=shuffled(vocabulary.filter(w=>label(w,lang)&&initialLetter(label(w,lang),lang)!==page.letter),seed+index).slice(0,3);
    return {type,lang,letter:page.letter,word,answer:word.id,options:shuffled([word,...others],seed+index+9)};
  }
  if(type==='translation'){
    if(!targetLang||targetLang===lang)throw new Error('matchNeedLanguages');
    const eligible=pool.filter(w=>label(w,lang)&&label(w,targetLang));
    if(eligible.length<2)throw new Error('tooFewWords');
    const ordered=shuffled(eligible,seed),word=ordered[index%ordered.length],used=new Set([label(word,targetLang)]);
    const distractors=shuffled(eligible.filter(w=>w.id!==word.id),seed+index).filter(w=>{const value=label(w,targetLang);if(used.has(value))return false;used.add(value);return true;}).slice(0,3);
    if(!distractors.length)throw new Error('tooFewWords');
    return {type,lang,targetLang,word,answer:word.id,options:shuffled([word,...distractors],seed+index+5)};
  }
  throw new Error('invalidFile');
}
export function isCorrect(question,answer){
  if(question.type==='sentence')return answer.map(token=>token.text).join(' ')===question.answer;
  return answer===question.answer;
}
export function practiceDefaults(page){return {type:null,index:0,score:0,seed:Math.floor(Math.random()*10000),lang:page.language,targetLang:page.languages.find(l=>l!==page.language)||'',scope:'all',verbId:'verb.eat',sceneId:'',maxNumber:10,wordId:'noun.apple',natureGroup:'all',natureClue:'all',calendarMode:'after',clockLevel:'hours',geoContinent:'all',globeLon:0,globeLat:0,globeZoom:1,selected:[],feedback:null,solved:false};}
