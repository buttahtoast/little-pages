import {makePage,makeBlock,themes} from '../dist/model.js';
import {getWord,label,wordArt} from '../dist/vocabulary.js';
import {hashSeed} from '../dist/numeracy.js';

const languages=['en','de','it','fr','es'];
// Authored instructions for shared play. Counts stay within 1–3; comparisons
// use the existing one-versus-three layout. Concept IDs remain untranslated.
const rows=`
tap|Touch and count|Berühren und zählen|Tocca e conta|Toucher et compter|Toca y cuenta
tapPrompt|Touch each picture once while I count aloud. You can point or listen; we can stop whenever you like.|Berühre jedes Bild einmal, während ich laut zähle. Du kannst zeigen oder zuhören. Wir hören auf, wenn du möchtest.|Tocca ogni figura una volta mentre conto ad alta voce. Puoi indicare o ascoltare; ci fermiamo quando vuoi.|Touche chaque image une fois pendant que je compte à voix haute. Tu peux montrer ou écouter ; on s’arrête quand tu veux.|Toca cada imagen una vez mientras cuento en voz alta. Puedes señalar o escuchar; paramos cuando quieras.
give|Pictures and real toys|Bilder und echte Spielsachen|Figure e giocattoli veri|Des images et des jouets|Imágenes y juguetes
givePrompt|Find as many big toys as there are pictures. Put one beside each picture while I count with you.|Suche so viele große Spielsachen, wie du Bilder siehst. Lege zu jedem Bild eines. Ich zähle mit dir.|Cerca tanti giocattoli grandi quante sono le figure. Mettine uno accanto a ogni figura mentre conto con te.|Trouve autant de gros jouets qu’il y a d’images. Pose un jouet à côté de chaque image pendant que je compte avec toi.|Busca tantos juguetes grandes como imágenes. Pon uno junto a cada imagen mientras cuento contigo.
clap|A clap for each picture|Ein Klatschen für jedes Bild|Un battito per ogni figura|Une tape pour chaque image|Una palmada por imagen
clapPrompt|I’ll point to one picture at a time. Let’s clap once for each one, then try slow taps on our knees.|Ich zeige nacheinander auf die Bilder. Wir klatschen für jedes Bild einmal. Danach klopfen wir langsam auf unsere Knie.|Indico una figura alla volta. Battiamo le mani una volta per ogni figura, poi proviamo a battere piano sulle ginocchia.|Je montre les images une par une. Tapons une fois dans les mains pour chacune, puis doucement sur nos genoux.|Señalo las imágenes una a una. Damos una palmada por cada una y luego probamos a dar toques suaves en las rodillas.
pair|One for each|Für jedes eines|Uno per ciascuno|Un pour chaque image|Uno para cada imagen
pairPrompt|Put one hand or one big toy on each picture in turn. Does every picture get a turn? I’ll count with you.|Berühre jedes Bild nacheinander mit einer Hand oder einem großen Spielzeug. Kommt jedes Bild einmal dran? Ich zähle mit dir.|Tocca ogni figura a turno con una mano o con un giocattolo grande. Ogni figura ha avuto il suo turno? Conto con te.|Pose une main ou un gros jouet sur chaque image à tour de rôle. Chaque image a-t-elle eu son tour ? Je compte avec toi.|Toca cada imagen por turnos con una mano o con un juguete grande. ¿Han tenido todas su turno? Cuento contigo.
peek|Hide, reveal, count|Verstecken, entdecken, zählen|Nascondi, scopri, conta|Cacher, retrouver, compter|Esconde, descubre y cuenta
peekPrompt|Cover one picture with your hand. Lift your hand to find it again. Touch and count the pictures together.|Verstecke ein Bild unter deiner Hand. Hebe die Hand und entdecke es wieder. Berührt und zählt die Bilder zusammen.|Copri una figura con la mano. Alza la mano per ritrovarla. Tocchiamo e contiamo insieme le figure.|Cache une image avec ta main. Soulève la main pour la retrouver. Touchons et comptons les images ensemble.|Tapa una imagen con la mano. Levántala para encontrarla otra vez. Tocamos y contamos las imágenes juntos.
colour|Count and add colour|Zählen und bunt machen|Conta e colora|Compter et colorier|Cuenta y colorea
colourPrompt|Count the pictures with me, touching each one. Add a little colour if you like; every mark is welcome.|Zähle mit mir und berühre jedes Bild. Wenn du magst, mach die Bilder bunt. Jeder Strich ist willkommen.|Conta con me toccando ogni figura. Aggiungi un po’ di colore se vuoi: ogni segno va bene.|Compte avec moi en touchant chaque image. Ajoute de la couleur si tu veux : tous les traits sont les bienvenus.|Cuenta conmigo tocando cada imagen. Añade un poco de color si quieres; todos los trazos son bienvenidos.
more|One or more?|Eins oder viele?|Uno o tanti?|Un ou plusieurs ?|¿Uno o varios?
morePrompt|Look at the two groups. Point to the group with more pictures. I can count or say “one” and “more”. Pointing is enough; an adult can circle the group.|Schau dir beide Gruppen an. Zeige auf die Gruppe mit mehr Bildern. Ich kann zählen oder „eins“ und „mehr“ sagen. Zeigen genügt; ein Erwachsener kann die Gruppe einkreisen.|Guarda i due gruppi. Indica quello con più figure. Posso contare o dire «uno» e «di più». Basta indicare; un adulto può cerchiare il gruppo.|Regarde les deux groupes. Montre celui qui a le plus d’images. Je peux compter ou dire « un » et « plus ». Montrer suffit ; un adulte peut entourer le groupe.|Mira los dos grupos. Señala el que tiene más imágenes. Puedo contar o decir «uno» y «más». Basta con señalar; un adulto puede rodear el grupo.
same|Find the same picture|Finde das gleiche Bild|Trova la stessa figura|Trouve la même image|Encuentra la misma imagen
samePrompt|Look at the first picture, then point to the same one below. Name it together. Swap roles and let your child show you.|Schau zuerst das obere Bild an. Zeige dann unten auf das gleiche Bild. Sagt das Wort zusammen. Tauscht die Rollen: Dein Kind darf dir etwas zeigen.|Guarda la prima figura, poi indica quella uguale qui sotto. Dite il nome insieme. Scambiatevi i ruoli e lascia che il bambino mostri a te.|Regarde la première image, puis montre la même en dessous. Dites son nom ensemble. Échangez les rôles : ton enfant peut te montrer à son tour.|Mira la primera imagen y señala la que es igual aquí abajo. Decid su nombre juntos. Cambiad los papeles y deja que tu peque te muestre una imagen.
look|Look here|Schau hier|Guarda qui|Regarde ici|Mira aquí
choices|Which picture is the same?|Welches Bild ist gleich?|Quale figura è uguale?|Quelle image est la même ?|¿Qué imagen es igual?
choose|Choose a picture|Wähle ein Bild|Scegli una figura|Choisis une image|Elige una imagen
choosePrompt|Which picture catches your eye? Point to it and I’ll say its name. Choose another, or stay with your favourite.|Welches Bild gefällt dir? Zeige darauf, dann sage ich das Wort. Wähle noch eines oder bleibe bei deinem Lieblingsbild.|Quale figura ti piace? Indicala e io dico il nome. Scegline un’altra oppure resta con la tua preferita.|Quelle image te plaît ? Montre-la et je dis son nom. Choisis-en une autre ou garde ta préférée.|¿Qué imagen te llama la atención? Señálala y digo su nombre. Elige otra o quédate con tu favorita.
move|Move and imagine|Bewegen und erfinden|Muoversi e immaginare|Bouger et imaginer|Moverse e imaginar
movePrompt|Choose an animal. How might it move? Copy its movement or invent your own. Let your child lead a turn.|Wähle ein Tier. Wie könnte es sich bewegen? Mach seine Bewegung nach oder erfinde eine eigene. Dein Kind darf eine Runde anführen.|Scegli un animale. Come potrebbe muoversi? Imitalo o inventa un movimento tuo. Lascia che il bambino guidi un turno.|Choisis un animal. Comment pourrait-il bouger ? Imite-le ou invente ton mouvement. Laisse ton enfant guider un tour.|Elige un animal. ¿Cómo se moverá? Imita su movimiento o inventa uno. Deja que tu peque dirija un turno.
draw|A little space for my ideas|Platz für meine Ideen|Uno spazio per le mie idee|Un espace pour mes idées|Un espacio para mis ideas
drawPrompt|Make any marks you like with a thick crayon. Tell me about them, add another colour, or just enjoy making them.|Male mit einem dicken Wachsmalstift, wie du möchtest. Erzähle mir davon, nimm eine andere Farbe oder genieße einfach das Malen.|Fai i segni che vuoi con un pastello a cera grosso. Raccontami, aggiungi un altro colore oppure divertiti e basta.|Fais les traces que tu veux avec un gros crayon de cire. Raconte-moi, ajoute une couleur ou amuse-toi simplement.|Haz los trazos que quieras con una cera gruesa. Cuéntame, añade otro color o disfruta dibujando.
letterPeek|A picture surprise|Eine Bilderüberraschung|Una figura a sorpresa|Une image surprise|Una imagen sorpresa
letterPeekPrompt|Hide a picture with your hand, then lift it. I’ll name what we find. Would you like another turn?|Verstecke ein Bild unter deiner Hand und hebe sie wieder. Ich benenne, was wir entdecken. Möchtest du noch einmal?|Nascondi una figura con la mano, poi alzala. Dico il nome di ciò che troviamo. Vuoi fare un altro turno?|Cache une image avec ta main, puis soulève-la. Je nomme ce que nous retrouvons. Tu veux recommencer ?|Esconde una imagen con la mano y levántala. Digo el nombre de lo que encontramos. ¿Quieres otro turno?
letterSound|Words in playful voices|Wörter mit lustigen Stimmen|Parole con voci buffe|Des mots et des voix rigolotes|Palabras con voces divertidas
letterSoundPrompt|I’ll say a picture’s name softly, then in a funny voice. You can join in with a sound, a smile or a point.|Ich sage ein Bildwort leise und dann mit einer lustigen Stimme. Du kannst einen Laut machen, lächeln oder zeigen.|Dico il nome di una figura piano, poi con una voce buffa. Puoi fare un suono, sorridere o indicare.|Je dis le nom d’une image tout doucement, puis avec une voix rigolote. Tu peux faire un son, sourire ou montrer.|Digo el nombre de una imagen bajito y luego con una voz divertida. Puedes hacer un sonido, sonreír o señalar.
letterNear|Pictures and our world|Bilder und unsere Welt|Le figure e il nostro mondo|Les images et notre monde|Las imágenes y nuestro mundo
letterNearPrompt|Choose a picture. Can we find something like it nearby, or pretend it is here? Let your child decide what happens next.|Wähle ein Bild. Finden wir etwas Ähnliches in der Nähe oder tun wir so, als wäre es hier? Dein Kind darf bestimmen, wie es weitergeht.|Scegli una figura. Troviamo qualcosa di simile qui vicino oppure facciamo finta che sia qui? Lascia che il bambino decida come continuare.|Choisis une image. Peut-on trouver quelque chose de semblable près de nous ou faire semblant ? Laisse ton enfant décider de la suite.|Elige una imagen. ¿Encontramos algo parecido cerca o hacemos como si estuviera aquí? Deja que tu peque decida qué pasa después.
`;
export const playText=Object.fromEntries(rows.trim().split('\n').map(row=>{const [key,...values]=row.split('|');if(values.length!==5)throw new Error('Incomplete toddler prompt: '+key);return [key,Object.fromEntries(languages.map((lang,i)=>[lang,values[i]]))];}));

