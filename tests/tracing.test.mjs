import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tracePlacement,traceGlyphMarkup,alignTracing,installTracing} from '../dist/tracing.js';

test('Tracing centers actual ink with equal top/bottom space for capitals, accents, descenders and wide numbers',()=>{
 for(const [left,right,ascent,descent]of [[0,61,68,0],[1,43,46,21],[2,66,90,0],[0,108,70,1]])for(const [width,height]of [[110,115],[160,180],[80,90]]){
  const p=tracePlacement({actualBoundingBoxLeft:left,actualBoundingBoxRight:right,actualBoundingBoxAscent:ascent,actualBoundingBoxDescent:descent},width,height);
  const top=p.y-ascent*p.scale,bottom=height-(p.y+descent*p.scale),start=p.x-left*p.scale,end=width-(p.x+right*p.scale);
  assert.ok(Math.abs(top-bottom)<1e-9);assert.ok(Math.abs(start-end)<1e-9);assert.ok(Math.min(top,bottom,start,end)>=10-1e-9);
 }
 assert.equal(tracePlacement({}),null);
});
test('Portable letter/number glyphs preserve accents, escape content and retain a readable no-script fallback',()=>{
 assert.match(traceGlyphMarkup('Ü'),/aria-label="Ü"/);assert.match(traceGlyphMarkup('g'),/dominant-baseline="central"/);assert.match(traceGlyphMarkup(10,{number:true}),/number-trace-shape/);assert.match(traceGlyphMarkup('<script>'),/&lt;script&gt;/);assert.doesNotMatch(traceGlyphMarkup('<script>'),/<script>/);
});
test('Glyph alignment remeasures after fonts load and before print, without changing saved content',async()=>{
 const attrs={},text={textContent:'g',setAttribute:(k,v)=>attrs[k]=v},svg={querySelector:()=>text};const events={},fontEvents={};
 const doc={querySelectorAll:()=>[svg],createElement:()=>({getContext:()=>({measureText:()=>({actualBoundingBoxLeft:1,actualBoundingBoxRight:45,actualBoundingBoxAscent:46,actualBoundingBoxDescent:21})})}),defaultView:{getComputedStyle:()=>({fontStyle:'normal',fontWeight:'750',fontFamily:'Nunito, sans-serif'}),addEventListener:(name,fn)=>events[name]=fn},fonts:{ready:Promise.resolve(),addEventListener:(name,fn)=>fontEvents[name]=fn}};
 const update=installTracing(doc);await doc.fonts.ready;assert.match(attrs.transform,/translate\(33 70\) scale\(1\)/);assert.equal(attrs['dominant-baseline'],'alphabetic');assert.equal(attrs['text-anchor'],'start');assert.equal(typeof fontEvents.loadingdone,'function');assert.equal(typeof events.beforeprint,'function');fontEvents.loadingdone();events.beforeprint();update();assert.doesNotThrow(()=>alignTracing({}));
});
