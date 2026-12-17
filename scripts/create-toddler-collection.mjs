import assert from 'node:assert/strict';
import {access,mkdir,readFile,writeFile} from 'node:fs/promises';
import {makeToddlerAlphabetBook} from '../dist/book-templates.js';
import {makeBook,makePage,makeBlock,validateBooks,importBackup} from '../dist/model.js';
import {alphabet,getWord,label,initialLetter,wordArt,LANGUAGES} from '../dist/vocabulary.js';
import {pageMarkup} from '../dist/page-renderer.js';
import {esc} from '../dist/ui-utils.js';
import {playPlans,playPage,variedLetter,interleave} from './toddler-play.mjs';
import {reviseLetterBook} from './letter-revision.mjs';
import {reviseCountingBook} from './counting-revision.mjs';

// Authored parent prompts, separate from concept identities and word translations.
// These books are shared picture play; no reading or writing is required.
const languages=['en','de','it','fr','es'];
const copy={
 en:{title:'My first ABC · English · age 2',cover:'My first\nABC',subtitle:'English · Look, point and play · Age 2',guide:'A little time together',how:'Choose one or two pages. Name a picture, pause, and follow your child’s interest. Pointing, a sound, a movement or simply looking are all welcome. Stop whenever your child has had enough.',letters:'Enjoy the pictures and say the words. The letters are there to explore together. Rare letters have less familiar pictures; there is no need to learn the whole alphabet at once.',play:'Use the activity pages together. Count aloud while touching each picture. On the drawing page, any marks are welcome. Repeat favourite pages whenever you like.',guideParts:['Follow their curiosity','Pictures before letters','Little games, many repeats']},
 de:{title:'Mein erstes ABC · Deutsch · ab 2',cover:'Mein erstes\nABC',subtitle:'Deutsch · Schauen, zeigen, spielen · Ab 2',guide:'Eine kleine Zeit zusammen',how:'Wählt eine oder zwei Seiten. Benenne ein Bild, warte einen Moment und folge dem Interesse deines Kindes. Zeigen, ein Laut, eine Bewegung oder einfach nur Schauen sind willkommen. Hört auf, sobald es genug ist.',letters:'Schaut die Bilder an und sagt die Wörter. Die Buchstaben könnt ihr nebenbei gemeinsam entdecken. Bei seltenen Buchstaben sind manche Bilder weniger vertraut. Ihr müsst nicht das ganze Alphabet auf einmal lernen.',play:'Spielt die Bildaufgaben gemeinsam. Zähle laut und berühre dabei jedes Bild. Auf der Malseite ist jeder Strich willkommen. Lieblingsseiten dürft ihr immer wieder anschauen.',guideParts:['Der Neugier folgen','Bilder vor Buchstaben','Kleine Spiele wiederholen']},
 it:{title:'Il mio primo alfabeto · Italiano · 2 anni',cover:'Il mio primo\nalfabeto',subtitle:'Italiano · Guarda, indica e gioca · 2 anni',guide:'Un piccolo momento insieme',how:'Scegliete una o due pagine. Nomina una figura, aspetta un momento e segui l’interesse del bambino. Indicare, fare un verso, muoversi o semplicemente guardare va benissimo. Fermatevi quando ne ha abbastanza.',letters:'Guardate le figure e dite le parole. Le lettere sono da scoprire insieme, senza fretta. Per le lettere meno comuni alcune figure saranno nuove. Non occorre imparare tutto l’alfabeto in una volta.',play:'Fate insieme i piccoli giochi. Conta ad alta voce toccando ogni figura. Nella pagina per disegnare ogni segno va bene. Tornate alle pagine preferite tutte le volte che volete.',guideParts:['Seguiamo la curiosità','Prima le figure, poi le lettere','Piccoli giochi da ripetere']},
 fr:{title:'Mon premier abécédaire · Français · 2 ans',cover:'Mon premier\nabécédaire',subtitle:'Français · Regarder, montrer, jouer · 2 ans',guide:'Un petit moment ensemble',how:'Choisissez une ou deux pages. Nommez une image, attendez un peu et suivez l’intérêt de votre enfant. Montrer, faire un son, bouger ou simplement regarder : tout est bienvenu. Arrêtez dès que votre enfant en a assez.',letters:'Regardez les images et dites les mots. Les lettres sont à découvrir ensemble, tranquillement. Pour les lettres rares, certaines images seront moins familières. Il n’est pas nécessaire d’apprendre tout l’alphabet à la fois.',play:'Faites les petits jeux ensemble. Comptez à voix haute en touchant chaque image. Sur la page de dessin, tous les traits sont les bienvenus. Retrouvez les pages préférées aussi souvent que vous le souhaitez.',guideParts:['Suivre sa curiosité','Les images avant les lettres','Des petits jeux à retrouver']},
 es:{title:'Mi primer abecedario · Español · 2 años',cover:'Mi primer\nabecedario',subtitle:'Español · Mira, señala y juega · 2 años',guide:'Un ratito juntos',how:'Elegid una o dos páginas. Nombra una imagen, espera un momento y sigue el interés de tu peque. Señalar, hacer un sonido, moverse o simplemente mirar está bien. Parad cuando ya haya tenido suficiente.',letters:'Mirad las imágenes y decid las palabras. Las letras están para descubrirlas juntos, sin prisa. Algunas imágenes de las letras menos comunes serán nuevas. No hace falta aprender todo el abecedario de una vez.',play:'Haced juntos los pequeños juegos. Cuenta en voz alta mientras tocas cada imagen. En la página de dibujo todos los trazos son bienvenidos. Volved a las páginas favoritas cuando queráis.',guideParts:['Seguir su curiosidad','Las imágenes antes que las letras','Pequeños juegos para repetir']},
};
const allNames=languages.map(lang=>LANGUAGES[lang].name).join(' · ');
function note(page,title,text){return {...makeBlock('text',page),title,text};}
function cover(book,title,subtitle){
 const page=makePage('A',{kind:'custom',designTemplate:'cover',language:book.language,languages:book.languages});
 page.elements[1].text=title;page.elements[1].fontSize=48;page.elements[1].height=30;
 page.elements[2].text=subtitle;page.elements[2].fontSize=22;page.elements[2].y=64;page.elements[2].height=20;
 return page;
}
function guide(book,mixed=false){
 const c=copy[book.language],page=makePage('A',{kind:'activity',blank:true,language:book.language,languages:book.languages});page.title=c.guide;
 page.blocks=[note(page,c.guideParts[0],c.how),note(page,c.guideParts[1],c.letters),note(page,c.guideParts[2],c.play)];
 if(mixed)page.blocks.push(note(page,'Five languages, one picture','The large letter matches the language named on that page. The same picture has five word labels; translations can start with different letters. Choose one spoken language for a turn, then try another when your child wants. Ä, Ö, Ü and Ñ have their own pages.'));
 return page;
}
const activityPlans={};
function singleBook(lang){
 const c=copy[lang],book=makeToddlerAlphabetBook(c.title,lang,[lang]);
 book.pages.forEach((page,index)=>variedLetter(page,index,lang));
 const letters=book.pages,activities=playPlans[lang].map((entry,index)=>playPage(book,lang,entry,index));
 activityPlans[lang]=activities;
 book.pages=[cover(book,c.cover,c.subtitle),guide(book),...interleave(letters,activities.map(a=>a.page))];
 return book;
}
function mixedBook(){
 const book=makeBook('Our five-language ABC adventures · age 2','en',languages);book.pages=[];book.isTemplate=false;
 book.pages.push(cover(book,'Our five-language\nABC adventures','Age 2 · '+allNames),guide(book,true));
 const letters=[...alphabet('es'),...['Ä','Ö','Ü']];
 for(const [index,letter] of letters.entries()){
  const lang=letter==='Ñ'?'es':['Ä','Ö','Ü'].includes(letter)?'de':languages[index%languages.length];
  const page=makeToddlerAlphabetBook('Source',lang,languages).pages.find(p=>p.letter===letter);
  assert.ok(page);page.title=letter+' · '+LANGUAGES[lang].name;
  page.blocks=page.blocks.filter(b=>b.type!=='trace');
  page.blocks.find(b=>b.type==='words').showTranslations=true;
  page.blocks.find(b=>b.type==='hero').title=letter+' '+letter.toLocaleLowerCase(lang)+' · '+LANGUAGES[lang].name;
  variedLetter(page,index,'mixed');book.pages.push(page);
 }
 const activities=playPlans.mixed.map((entry,index)=>playPage(book,'mixed',entry,index));activityPlans.mixed=activities;book.pages=[...book.pages.slice(0,2),...interleave(book.pages.slice(2),activities.map(a=>a.page))];
 return book;
}

