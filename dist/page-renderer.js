import { getWord, label, wordArt, initialLetter, LANGUAGES } from './vocabulary.js';
import { conjugate, getSentence, sentenceTokens, shuffled } from './grammar.js';
import { t } from './i18n.js';
import { blockKey, sectionTitle } from './model.js';
import { esc, icon, iconButton, themeStyle } from './ui-utils.js';
import { countingCells, hashSeed, numberIds, numberChoices, numberSequence, comparisonNumbers, numberModeKey } from './numeracy.js';
import { designHeight } from './custom-pages.js';
import { pictureMatchingMarkup } from './picture-matching.js';

export function translatedWord(word,lang){return label(word,lang)||'—';}
function languageLabel(lang){return `<span class="language-code">${lang.toUpperCase()}</span>`;}
export function wordCard(word,p,{translations=false,showLabel=true,index=0}={}){
  const text=translatedWord(word,p.language),first=initialLetter(text,p.language)===p.letter&&p.kind==='letter';
  const art=wordArt(word,{style:p.imageStyle});
  return `<div class="word-card card-tone-${index%4}"><div class="word-art" ${showLabel?'':`role="img" aria-label="${esc(text)}"`}>${art}</div>${showLabel?`<div class="word-label" lang="${p.language}">${first?`<span>${esc(text.charAt(0))}</span>${esc(text.slice(1))}`:esc(text)}</div>`:''}${art.includes('data-outline-fallback')?`<p class="outline-notice">${t(p.language,'outlineUnavailable')}</p>`:''}${translations?`<div class="card-translations">${p.languages.filter(l=>l!==p.language).map(l=>`<div lang="${l}">${languageLabel(l)}<span>${esc(translatedWord(word,l))}</span></div>`).join('')}</div>`:''}</div>`;
}
function pictures(scene,p,customWords){return `<div class="sentence-pictures">${scene.concepts.map(id=>{const w=getWord(id,customWords);return `<div>${wordArt(w,{style:p.imageStyle})}<span>${esc(translatedWord(w,p.language))}</span></div>`;}).join('<span class="picture-plus">+</span>')}</div>`;}
export function countingGridMarkup(word,count,seed,{style='color',lang='en',markedCount=0,compact=false}={}){
  const art=wordArt(word,{style});
  return `<div class="count-grid ${compact?'compact-count-grid':''}" role="group" aria-label="${t(lang,'countGame')}">${countingCells(count,seed).map((item,cell)=>`<span class="count-grid-cell ${item!==null?'occupied':''} ${item!==null&&item<markedCount?'marked-count':''}" data-cell="${cell}" ${item===null?'aria-hidden="true"':`role="img" aria-label="${esc(translatedWord(word,lang))}"`}>${item!==null?art:''}</span>`).join('')}</div>${art.includes('data-outline-fallback')?`<p class="outline-notice">${t(lang,'outlineUnavailable')}</p>`:''}`;
}
export function blockBody(b,p,book,{answers=false}={}){
  const lang=p.language,tr=(key,params)=>t(lang,key,params),l=esc(p.letter),low=esc(p.letter.toLocaleLowerCase(lang)),heading=esc(sectionTitle(b,p));
  const words=(b.wordIds||[]).map(id=>getWord(id,book.customWords)).filter(Boolean),show=b.showAnswers||answers;
  const activityHeading=name=>`<div class="activity-heading">${icon(name)}<h2>${heading}</h2></div>`;
  switch(b.type){
    case 'picture-match':return pictureMatchingMarkup(b,p,book,{answers});
    case 'hero':return `<div class="letter-hero"><span class="hero-spark spark-one">✳</span><span class="hero-star star-one">✧</span><span class="hero-star star-two">✦</span><span class="hero-loop"></span><span class="hero-eyebrow">${tr('heroEyebrow')}</span><div class="hero-letter">${l}<span>${low}</span></div><h1>${heading}</h1><span class="hero-bottom-spark">✧</span></div>`;
    case 'words':return `<div class="word-section"><div class="section-eyebrow"><span></span>${heading}<span></span></div><div class="word-grid columns-${b.columns}">${words.map((w,i)=>wordCard(w,p,{translations:b.showTranslations,showLabel:b.showLabels,index:i})).join('')||`<p class="empty-word-grid">${tr('noLetterWords',{letter:p.letter})}</p>`}</div></div>`;
    case 'trace':{const amount=p.layout==='workbook'?4:6,letters=Array.from({length:amount},(_,i)=>b.case==='upper'?l:b.case==='lower'?low:i%2?low:l);return `<div class="trace-section"><div class="activity-heading">${icon('pencil')}<h2>${heading}</h2><span>${tr(p.layout==='workbook'?'workbookTraceHint':'traceHint')}</span></div><div class="tracing-line">${letters.map(c=>`<span>${c}</span>`).join('')}</div>${p.layout==='workbook'?`<div class="trace-free-line" role="img" aria-label="${tr('traceFreeSpace')}"></div>`:''}</div>`;}
    case 'find':return `<div class="find-section">${activityHeading('search')}<p>${tr('findHint',{letter:p.letter})}</p><div class="find-letters">${[p.letter,'B','C',p.letter,'D',p.letter,'M','S',p.letter].map(c=>`<span>${esc(c)}</span>`).join('')}</div></div>`;
    case 'draw':return `<div class="draw-section">${p.layout==='workbook'?`<div class="activity-heading">${icon('pencil')}<h2>${tr('letterDrawing')}</h2></div>`:activityHeading('pencil')}<div class="drawing-area"><span>${tr('drawHint')} ✧</span></div></div>`;
    case 'text':return `<div class="note-section"><span>✳</span><div><h2>${heading}</h2><p>${esc(b.text||tr('noteDefault'))}</p></div></div>`;
    case 'translate':return `<div class="multilingual-section">${activityHeading('book')}<p class="activity-instruction">${tr('translateHint')}</p><div class="translation-cards">${words.map(w=>`<div class="translation-card"><div class="translation-art">${wordArt(w,{style:p.imageStyle})}</div><div class="translation-labels">${p.languages.map(l=>`<div lang="${l}">${languageLabel(l)}<span>${esc(translatedWord(w,l))}</span></div>`).join('')}</div></div>`).join('')||`<p class="empty-word-grid">${tr('addWord')}</p>`}</div></div>`;
    case 'match':{
      const langs=[lang,...p.languages.filter(l=>l!==lang)],target=langs[1];
      if(!target)return `<div class="find-section">${activityHeading('book')}<p>${tr('matchNeedLanguages')}</p></div>`;
      const valid=words.filter(w=>label(w,lang)&&label(w,target)),mixed=shuffled(valid,7);
      return `<div class="match-section">${activityHeading('book')}<p class="activity-instruction">${tr('matchHint')}</p><div class="match-language-head"><span>${LANGUAGES[lang].name}</span><span>${LANGUAGES[target].name}</span></div><div class="matching-columns"><div>${valid.map((w,i)=>`<div class="matching-word"><b>${i+1}</b><span lang="${lang}">${esc(label(w,lang))}</span><i>○</i></div>`).join('')}</div><div>${mixed.map((w,i)=>`<div class="matching-word"><i>○</i><span lang="${target}">${esc(label(w,target))}</span><b>${String.fromCharCode(65+i)}</b></div>`).join('')}</div></div>${show?`<p class="answer-line">${tr('answerKey')}: ${valid.map((w,i)=>`${i+1} → ${String.fromCharCode(65+mixed.findIndex(item=>item.id===w.id))}`).join(' · ')}</p>`:''}</div>`;
    }
    case 'sentence':{
      const scene=getSentence(b.sentenceId),tokens=sentenceTokens(scene,lang),order=shuffled(tokens,5);
      return `<div class="sentence-section">${activityHeading('type')}${pictures(scene,p,book.customWords)}${b.mode==='picture'||show?`<div class="sentence-reading" lang="${lang}">${esc(scene.translations[lang])}</div>`:`<p class="activity-instruction">${tr('orderMode')}</p><div class="sentence-tiles">${order.map(token=>`<span>${esc(token)}</span>`).join('')}</div><div class="write-sentence-line"></div>`}${b.showTranslations?`<div class="sentence-translations">${p.languages.filter(l=>l!==lang).map(l=>`<p lang="${l}">${languageLabel(l)}${esc(scene.translations[l])}</p>`).join('')}</div>`:''}</div>`;
    }
    case 'conjugate':{
      const forms=conjugate(b.verbId,lang),verb=getWord(b.verbId);
      return `<div class="conjugation-section">${activityHeading('pencil')}<p class="activity-instruction">${tr('conjugateHint')}</p><div class="verb-title">${wordArt(verb,{style:p.imageStyle})}<span>${esc(label(verb,lang))}</span><small>${tr('present')}</small></div><table class="conjugation-table"><tbody>${forms.map(({pronoun,form})=>`<tr><th scope="row">${esc(pronoun)}</th><td>${show?esc(form):'<span class="answer-blank">&nbsp;</span>'}</td></tr>`).join('')}</tbody></table></div>`;
    }
    case 'sort':{
      const types=[...new Set(words.map(w=>w.pos))];
      return `<div class="sort-section">${activityHeading('grid')}<p class="activity-instruction">${tr('sortHint')}</p><div class="sort-word-bank">${shuffled(words,2).map(w=>`<span>${esc(translatedWord(w,lang))}</span>`).join('')}</div><div class="sort-buckets" style="--buckets:${Math.min(types.length,3)}">${types.map(type=>`<div><h3>${tr(type)}</h3>${show?words.filter(w=>w.pos===type).map(w=>`<p>${esc(translatedWord(w,lang))}</p>`).join(''):'<span class="bucket-line"></span><span class="bucket-line"></span>'}</div>`).join('')}</div></div>`;
    }
    case 'count':{
      return `<div class="count-section">${activityHeading('grid')}<p class="activity-instruction">${tr('countHint')}</p>${countingGridMarkup(words[0],b.count,b.layoutSeed??hashSeed(b.id),{style:p.imageStyle,lang})}<div class="count-answer">${show?`${b.count} · ${esc(label(getWord(`numeral.${numberIds[b.count]}`),lang))}`:'______'}</div></div>`;
    }
    case 'numbers':{
      const n=b.number,seed=b.layoutSeed??hashSeed(b.id),word=words[0],mode=b.mode;
      const hint={trace:'numberTraceHint',choose:'numberChooseHint',color:'numberColorHint',sequence:'numberSequenceHint',more:'numberMoreHint'}[mode];
      let body='';
      if(mode==='trace')body=`<div class="number-spotlight"><b>${n}</b><span>${esc(label(getWord(`numeral.${numberIds[n]}`),lang))}</span></div><div class="number-tracing-line">${Array.from({length:4},()=>`<svg viewBox="0 0 110 115" class="number-trace-shape" aria-hidden="true"><text x="55" y="91" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="94" fill="none" stroke="#8b8192" stroke-width="1.1" stroke-dasharray="1.4 2.3">${n}</text></svg>`).join('')}</div>${countingGridMarkup(word,n,seed,{style:p.imageStyle,lang})}`;
      if(mode==='choose')body=`${countingGridMarkup(word,n,seed,{style:p.imageStyle,lang})}<div class="number-options">${numberChoices(n,10,seed).map(choice=>`<span class="${show&&Number(choice)===n?'correct-number':''}">${choice}</span>`).join('')}</div>`;
      if(mode==='color')body=`<div class="number-color-target">${n}</div>${countingGridMarkup(word,Math.min(12,Math.max(6,n+2)),seed,{style:'outline',lang,markedCount:show?n:0})}${show?`<p class="answer-line">${tr('possibleAnswer')}</p>`:''}`;
      if(mode==='sequence')body=`<div class="number-sequence">${numberSequence(n).map(value=>`<span class="${value===null?'missing-number':''}">${value??(show?n:'?')}</span>`).join('')}</div><div class="number-answer-line">${show?n:'______'}</div>`;
      if(mode==='more'){const counts=comparisonNumbers(n);const highest=Math.max(...counts);body=`<div class="number-comparison">${counts.map((count,i)=>`<div class="number-group ${show&&count===highest?'correct-group':''}"><span class="group-marker">${show&&count===highest?'✓':'○'}</span>${countingGridMarkup(word,count,seed+i*71,{style:p.imageStyle,lang,compact:true})}</div>`).join('')}</div>`;}
      return `<div class="number-section number-mode-${mode}">${activityHeading('grid')}<p class="number-mode-label">${tr(numberModeKey(mode))}</p><p class="activity-instruction">${tr(hint,{n})}</p>${body}</div>`;
    }
  }
}
export function pageMarkup(p,book,{interactive=false,index=0,selected=null,selectedDesign=null,locale='en',answers=false}={}){
  if(p.kind==='custom')return designPageMarkup(p,book,{interactive,selectedDesign,locale});
  const tr=(key,params)=>t(locale,key,params);
  return `<article class="learning-page${p.imageStyle==='outline'?' outline-mode':''}${p.layout==='workbook'?' workbook-page':''}" lang="${p.language}" data-paper="${book.paper==='letter'?'letter':'a4'}" style="${themeStyle(p)};--sheet-height:${designHeight(book.paper)}px" ${interactive?'data-page-canvas="true"':''}><div class="paper-inner">${p.blocks.length?p.blocks.map((b,i)=>`<section class="learning-block block-${b.type} ${interactive&&selected===b.id?'selected':''}" ${interactive?`data-block-id="${b.id}" data-block-drop="${b.id}" tabindex="0" role="group" aria-label="${esc(tr(blockKey(b.type)))}"`:''}>${interactive?`<div class="block-label">${icon('drag')}${tr(blockKey(b.type))}</div><div class="block-tools"><button draggable="true" data-drag-type="block" data-id="${b.id}" title="${tr('dragSection')}" aria-label="${tr('dragSection')}">${icon('drag')}</button>${iconButton('move-block-up','arrowup',tr('moveUp'),`data-id="${b.id}" ${i===0?'disabled':''}`)}${iconButton('move-block-down','arrowdown',tr('moveDown'),`data-id="${b.id}" ${i===p.blocks.length-1?'disabled':''}`)}${iconButton('duplicate-block','duplicate',tr('duplicate'),`data-id="${b.id}"`)}${iconButton('delete-block','trash',tr('remove'),`data-id="${b.id}"`)}</div>`:''}${blockBody(b,p,book,{answers})}</section>`).join(''):`<div class="empty-page">${icon('sparkle')}<h2>${tr('emptyPage')}</h2><p>${tr('emptyPageHint')}</p>${interactive?`<button class="button button-primary" data-action="add-block" data-type="words">${tr('wordCards')}</button>`:''}</div>`}${interactive?`<div class="canvas-drop-end" data-block-drop="end">${icon('plus')}<span>${tr('dropHere')}</span></div>`:''}</div><footer class="paper-footer"><span>${t(p.language,'footer')}</span><span>✳</span><span>${String(index+1).padStart(2,'0')}</span></footer></article>`;
}
import { designPageMarkup } from './custom-design.js';
