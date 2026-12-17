import {test} from 'node:test';
import assert from 'node:assert/strict';
import {traceOffset,traceGlyphMarkup,alignTracing,installTracing} from '../dist/tracing.js';

test('Tracing centers ink vertically at every row height without scaling the glyph',()=>{
 for(const [ascent,descent]of [[46,0],[31,14],[60,0],[70,1]])for(const height of [65,100,120]){
  const offset=traceOffset({actualBoundingBoxAscent:ascent,actualBoundingBoxDescent:descent}),baseline=height/2+offset;
  assert.equal(baseline-ascent,height-(baseline+descent));
 }
 assert.equal(traceOffset({}),null);
});
test('Letter outlines inherit the existing font and retain character spacing; number sizes are unchanged',()=>{
 const letter=traceGlyphMarkup('Ü');assert.match(letter,/trace-measure" aria-hidden="true">Ü/);assert.match(letter,/aria-label="Ü"/);assert.doesNotMatch(letter,/viewBox|font-size|transform/);assert.match(traceGlyphMarkup('g'),/dominant-baseline="central"/);
 const number=traceGlyphMarkup(10,{number:true});assert.match(number,/viewBox="0 0 110 115"/);assert.match(number,/font-size="94"/);assert.match(traceGlyphMarkup('<script>'),/&lt;script&gt;/);assert.doesNotMatch(traceGlyphMarkup('<script>'),/<script>/);
});
test('Font loading and print update only the baseline; positions, size and saved content remain untouched',async()=>{
 const attrs={},text={textContent:'g',setAttribute:(k,v)=>attrs[k]=v},svg={querySelectorAll:()=>[text]},context={measureText:()=>({actualBoundingBoxAscent:46,actualBoundingBoxDescent:21})};const events={},fontEvents={};
 const doc={querySelectorAll:()=>[svg],createElement:()=>({getContext:()=>context}),defaultView:{getComputedStyle:()=>({fontStyle:'normal',fontWeight:'750',fontSize:'80px',fontFamily:'Nunito, sans-serif'}),addEventListener:(name,fn)=>events[name]=fn},fonts:{ready:Promise.resolve(),addEventListener:(name,fn)=>fontEvents[name]=fn}};
 const update=installTracing(doc);await doc.fonts.ready;assert.equal(attrs.dy,'12.5');assert.equal(attrs['dominant-baseline'],'alphabetic');assert.deepEqual(Object.keys(attrs).sort(),['dominant-baseline','dy']);assert.match(context.font,/80px/);assert.equal(typeof fontEvents.loadingdone,'function');assert.equal(typeof events.beforeprint,'function');fontEvents.loadingdone();events.beforeprint();update();assert.doesNotThrow(()=>alignTracing({}));
});