export const playPlans={
 en:[['tap',1,'cow'],['choose','cow','pig','horse','sheep'],['give',2,'ball'],['same','cat','dog'],['clap',3,'duck'],['more',1,'bear'],['move','rabbit','duck'],['colour',2,'car'],['peek',3,'pig'],['choose','hand','foot'],['pair',2,'cup'],['draw']],
 de:[['tap',1,'hedgehog'],['choose','squirrel','fox'],['give',2,'leaf'],['peek',3,'acorn'],['same','bird','butterfly'],['more',1,'rabbit'],['colour',2,'flower'],['move','deer','rabbit'],['clap',3,'bird'],['choose','ear','nose'],['pair',2,'leaf'],['give',1,'flower'],['tap',2,'squirrel'],['draw']],
 it:[['give',1,'apple'],['choose','pear','banana','strawberry','orange'],['tap',2,'lemon'],['same','carrot','tomato'],['pair',3,'cup'],['colour',2,'pear'],['more',1,'orange'],['clap',2,'banana'],['peek',3,'strawberry'],['move','cat','dog'],['give',2,'carrot'],['choose','bread','milk'],['draw']],
 fr:[['tap',1,'snail'],['choose','bee','butterfly','ladybug'],['colour',2,'flower'],['same','frog','fish'],['give',2,'duck'],['peek',3,'bee'],['more',1,'butterfly'],['move','frog','snail'],['clap',3,'frog'],['choose','tree','flower'],['pair',2,'leaf'],['tap',1,'ladybug'],['give',3,'fish'],['same','duck','snail'],['draw']],
 es:[['tap',1,'whale'],['choose','dolphin','turtle','crab','fish'],['clap',2,'boat'],['give',3,'fish'],['same','crab','octopus'],['more',1,'turtle'],['peek',2,'dolphin'],['colour',3,'octopus'],['move','turtle','crab'],['pair',2,'boat'],['give',1,'whale'],['draw']],
 mixed:[['en','tap',1,'cow'],['de','same','leaf','flower'],['it','give',2,'apple'],['fr','choose','frog','duck'],['es','clap',3,'boat'],['en','more',1,'ball'],['de','pair',2,'acorn'],['it','peek',3,'pear'],['fr','colour',2,'butterfly'],['es','move','turtle','crab'],['en','give',1,'car'],['de','tap',2,'squirrel'],['it','same','banana','pear'],['fr','choose','hand','foot'],['es','pair',3,'fish'],['en','peek',2,'cat'],['de','more',1,'hedgehog'],['it','draw']],
};
const colors=Object.keys(themes);
const textBlock=(page,title,text)=>({...makeBlock('text',page),title,text});
export function playPage(book,key,entry,index){
 const [lang,kind,...values]=key==='mixed'?entry:[book.language,...entry],tr=key=>playText[key][lang];
 const page=makePage('A',{kind:'activity',blank:true,language:lang,languages:book.languages});page.theme=colors[(index+languages.indexOf(lang))%colors.length];page.title=tr(kind);
 const words=(ids,title,translations=key==='mixed')=>({...makeBlock('words',page),title,wordIds:ids.map(id=>'noun.'+id),showTranslations:translations});
 const prompt=textBlock(page,tr(kind),tr(kind+'Prompt'));
 if(['tap','give','clap','pair','peek','colour','more'].includes(kind)){
  const [count,id]=values,word=getWord('noun.'+id);if(!word)throw new Error('Missing play concept: '+id);
  page.title+=' · '+(kind==='more'?'':count+' · ')+label(word,lang);
  const block=makeBlock(kind==='more'?'numbers':'count',page);Object.assign(block,{title:page.title,wordIds:[word.id],layoutSeed:hashSeed(key+':'+entry.join(':')+':'+index),showAnswers:kind!=='more'});
  if(kind==='more')Object.assign(block,{number:1,mode:'more'});else block.count=count;
  if(kind==='colour')page.imageStyle='outline';
  // Read the hands-on invitation first; the grid and word/number model follow.
  page.blocks=[prompt,block];
  if(key==='mixed')page.blocks.push(textBlock(page,label(word,lang),languages.map(l=>l.toUpperCase()+': '+label(word,l)).join(' · ')));
 }else if(kind==='same'){
  const [target,other]=values;page.blocks=[words([target],tr('look'),false),words(index%2?[other,target]:[target,other],tr('choices')),prompt];
 }else if(kind==='draw')page.blocks=[prompt,{...makeBlock('draw',page),title:tr('draw')}];
 else page.blocks=[words(values,tr(kind)),prompt];
 return {page,kind,language:lang,count:['tap','give','clap','pair','peek','colour'].includes(kind)?values[0]:null,concepts:page.blocks.flatMap(b=>b.wordIds||[])};
}
export function variedLetter(page,index,key){
 const offset=key==='mixed'?2:languages.indexOf(key),variant=(index+offset)%6,lang=page.language,tr=key=>playText[key][lang];
 const hero=page.blocks.find(b=>b.type==='hero')||makeBlock('hero',page),words=page.blocks.find(b=>b.type==='words');
 const targets=(words?.wordIds||page.blocks.find(b=>b.type==='picture-match')?.wordIds||[]).slice(0,2),seen=new Set(targets.map(id=>label(getWord(id),lang)));
 const distractors=['noun.cat','noun.ball','noun.apple','noun.fish','noun.car','noun.bear'];
 const extra=[...distractors.slice(index%distractors.length),...distractors.slice(0,index%distractors.length)].find(id=>!targets.includes(id)&&!seen.has(label(getWord(id),lang)));
 const match=makeBlock('picture-match',page);Object.assign(match,{wordIds:[...targets,...(extra?[extra]:[])],pictureCount:targets.length,arrangement:variant%2?'cards':'lines',showTranslations:key==='mixed',layoutSeed:hashSeed(key+':match:'+page.letter)});
 const trace=makeBlock('trace',page);trace.case=['upper','both','lower'][(index+offset)%3];
 let task;
 if([0,3,5].includes(variant)){
  task=makeBlock('count',page);Object.assign(task,{wordIds:[targets[0]],count:1+Math.floor((index+offset)/2)%3,showAnswers:true,layoutSeed:hashSeed(key+':count:'+page.letter),title:tr(variant===5?'clap':variant===3?'colour':'tap')});
  if(variant===3&&targets.every(id=>wordArt(getWord(id)).startsWith('<svg')))page.imageStyle='outline';else if(variant===3)task.title=tr('tap');
 }else if(variant===2){task=makeBlock('draw',page);task.title='';}
 else task=makeBlock('find',page);
 page.layout='workbook';page.blocks=variant%2?[hero,match,trace,task]:[hero,trace,match,task];
 return variant;
}
export function interleave(letters,activities){
 const pages=[];let next=0;
 for(const [index,page] of letters.entries()){
  pages.push(page);const target=Math.floor((index+1)*activities.length/letters.length);
  while(next<target)pages.push(activities[next++]);
 }return pages;
}
