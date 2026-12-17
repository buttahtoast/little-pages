import {getWord,label,wordArt} from './vocabulary.js';
import {shuffled} from './grammar.js';
import {hashSeed} from './numeracy.js';
import {t} from './i18n.js';

export function pictureMatching(block,page,book){
 const unique=words=>{const seen=new Set();return words.filter(word=>{const text=label(word,page.language).normalize('NFC');if(!text||seen.has(text))return false;seen.add(text);return true;});};
 const all=(block.wordIds||[]).map(id=>getWord(id,book.customWords)),words=unique(all);
 const pictures=unique(all.slice(0,block.pictureCount??Math.min(3,all.length)));
 return {pictures,choices:shuffled(words,block.layoutSeed??hashSeed(block.id))};
}
export function pictureMatchingMarkup(block,page,book,{answers=false}={}){
 const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const tr=(key,params)=>t(page.language,key,params),{pictures,choices}=pictureMatching(block,page,book),show=answers||block.showAnswers;
 if(!pictures.length)return `<div class="picture-match-section"><p>${tr('pictureMatchEmpty')}</p></div>`;
 const letters='ABCDEFGHIJKL';
 return `<div class="picture-match-section match-${block.arrangement==='cards'?'cards':'lines'}"><h2>${esc(block.title||tr('pictureMatch'))}</h2><p class="activity-instruction">${tr('pictureMatchHint')}</p><div class="picture-match-layout"><div class="picture-match-pictures">${pictures.map((word,index)=>`<div class="picture-match-picture"><b>${index+1}</b><div role="img" aria-label="${esc(label(word,page.language))}">${wordArt(word,{style:page.imageStyle})}</div><span class="match-endpoint" aria-hidden="true">○</span>${show?`<small class="picture-match-solution">${letters[choices.findIndex(choice=>choice.id===word.id)]}</small>`:''}</div>`).join('')}</div><div class="picture-match-choices">${choices.map((word,index)=>`<div class="picture-match-choice"><span class="match-endpoint" aria-hidden="true">○</span><div><b lang="${page.language}">${esc(label(word,page.language))}</b>${block.showTranslations?`<small>${page.languages.filter(lang=>lang!==page.language).map(lang=>`<span lang="${lang}">${lang.toUpperCase()} ${esc(label(word,lang))}</span>`).join('')}</small>`:''}</div><i>${letters[index]}</i></div>`).join('')}</div></div>${show?`<p class="answer-line">${tr('answerKey')}: ${pictures.map((word,index)=>`${index+1} → ${letters[choices.findIndex(choice=>choice.id===word.id)]}`).join(' · ')}</p>`:''}</div>`;
}
