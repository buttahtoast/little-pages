import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { createConnection } from 'node:net';
import { once } from 'node:events';
import { readFile, readdir } from 'node:fs/promises';
import { databasePool, migrate } from '../db/database.mjs';
import { importBatch, readCatalog } from '../db/catalog.mjs';
import { requestHandler } from '../db/http.mjs';
import { makeState, makePage, makeBlock } from '../dist/model.js';
import { makeDesignElement } from '../dist/custom-pages.js';
import { makeToddlerAlphabetBook, bookFromTemplate } from '../dist/book-templates.js';
import { vocabulary } from '../dist/vocabulary.js';
import { dailyPuzzle } from '../dist/daily-word.js';
import { seedContent } from '../db/content.mjs';
import { messages } from '../dist/i18n.js';
import { startBrowserFixture } from '../scripts/browser-fixture.mjs';
import { importPhraseLinkBatch, readPhraseLinks } from '../db/phrase-links.mjs';
import { phraseLinks } from '../dist/data/phrase-links.js';
import { NATURE_MATCHES } from '../dist/nature.js';
import { naturePhotos } from '../dist/data/nature-photos.js';
import { calendarSequences, clockReadings } from '../dist/data/time-learning.js';
import { readTimeLearning } from '../db/time-learning.mjs';
import { readGeography } from '../db/geography.mjs';
import { geoRegions } from '../dist/data/geography.js';
import { geoSymbols } from '../dist/data/geo-symbols.js';

