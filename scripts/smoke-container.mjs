import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomUUID} from 'node:crypto';

const execute=promisify(execFile),image=process.env.CONTAINER_IMAGE||'little-pages:ci',id=randomUUID().slice(0,8),network=`little-pages-smoke-${id}`,database=network+'-db',apps=[network+'-a',network+'-b'],password=randomUUID(),origin='https://little-pages.example.test';
const docker=async(...args)=>(await execute('docker',args,{maxBuffer:4*1024*1024})).stdout;
const created=[];let madeNetwork=false;
try{
  await docker('network','create','--internal',network);madeNetwork=true;
  await docker('run','-d','--name',database,'--network',network,'--tmpfs','/var/lib/postgresql/data','-e','POSTGRES_DB=little_pages','-e','POSTGRES_USER=little_pages','-e',`POSTGRES_PASSWORD=${password}`,'postgres:17-alpine');created.push(database);
  for(let n=0;;n++){try{await docker('exec',database,'pg_isready','-U','little_pages','-d','little_pages');break;}catch{if(n===30)throw new Error('Disposable PostgreSQL did not become ready');await new Promise(r=>setTimeout(r,500));}}
  const connection=['--network',network,'--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','-e',`PGHOST=${database}`,'-e','PGDATABASE=little_pages','-e','PGUSER=little_pages','-e',`PGPASSWORD=${password}`,'-e',`PUBLIC_ORIGIN=${origin}`,'-e','COOKIE_SECURE=true'];
  // A fresh two-replica rollout must initialize safely without writable snapshots.
  const setups=await Promise.allSettled([0,1].map(()=>docker('run','--rm',...connection,image,'node','scripts/db.mjs','setup','--no-snapshot')));
  for(const result of setups)if(result.status==='rejected')throw result.reason;
  for(const app of apps){await docker('run','-d','--name',app,...connection,image);created.push(app);}
  const check=`import assert from 'node:assert/strict';import {vocabulary} from './dist/vocabulary.js';import {makeState,makePage,makeBlock} from './dist/model.js';import {makeDesignElement} from './dist/custom-pages.js';import {makeToddlerAlphabetBook,bookFromTemplate} from './dist/book-templates.js';
const endpoints=['http://127.0.0.1:4173','http://${apps[1]}:4173'];for(const url of endpoints)for(let n=0;;n++){try{if((await fetch(url+'/readyz')).ok)break;}catch{}if(n===30)throw new Error('Replica did not become ready');await new Promise(r=>setTimeout(r,250));}
const catalog=await(await fetch(endpoints[0]+'/api/catalog')).json();assert.equal(catalog.concepts.length,vocabulary.length);assert.match(await(await fetch(endpoints[0])).text(),/src="bootstrap.js"/);const geo=await(await fetch(endpoints[1]+'/api/geography')).json();assert.equal(geo.regions.length,221);assert.equal(Object.keys(geo.symbols).length,221);
const source=makeToddlerAlphabetBook('Reusable','de');source.isTemplate=true;const cover=makePage('A',{kind:'custom',designTemplate:'cover',language:'de'});source.graphics=[{id:'graphic.smoke',name:'Picture.png',width:1,height:1,data:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6M6sAAAAASUVORK5CYII='}];cover.elements.push(makeDesignElement('image',{graphicId:'graphic.smoke',alt:'Our picture'}));source.pages.unshift(cover);source.pages[1].layout='workbook';source.pages[1].blocks.push(makeBlock('picture-match',source.pages[1]));const copy=bookFromTemplate(source,{title:'New words',randomize:true,seed:42}),state={...makeState(),books:[source,copy],activeBookId:copy.id,activePageId:copy.pages[0].id},payload={state,activities:{version:1,language:'fr',games:{}}};
const response=await fetch(endpoints[0]+'/api/workspace',{method:'POST',headers:{'Content-Type':'application/json',Origin:'${origin}'},body:JSON.stringify(payload)});assert.equal(response.status,201);const cookieHeader=response.headers.get('set-cookie');assert.match(cookieHeader,/HttpOnly/);assert.match(cookieHeader,/SameSite=Strict/);assert.match(cookieHeader,/; Secure/);const cookie=cookieHeader.split(';')[0],first=await response.json(),read=await(await fetch(endpoints[1]+'/api/workspace',{headers:{Cookie:cookie}})).json();assert.deepEqual(read.state,state);assert.deepEqual(read.activities,payload.activities);
const options={method:'PUT',headers:{'Content-Type':'application/json',Origin:'${origin}',Cookie:cookie,'If-Match':String(first.revision),'X-Workspace-Id':first.workspaceId},body:JSON.stringify(payload)};assert.equal((await fetch(endpoints[1]+'/api/workspace',options)).status,200);assert.equal((await fetch(endpoints[0]+'/api/workspace',options)).status,409);assert.equal((await fetch(endpoints[0]+'/api/workspace',{...options,headers:{...options.headers,Origin:'https://untrusted.invalid'}})).status,403);assert.equal(process.getuid(),1000);console.log(JSON.stringify({image:true,concepts:catalog.concepts.length,geographyRegions:geo.regions.length,concurrentSetup:true,replicas:2,templateRoundTrip:true,customCover:true,pictureWordMatching:true,compactWorksheet:true,secureCookie:true,optimisticRevisions:true,crossOriginRejected:true,uid:process.getuid()}));`;
  console.log((await docker('exec',apps[0],'node','--input-type=module','-e',check)).trim());
}catch(error){console.error(String(error.stderr||error.message).replaceAll(password,'[ephemeral password]'));process.exitCode=1;}
finally{
  for(const name of created.reverse())try{await docker('rm','-f',name);}catch{console.error('Could not remove disposable container '+name);process.exitCode=1;}
  if(madeNetwork)try{await docker('network','rm',network);}catch{console.error('Could not remove disposable network '+network);process.exitCode=1;}
}