let books=[...languages.map(singleBook),mixedBook()];
const argument=name=>{const index=process.argv.indexOf(name);return index<0?null:process.argv[index+1];};
const snapshotPath=argument('--revise-from');
const renderPath=argument('--render-existing');
const countingPath=argument('--revise-counting-from');
assert.ok([snapshotPath,renderPath,countingPath].filter(Boolean).length<=1,'Choose one revision or rendering mode');
if(renderPath){
 const existing=importBackup(JSON.parse(await readFile(renderPath,'utf8')));
 assert.equal(existing.length,books.length);for(const book of books)assert.equal(existing.filter(b=>b.title===book.title).length,1);
 books=books.map(book=>existing.find(b=>b.title===book.title));
}else if(countingPath){
 const snapshot=JSON.parse(await readFile(countingPath,'utf8'));
 const baseline=JSON.parse(await readFile(argument('--baseline'),'utf8')).books;
 books=books.map(next=>{const current=snapshot.books.find(b=>b.title===next.title),before=baseline.find(b=>b.title===next.title);assert.ok(current&&before);return reviseCountingBook(current,before,next);});
}else if(snapshotPath){
 const snapshot=JSON.parse(await readFile(snapshotPath,'utf8'));
 const baseline=JSON.parse(await readFile(argument('--baseline')||new URL('../outputs/toddler-age-two-varied/collection.json',import.meta.url),'utf8')).books;
 books=books.map(next=>{
  const old=snapshot.books.find(b=>b.title===next.title),original=baseline.find(b=>b.title===next.title);assert.ok(old&&original);
  return reviseLetterBook(old,original,next);
 });
}
validateBooks(books);
const backup={format:'little-pages',version:2,exportedAt:new Date().toISOString(),books};assert.deepEqual(importBackup(backup),books);
for(const [index,book] of books.entries()){
 const key=languages[index]||'mixed',playPages=book.pages.slice(2).filter(p=>p.kind==='activity');
 assert.equal(playPages.length,playPlans[key].length);
 activityPlans[key].forEach((activity,i)=>activity.page=playPages[i]);
 const letterPages=book.pages.filter(p=>p.kind==='letter');
 for(const page of letterPages){assert.equal(page.layout,'workbook');assert.equal(page.blocks.filter(b=>b.type==='trace').length,1);assert.equal(page.blocks.filter(b=>b.type==='picture-match').length,1);assert.ok(page.blocks.some(b=>['count','find','draw'].includes(b.type)));}
 assert.deepEqual(letterPages.map(p=>p.letter),index<5?alphabet(book.language):[...alphabet('es'),'Ä','Ö','Ü']);
 assert.ok(new Set(letterPages.map(p=>p.blocks.map(b=>b.type).join(':'))).size>=3,'Letter layouts should vary');
 let run=0;for(const page of book.pages.slice(2)){run=page.kind==='letter'?run+1:0;assert.ok(run<=3,'Play pages should be spread through the alphabet');}
 const counts=activityPlans[key].filter(a=>a.count!==null).map(a=>a.count);assert.ok(new Set(counts).size>=5);assert.ok(Math.max(...counts)>=8);
 assert.ok(new Set(activityPlans[key].map(a=>a.kind)).size>=7,'Each book should offer varied ways to play');
 for(const page of book.pages)for(const block of page.blocks){
  if(block.type==='count')assert.ok(block.count>=1&&block.count<=10);
  if(block.type==='numbers')assert.ok(block.mode==='more'&&block.number>=1&&block.number<=10);
  for(const id of block.wordIds||[]){const word=getWord(id);assert.ok(wordArt(word));for(const lang of languages)assert.ok(label(word,lang));if(page.kind==='letter'&&page.blocks.indexOf(block)<4&&(block.type!=='picture-match'||block.wordIds.indexOf(id)<block.pictureCount))assert.equal(initialLetter(label(word,page.language),page.language),page.letter);}
 }
}
assert.equal(new Set(Object.values(playPlans).map(plan=>JSON.stringify(plan))).size,6,'Books should have different activity sequences');
const destination=new URL('../outputs/toddler-letter-workbooks/',import.meta.url);await mkdir(destination,{recursive:true});
const [css,learningCss,tracingSource]=await Promise.all(['styles.css','learning.css','tracing.js'].map(path=>readFile(new URL('../dist/'+path,import.meta.url),'utf8')));
const tracingScript=tracingSource.replace(/^export\s+/gm,'')+'\ninstallTracing(document);';
await writeFile(new URL('collection.json',destination),JSON.stringify(backup,null,2)+'\n');
const entries=[];
for(const [index,book] of books.entries()){
 const key=languages[index]||'mixed',json={...backup,books:[book]};await writeFile(new URL(key+'.json',destination),JSON.stringify(json,null,2)+'\n');
 const pages=book.pages.map((p,index)=>pageMarkup(p,book,{index,locale:book.language})).join('\n');assert.doesNotMatch(pages,/undefined/);
 const html=`<!doctype html><html lang="${book.language}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(book.title)}</title><style>${css}\n${learningCss}\n@page{size:A4;margin:0}body{height:auto;overflow:auto;background:#f6f3fb}header.collection-tools{padding:24px;text-align:center}#print-root{display:grid;justify-content:center;gap:28px;padding:0 12px 30px}#print-root>.learning-page{margin:0}@media(max-width:670px){#print-root{justify-content:start;overflow-x:auto}}@media print{header.collection-tools{display:none}#print-root{padding:0;gap:0}.learning-page{margin:0}}</style><header class="collection-tools"><h1>${esc(book.title)}</h1><p>${book.pages.length} pages · A4 · Little Pages</p><button class="button button-primary" onclick="window.print()">Print / Save PDF</button> <a class="button button-quiet" href="${key}.json" download>Editable book backup</a></header><main id="print-root" data-paper="a4">${pages}</main><script type="module">${tracingScript}</script></html>`;
 await writeFile(new URL(key+'.html',destination),html);
 entries.push({key,title:book.title,pages:book.pages.length,letters:book.pages.filter(p=>p.kind==='letter').length,activities:playPlans[key].length,letterActivities:book.pages.filter(p=>p.kind==='letter').length*3,countingActivities:activityPlans[key].filter(a=>a.count!==null||a.kind==='more').length,pdf:await access(new URL(key+'.pdf',destination)).then(()=>key+'.pdf',()=>null)});
}
await writeFile(new URL('play-plan.json',destination),JSON.stringify(Object.fromEntries(Object.entries(activityPlans).map(([key,items])=>[key,items.map(({page,kind,language,count,concepts})=>({pageId:page.id,kind,language,count,concepts}))])),null,2)+'\n');
await writeFile(new URL('manifest.json',destination),JSON.stringify(entries,null,2)+'\n');
await writeFile(new URL('index.html',destination),`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Our toddler book collection</title><style>body{font:18px/1.6 system-ui;color:#655084;background:#f6f3fb;max-width:850px;margin:40px auto;padding:20px}a{color:#655084}li{padding:14px;border-bottom:1px solid #dcd1e8}small{display:block}</style><h1>Six little books to explore together</h1><p>Complete picture alphabets and parent-led games for age two. Choose one or two pages at a time. Every letter page contains tracing, picture-to-word matching and a rotating counting, letter-search or drawing task. Extra play pages are spread through each alphabet. Touch and count, collect matching quantities of toys, clap, find pairs, compare groups, reveal hidden pictures, add colour or make a mark. Each book has its own themes and sequence.</p><p><a href="collection.json" download>Download all six editable books</a> · Import this JSON from the Little Pages book library.</p><ul>${entries.map(e=>`<li><a href="${e.key}.html">${esc(e.title)}</a><small>${e.letters} letter pages with tracing, picture–word matching and a third activity · ${e.activities} extra play pages · cover and parent guide · ${e.pages} pages total · ${e.countingActivities} counting games</small>${e.pdf?`<a href="${e.pdf}" download>PDF</a> · `:''}<a href="${e.key}.json" download>Editable backup</a></li>`).join('')}</ul><p>The mixed alphabet uses all five learning languages. Translated labels can start with another letter. German Ä/Ö/Ü and Spanish Ñ are included. These are working books; you can save any of them as a reusable template.</p></html>`);
await writeFile(new URL('LICENSE.txt',destination),await readFile(new URL('../LICENSE',import.meta.url),'utf8'));
await writeFile(new URL('README.txt',destination),'Little Pages — six books for shared picture play at age two\n\nOpen index.html for the collection. Included PDFs are ready to print on A4.\nEvery HTML book can print or save as PDF, even when a PDF is not included. Import collection.json from\nMy books → Import backup in Little Pages to add all six editable books.\n\nEvery letter page has tracing, picture-to-word matching and a third activity.\nEach language has a complete reviewed alphabet, varied play pages, a cover\nand a parent guide. Games are interleaved between letters, with different\nthemes and sequences in each book. German includes Ä/Ö/Ü; Spanish includes Ñ. The mixed\nbook has 30 letter pages, five-language word labels and eighteen play pages.\nChoose one or two pages at a time and follow your child’s interest.\n\nText prompts authored for this collection; words and original illustrations\ncome from Little Pages: https://github.com/buttahtoast/little-pages\nApache License 2.0 — see LICENSE.txt.\n');
console.log(JSON.stringify({books:entries,totalPages:books.reduce((n,b)=>n+b.pages.length,0),folder:destination.pathname,backupBytes:Buffer.byteLength(JSON.stringify(backup))},null,2));