test('PostgreSQL integration: migrations, repeatable imports, private workspaces, and atomic revisions',{skip:!process.env.RUN_POSTGRES_TESTS||!(process.env.DATABASE_URL||process.env.PGHOST&&process.env.PGDATABASE)},async t=>{
  const admin=databasePool(),schema=`lp_test_${randomUUID().replaceAll('-','')}`;await admin.query(`CREATE SCHEMA ${schema}`);
  const pool=databasePool({options:`-c search_path=${schema}`});let server,replica;
  try{
    assert.equal((await pool.query('SELECT current_schema() AS name')).rows[0].name,schema);
    await migrate(pool);await migrate(pool);const baseline=JSON.parse(await readFile(new URL('../data/imports/000-baseline.json',import.meta.url),'utf8'));
    await t.test('Baseline imports once, retains accents, and refuses changed published batches',async()=>{
      const result=await importBatch(pool,baseline);assert.equal(result.inserted,844);assert.equal((await importBatch(pool,baseline)).skipped,true);assert.equal((await readCatalog(pool)).find(word=>word.id==='noun.ox').translations.fr,'bœuf');
      const changed=structuredClone(baseline);changed.concepts[0].translations.en='changed';await assert.rejects(()=>importBatch(pool,changed),/changed after publication/);assert.equal((await pool.query('SELECT count(*)::int AS n FROM vocabulary_imports')).rows[0].n,1);
    });
    await t.test('Partial translations, duplicate IDs, missing graphics, and unreviewed changes never write',async()=>{
      for(const mutate of [batch=>delete batch.concepts[0].translations.es,batch=>batch.concepts.push(batch.concepts[0]),batch=>batch.concepts[0].emoji='',batch=>batch.concepts[0].translations.en='different']){
        const batch={...structuredClone(baseline),id:randomUUID()};mutate(batch);await assert.rejects(()=>importBatch(pool,batch));assert.equal((await pool.query('SELECT count(*)::int AS n FROM concepts')).rows[0].n,844);
      }
    });
    await t.test('All additional published batches import once and match the complete browser snapshot',async()=>{
      const folder=new URL('../data/imports/',import.meta.url);
      for(const file of (await readdir(folder)).filter(name=>name.endsWith('.json')).sort()){
        const batch=JSON.parse(await readFile(new URL(file,folder),'utf8'));await importBatch(pool,batch);
        assert.equal((await importBatch(pool,batch)).skipped,true);
      }
      const actual=await readCatalog(pool),expected=vocabulary.map(({art,...word})=>word).sort((a,b)=>a.id.localeCompare(b.id,'en'));
      assert.deepEqual(actual.sort((a,b)=>a.id.localeCompare(b.id,'en')),expected);
      assert.equal((await pool.query('SELECT count(*)::int AS n FROM concept_translations')).rows[0].n,expected.length*5);
    });
    await t.test('Authored grammar, UI messages, and pinned schedules seed completely and repeat safely',async()=>{
      await seedContent(pool);await seedContent(pool);
      const {rows}=await pool.query('SELECT (SELECT count(*)::int FROM verb_forms) AS forms,(SELECT count(*)::int FROM sentence_translations) AS sentences,(SELECT count(*)::int FROM ui_messages) AS messages,(SELECT count(*)::int FROM daily_word_schedule) AS slots');
      assert.deepEqual(rows[0],{forms:720,sentences:160,messages:Object.values(messages).reduce((sum,locale)=>sum+Object.keys(locale).length,0),slots:160});
    });
    await t.test('Calendar order, all clock readings, and word references seed with SQL identity constraints',async()=>{
      assert.deepEqual(await readTimeLearning(pool),{calendarSequences,clockReadings});
      assert.equal((await pool.query('SELECT count(*)::int AS n FROM clock_phrases')).rows[0].n,240);
      await assert.rejects(()=>pool.query("INSERT INTO calendar_sequences VALUES('weekdays',7,'noun.monday')"),/check constraint/);
      await assert.rejects(()=>pool.query("UPDATE clock_phrases SET minute=60 WHERE hour=1 AND minute=0"),/check constraint/);
      await assert.rejects(()=>pool.query("UPDATE clock_word_links SET word_id='noun.missing' WHERE hour=1 AND minute=0 AND language='en'"),/foreign key constraint/);
      assert.deepEqual(await readTimeLearning(pool),{calendarSequences,clockReadings});
    });
    await t.test('Geography seeds all region identities, safe local symbols, map sources, and constrained parents',async()=>{
      const geography=await readGeography(pool);assert.deepEqual(geography.regions,geoRegions);assert.deepEqual(geography.symbols,geoSymbols);assert.equal(geography.assets.length,221);
      assert.equal((await pool.query('SELECT count(*)::int AS n FROM geography_regions WHERE kind=\'canton\'')).rows[0].n,26);
      await assert.rejects(()=>pool.query("UPDATE geography_regions SET parent_id='noun.country-it' WHERE word_id='noun.canton-zh'"),/check constraint/);
      await assert.rejects(()=>pool.query("UPDATE geography_symbols SET word_id='noun.missing' WHERE word_id='noun.country-ch'"),/foreign key constraint/);
      assert.deepEqual((await readGeography(pool)).regions,geoRegions);
    });
    await t.test('Nature pairs are queryable with known words and five translated observation tips',async()=>{
      const {rows}=await pool.query('SELECT id,activity_type,word_id,clue_word_id,art_key,hint_key,clue_kind,plant_group,clue_photo_id FROM nature_matches ORDER BY id');
      assert.equal(rows.length,NATURE_MATCHES.length);
      for(const pair of NATURE_MATCHES){
        assert.deepEqual(rows.find(row=>row.id===pair.id),{id:pair.id,activity_type:pair.type,word_id:pair.wordId,clue_word_id:pair.clueWordId,art_key:pair.artKey,hint_key:pair.hintKey,clue_kind:pair.clueKind,plant_group:pair.plantGroup,clue_photo_id:naturePhotos.find(p=>p.wordId===pair.wordId&&p.kind===pair.clueKind)?.id||null});
        assert.equal((await pool.query('SELECT language FROM ui_messages WHERE key=$1',[pair.hintKey])).rowCount,5);
      }
    });
    await t.test('Photo sources, licenses, identities, and file hashes are available in PostgreSQL',async()=>{
      const {rows}=await pool.query('SELECT id,word_id,kind,file_path,license_url,sha256 FROM nature_photos ORDER BY id');assert.equal(rows.length,naturePhotos.length);
      for(const photo of naturePhotos)assert.deepEqual(rows.find(row=>row.id===photo.id),{id:photo.id,word_id:photo.wordId,kind:photo.kind,file_path:photo.src,license_url:photo.licenseUrl,sha256:photo.sha256});
      await assert.rejects(()=>pool.query("UPDATE nature_matches SET clue_photo_id='walnut-nut' WHERE id='leaf.oak'"),/nature_matches_clue_photo_fk/);
      await assert.rejects(()=>pool.query("UPDATE nature_matches SET plant_group='animals' WHERE id='leaf.oak'"),/nature_matches_plant_group_check/);
      assert.equal((await pool.query("SELECT clue_photo_id FROM nature_matches WHERE id='leaf.oak'")).rows[0].clue_photo_id,'oak-leaf');
    });
    await t.test('Reviewed phrase references import once with foreign-key-backed base words in every locale',async()=>{
      const folder=new URL('../data/phrase-links/',import.meta.url);
      for(const file of (await readdir(folder)).filter(name=>name.endsWith('.json')).sort()){
        const batch=JSON.parse(await readFile(new URL(file,folder),'utf8'));await importPhraseLinkBatch(pool,batch);
        assert.equal((await importPhraseLinkBatch(pool,batch)).skipped,true);
      }
      assert.deepEqual(await readPhraseLinks(pool),phraseLinks);
      const {rows}=await pool.query("SELECT w.word_id FROM phrase_token_words w JOIN phrase_tokens t USING(phrase_id,language,position) WHERE w.phrase_id='expression.where-is-toilet' AND w.language='en' AND t.surface='is'");
      assert.deepEqual(rows,[{word_id:'verb.be'}]);
    });
    await t.test('Changed published links, unknown words, stale phrase text, and unreviewed replacements never write',async()=>{
      const original=JSON.parse(await readFile(new URL('../data/phrase-links/001-everyday-needs-base-words.json',import.meta.url),'utf8')),before=await readPhraseLinks(pool);
      for(const change of [batch=>batch.phrases[0].languages.en.words[0].wordIds=['verb.be'],batch=>{batch.id='unknown-word';batch.phrases[0].languages.en.words[0].wordIds=['verb.missing'];},batch=>{batch.id='stale-text';batch.phrases[0].languages.en.text='Different phrase.';},batch=>{batch.id='unreviewed-update';batch.phrases[0].languages.en.words[0].wordIds=['verb.be'];}]){
        const batch=structuredClone(original);change(batch);await assert.rejects(()=>importPhraseLinkBatch(pool,batch));
        assert.deepEqual(await readPhraseLinks(pool),before);
      }
    });
    server=http.createServer(requestHandler({pool}));await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin=`http://127.0.0.1:${server.address().port}`;
    replica=http.createServer(requestHandler({pool}));await new Promise(resolve=>replica.listen(0,'127.0.0.1',resolve));const replicaOrigin=`http://127.0.0.1:${replica.address().port}`;
    const games={};
    for(const [lang,concept] of Object.entries({en:'apple',de:'ferry',it:'coffee',fr:'school',es:'spider'})){
      const puzzle=Array.from({length:32},(_,offset)=>dailyPuzzle(lang,new Date(Date.UTC(2026,10,1+offset)).toISOString().slice(0,10))).find(puzzle=>puzzle.conceptId===`noun.${concept}`);
      assert.ok(puzzle);games[puzzle.key]={conceptId:puzzle.conceptId,guesses:[puzzle.answer],hintUsed:true};
    }
    const payload={state:makeState(),activities:{version:1,language:'es',games}};let cookie,revision,workspaceId;
    await t.test('Browser migration stores books and independent activities behind a private session',async()=>{
      assert.equal((await fetch(`${origin}/api/workspace`)).status,404);
      const response=await fetch(`${origin}/api/workspace`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(payload)});assert.equal(response.status,201);cookie=response.headers.get('set-cookie').split(';')[0];assert.match(response.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);const created=await response.json();revision=created.revision;workspaceId=created.workspaceId;
      const saved=await (await fetch(`${origin}/api/workspace`,{headers:{Cookie:cookie}})).json();assert.deepEqual(saved.state,payload.state);assert.deepEqual(saved.activities,payload.activities);assert.equal((await pool.query('SELECT count(*)::int AS n FROM saved_books')).rows[0].n,1);assert.equal((await pool.query('SELECT count(*)::int AS n FROM saved_pages')).rows[0].n,3);assert.equal((await pool.query('SELECT count(*)::int AS n FROM saved_daily_games')).rows[0].n,5);
    });
    await t.test('An independent app replica restores the same private books and accented daily progress',async()=>{
      const response=await fetch(`${replicaOrigin}/api/workspace`,{headers:{Cookie:cookie}}),saved=await response.json();
      assert.equal(response.status,200);assert.deepEqual(saved.state,payload.state);assert.deepEqual(saved.activities,payload.activities);
      assert.deepEqual(Object.values(saved.activities.games).map(game=>game.guesses[0]).sort(),['apple','fähre','caffè','école','araña'].sort());
    });
    await t.test('Two app instances cannot overwrite a newer revision',async()=>{
      const changed=structuredClone(payload);changed.state.books[0].title='Updated';const options={method:'PUT',headers:{'Content-Type':'application/json','If-Match':`"${revision}"`,'X-Workspace-Id':workspaceId,Cookie:cookie,Origin:origin},body:JSON.stringify(changed)};
      const results=await Promise.all([fetch(`${origin}/api/workspace`,options),fetch(`${replicaOrigin}/api/workspace`,{...options,headers:{...options.headers,Origin:replicaOrigin}})]);assert.deepEqual(results.map(response=>response.status).sort(),[200,409]);const saved=await (await fetch(`${origin}/api/workspace`,{headers:{Cookie:cookie}})).json();assert.equal(saved.state.books[0].title,'Updated');assert.equal(saved.revision,revision+1);
    });
    await t.test('Invalid state, wrong sessions, and cross-origin writes are rejected',async()=>{
      assert.equal((await fetch(`${origin}/api/workspace`,{method:'PUT',headers:{'Content-Type':'application/json',Cookie:cookie,'If-Match':'2',Origin:'https://example.invalid'},body:JSON.stringify(payload)})).status,403);
      assert.equal((await fetch(`${origin}/api/workspace`,{headers:{Cookie:cookie.replace(/\.[^.]+$/,'.'+'x'.repeat(43))}})).status,401);
      const invalid=structuredClone(payload);invalid.state.books[0].pages[0].blocks[0].type='invalid';assert.equal((await fetch(`${origin}/api/workspace`,{method:'PUT',headers:{'Content-Type':'application/json',Cookie:cookie,'If-Match':'2','X-Workspace-Id':workspaceId},body:JSON.stringify(invalid)})).status,400);
      assert.equal((await pool.query('SELECT revision FROM workspaces')).rows[0].revision,'2');
    });
    await t.test('A changed cookie cannot redirect an old tab’s save into a different workspace',async()=>{
      const second=structuredClone(payload);second.state.books[0].title='Separate workspace';
      const created=await fetch(`${origin}/api/workspace`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(second)});
      assert.equal(created.status,201);const secondCookie=created.headers.get('set-cookie').split(';')[0];
      const write={method:'PUT',headers:{'Content-Type':'application/json',Origin:origin,Cookie:secondCookie,'If-Match':'1','X-Workspace-Id':workspaceId},body:JSON.stringify(payload)};
      assert.equal((await fetch(`${origin}/api/workspace`,write)).status,409);
      delete write.headers['X-Workspace-Id'];assert.equal((await fetch(`${origin}/api/workspace`,write)).status,428);
      const saved=await (await fetch(`${origin}/api/workspace`,{headers:{Cookie:secondCookie}})).json();
      assert.equal(saved.state.books[0].title,'Separate workspace');assert.equal(saved.revision,1);
    });
    await t.test('Database content reaches both the JSON API and the browser catalog module',async()=>{
      const response=await fetch(`${origin}/api/catalog`),catalog=await response.json();assert.equal(catalog.concepts.length,vocabulary.length);assert.ok(catalog.revision);assert.match(await (await fetch(`${origin}/data/lexicon.js`)).text(),/export const lexiconGroups/);assert.match(await (await fetch(origin)).text(),/src="bootstrap.js"/);assert.equal((await fetch(`${origin}/healthz`)).status,200);assert.equal((await fetch(`${origin}/readyz`)).status,200);
    });
    await t.test('Reviewed JPEG photos are served locally with their image content type and original bytes',async()=>{
      for(const photo of naturePhotos){const response=await fetch(`${origin}/${photo.src}`);assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/^image\/jpeg/);assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(new URL(`../dist/${photo.src}`,import.meta.url)));}
    });
    await t.test('Phrase references reach both the public API and the browser module without changing their surfaces',async()=>{
      const response=await fetch(`${origin}/api/phrase-links`),json=await response.json();assert.equal(response.status,200);assert.deepEqual(json.phrases,phraseLinks);
      const code=await (await fetch(`${origin}/data/phrase-links.js`)).text(),module=await import(`data:text/javascript,${encodeURIComponent(code)}`);
      assert.deepEqual(module.phraseLinks,phraseLinks);
      assert.deepEqual(json.phrases['expression.im-hungry'].en.words[0],{text:'I’m',wordIds:['pronoun.i','verb.be']});
    });
    await t.test('Calendar/clock content reaches the JSON API and server-backed browser module',async()=>{
      const response=await fetch(`${origin}/api/time-learning`),json=await response.json();assert.equal(response.status,200);assert.ok(json.revision);assert.deepEqual(json.calendarSequences,calendarSequences);assert.deepEqual(json.clockReadings,clockReadings);
      const module=await import(`data:text/javascript,${encodeURIComponent(await(await fetch(`${origin}/data/time-learning.js`)).text())}`);assert.deepEqual(module.calendarSequences,calendarSequences);assert.deepEqual(module.clockReadings,clockReadings);
    });
    await t.test('Geography reaches the API and both offline-capable browser snapshots',async()=>{
      const response=await fetch(`${origin}/api/geography`),data=await response.json();assert.equal(response.status,200);assert.equal(data.regions.length,221);assert.deepEqual(data.symbols,geoSymbols);assert.ok(data.revision);
      for(const [name,key,expected]of [['geography','geoRegions',geoRegions],['geo-symbols','geoSymbols',geoSymbols]]){const response=await fetch(`${origin}/data/${name}.js`);assert.equal(response.status,200);const code=await response.text(),module=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));assert.deepEqual(module[key],expected);}
    });
    await t.test('Reusable templates and independent full-alphabet copies persist across PostgreSQL app replicas',async()=>{
      const source=makeToddlerAlphabetBook('Vorlage','de');source.isTemplate=true;source.childName='Source';
      const copy=bookFromTemplate(source,{title:'Neue Wörter',randomize:true,seed:29}),state={...makeState(),books:[source,copy],activeBookId:copy.id,activePageId:copy.pages[0].id},data={state,activities:{version:1,language:'it',games:{}}};
      const response=await fetch(`${origin}/api/workspace`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)});assert.equal(response.status,201);
      const sessionCookie=response.headers.get('set-cookie').split(';')[0],created=await response.json();
      const saved=await(await fetch(`${replicaOrigin}/api/workspace`,{headers:{Cookie:sessionCookie}})).json();assert.deepEqual(saved.state,state);assert.equal(saved.state.books[0].isTemplate,true);assert.equal(saved.state.books[1].isTemplate,false);assert.equal(saved.state.books[1].pages.length,29);
      const bad=structuredClone(data);bad.state.books[0].isTemplate='true';
      assert.equal((await fetch(`${origin}/api/workspace`,{method:'PUT',headers:{'Content-Type':'application/json',Origin:origin,Cookie:sessionCookie,'If-Match':'1','X-Workspace-Id':created.workspaceId},body:JSON.stringify(bad)})).status,400);
      assert.deepEqual((await(await fetch(`${origin}/api/workspace`,{headers:{Cookie:sessionCookie}})).json()).state,state);
    });
    await t.test('Compact letter pages with picture-word matching persist across replicas and reject invalid settings',async()=>{
      const state=makeState(),page=state.books[0].pages[0];page.layout='workbook';const matching=makeBlock('picture-match',page);matching.arrangement='cards';matching.pictureCount=1;page.blocks.push(matching);
      const data={state,activities:{version:1,language:'fr',games:{}}},response=await fetch(`${origin}/api/workspace`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)});assert.equal(response.status,201);
      const sessionCookie=response.headers.get('set-cookie').split(';')[0],created=await response.json();assert.deepEqual((await(await fetch(`${replicaOrigin}/api/workspace`,{headers:{Cookie:sessionCookie}})).json()).state,state);
      const bad=structuredClone(data);bad.state.books[0].pages[0].blocks.at(-1).pictureCount=100;
      assert.equal((await fetch(`${origin}/api/workspace`,{method:'PUT',headers:{'Content-Type':'application/json',Origin:origin,Cookie:sessionCookie,'If-Match':String(created.revision),'X-Workspace-Id':created.workspaceId},body:JSON.stringify(bad)})).status,400);
      assert.deepEqual((await(await fetch(`${origin}/api/workspace`,{headers:{Cookie:sessionCookie}})).json()).state,state);
    });
    await t.test('Uploaded cover graphics persist across replicas, and invalid graphics cannot overwrite saved books',async()=>{
      const state=makeState(),book=state.books[0],cover=makePage('A',{kind:'custom',designTemplate:'cover'});
      const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6M6sAAAAASUVORK5CYII=';
      book.graphics=[{id:'graphic.test',name:'Family.png',data:png,width:1,height:1}];cover.elements.push(makeDesignElement('image',{graphicId:'graphic.test',alt:'Our family'}));book.pages.unshift(cover);state.activePageId=cover.id;
      const data={state,activities:{version:1,language:'fr',games:{}}},response=await fetch(`${origin}/api/workspace`,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(data)});assert.equal(response.status,201);
      const sessionCookie=response.headers.get('set-cookie').split(';')[0],created=await response.json();assert.deepEqual((await(await fetch(`${replicaOrigin}/api/workspace`,{headers:{Cookie:sessionCookie}})).json()).state,state);
      const bad=structuredClone(data);bad.state.books[0].graphics[0].data='data:image/svg+xml,<svg onload="alert(1)"/>';
      assert.equal((await fetch(`${origin}/api/workspace`,{method:'PUT',headers:{'Content-Type':'application/json',Origin:origin,Cookie:sessionCookie,'If-Match':String(created.revision),'X-Workspace-Id':created.workspaceId},body:JSON.stringify(bad)})).status,400);
      assert.deepEqual((await(await fetch(`${origin}/api/workspace`,{headers:{Cookie:sessionCookie}})).json()).state,state);
    });
    await t.test('Disposable browser fixtures isolate their books and remove only their own schema',async()=>{
      const before=(await pool.query('SELECT count(*)::int AS n FROM workspaces')).rows[0].n;
      const fixture=await startBrowserFixture();
      try{
        assert.match(fixture.origin,/^http:\/\/little-pages-check-[a-f0-9]+\.localhost:\d+$/);
        assert.equal((await fetch(`${fixture.loopbackOrigin}/readyz`)).status,200);
        assert.equal((await fetch(`${fixture.loopbackOrigin}/api/workspace`)).status,404);
        const response=await fetch(`${fixture.loopbackOrigin}/api/workspace`,{method:'POST',headers:{'Content-Type':'application/json',Origin:fixture.loopbackOrigin},body:JSON.stringify({state:makeState(),activities:{version:1,language:'en',games:{}}})});
        assert.equal(response.status,201);
        assert.equal((await admin.query(`SELECT count(*)::int AS n FROM ${fixture.schema}.workspaces`)).rows[0].n,1);
        assert.equal((await pool.query('SELECT count(*)::int AS n FROM workspaces')).rows[0].n,before);
      }finally{await fixture.close();}
      assert.equal((await admin.query('SELECT 1 FROM pg_namespace WHERE nspname=$1',[fixture.schema])).rowCount,0);
      assert.equal((await pool.query('SELECT count(*)::int AS n FROM workspaces')).rows[0].n,before);
    });
    await t.test('Repeated terminal interrupts finish disposable schema cleanup even with a pending request',async()=>{
      const child=spawn(process.execPath,['--env-file-if-exists=.env','scripts/browser-fixture.mjs'],{stdio:['ignore','pipe','pipe']});
      const exited=once(child,'exit');let schema,socket,timer;
      try{
        const origin=await new Promise((resolve,reject)=>{
          let output='';timer=setTimeout(()=>reject(new Error('Browser fixture startup timed out')),15000);
          child.once('error',reject);child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/little-pages-check-([a-f0-9]{32})\.localhost:(\d+)/);if(match){schema=`lp_browser_${match[1]}`;resolve({port:Number(match[2])});}});
          child.once('exit',()=>reject(new Error('Browser fixture stopped before becoming ready')));
        });clearTimeout(timer);
        socket=createConnection({host:'127.0.0.1',port:origin.port});await once(socket,'connect');
        // Keep a real request open while both a terminal and npm forward SIGINT.
        socket.write('POST /api/workspace HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: 1000\r\n\r\n{');
        await new Promise(resolve=>setTimeout(resolve,50));child.kill('SIGINT');
        await new Promise(resolve=>setTimeout(resolve,50));child.kill('SIGINT');socket.destroy();
        const [code,signal]=await exited;assert.equal(code,0);assert.equal(signal,null);
        assert.equal((await admin.query('SELECT 1 FROM pg_namespace WHERE nspname=$1',[schema])).rowCount,0);
      }finally{
        clearTimeout(timer);socket?.destroy();if(child.exitCode===null&&child.signalCode===null){child.kill('SIGTERM');await exited;}
        if(schema)await admin.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      }
    });
  }finally{await Promise.all([server,replica].filter(Boolean).map(server=>new Promise(resolve=>server.close(resolve))));await pool.end();await admin.query(`DROP SCHEMA ${schema} CASCADE`);await admin.end();}
});
