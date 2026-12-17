const traceEscape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function traceGlyphMarkup(value,{number=false}={}){
 const glyph=traceEscape(value);
 if(number)return `<svg class="tracing-glyph number-trace-shape" viewBox="0 0 110 115" role="img" aria-label="${glyph}"><text x="55" y="57.5" text-anchor="middle" dominant-baseline="central" font-family="Nunito, sans-serif" font-weight="800" font-size="94" fill="none" stroke="#8b8192" stroke-width="1.1" stroke-dasharray="1.4 2.3">${glyph}</text></svg>`;
 // Keep the original character width, font size and flex spacing.
 return `<span class="trace-letter"><span class="trace-measure" aria-hidden="true">${glyph}</span><svg class="tracing-glyph" role="img" aria-label="${glyph}"><text x="0" y="50%" dominant-baseline="central" fill="white" stroke="#bcb0cc" stroke-width="1">${glyph}</text></svg></span>`;
}

export function headingGlyphMarkup(upper,lower){
 return `<span class="heading-measure" aria-hidden="true">${traceEscape(upper)}<span>${traceEscape(lower)}</span></span><svg class="heading-glyph" role="img" aria-label="${traceEscape(upper+lower)}"><text x="0" y="50%" dominant-baseline="central" fill="currentColor">${traceEscape(upper)}</text><text class="heading-lower" x="0" y="50%" dominant-baseline="central" fill="currentColor">${traceEscape(lower)}</text></svg>`;
}

export function traceOffset(metrics){
 const {actualBoundingBoxAscent:ascent,actualBoundingBoxDescent:descent}=metrics;
 return Number.isFinite(ascent)&&Number.isFinite(descent)&&ascent+descent>0?(ascent-descent)/2:null;
}

export function alignTracing(root){
 const doc=root?.ownerDocument||root,view=doc?.defaultView;
 if(!view?.getComputedStyle||!doc.createElement||!root?.querySelectorAll)return;
 const glyphs=root.querySelectorAll('.tracing-glyph,.heading-glyph');if(!glyphs.length)return;
 const context=doc.createElement('canvas').getContext?.('2d');if(!context)return;
 context.textAlign='left';context.textBaseline='alphabetic';
 for(const svg of glyphs){
  const texts=Array.from(svg.querySelectorAll('text'));
  const metrics=texts.map(text=>{const style=view.getComputedStyle(text);context.font=`${style.fontStyle} ${style.fontWeight} ${style.fontSize||'94px'} ${style.fontFamily}`;return context.measureText(text.textContent);});
  const heading=texts.length===2,combined=heading?{actualBoundingBoxAscent:Math.max(...metrics.map(m=>m.actualBoundingBoxAscent)),actualBoundingBoxDescent:Math.max(...metrics.map(m=>m.actualBoundingBoxDescent))}:null;
  texts.forEach((text,index)=>{const offset=traceOffset(combined||metrics[index]);if(offset===null)return;text.setAttribute('dominant-baseline','alphabetic');text.setAttribute('dy',String(offset));if(heading&&index===1)text.setAttribute('dx',String(metrics[0].width+2));});
 }
}

export function installTracing(root){
 const update=()=>alignTracing(root);update();
 root?.fonts?.ready?.then(update,()=>{});root?.fonts?.addEventListener('loadingdone',update);
 root?.defaultView?.addEventListener('beforeprint',update);
 return update;
}
