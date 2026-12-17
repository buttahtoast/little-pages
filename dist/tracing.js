const traceEscape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function traceGlyphMarkup(value,{number=false,heading=false}={}){
 return `<svg class="tracing-glyph${number?' number-trace-shape':''}${heading?' heading-glyph':''}" viewBox="0 0 ${heading?160:110} 115" role="img" aria-label="${traceEscape(value)}"><text x="${heading?80:55}" y="57.5" text-anchor="middle" dominant-baseline="central" font-family="Nunito, sans-serif" font-weight="${heading?900:750}" font-size="94" letter-spacing="0" font-kerning="none" fill="${heading?'currentColor':'none'}" stroke="${heading?'none':'#bcb0cc'}" stroke-width="1"${number?' stroke-dasharray="1.4 2.3"':''}>${traceEscape(value)}</text></svg>`;
}

// Center the visible ink, including accents and descenders, rather than the
// font's line box. The same viewBox scales with each writing row.
export function tracePlacement(metrics,width=110,height=115,inset=10){
 const {actualBoundingBoxLeft:left,actualBoundingBoxRight:right,actualBoundingBoxAscent:ascent,actualBoundingBoxDescent:descent}=metrics;
 if(![left,right,ascent,descent].every(Number.isFinite)||left+right<=0||ascent+descent<=0)return null;
 const scale=Math.min(1,(width-2*inset)/(left+right),(height-2*inset)/(ascent+descent));
 return {x:width/2+scale*(left-right)/2,y:height/2+scale*(ascent-descent)/2,scale};
}

export function alignTracing(root){
 const doc=root?.ownerDocument||root,view=doc?.defaultView;
 if(!view?.getComputedStyle||!doc.createElement||!root?.querySelectorAll)return;
 const glyphs=root.querySelectorAll('.tracing-glyph');if(!glyphs.length)return;
 const context=doc.createElement('canvas').getContext?.('2d');if(!context)return;
 context.textAlign='left';context.textBaseline='alphabetic';context.fontKerning='none';
 for(const svg of glyphs){
  const text=svg.querySelector('text');if(!text)continue;
  const style=view.getComputedStyle(text);context.font=`${style.fontStyle} ${style.fontWeight} 94px ${style.fontFamily}`;
  const [, ,width,height]=(svg.getAttribute?.('viewBox')||'0 0 110 115').split(/\s+/).map(Number);
  const placement=tracePlacement(context.measureText(text.textContent),width,height);if(!placement)continue;
  text.setAttribute('x','0');text.setAttribute('y','0');text.setAttribute('text-anchor','start');text.setAttribute('dominant-baseline','alphabetic');
  text.setAttribute('transform',`translate(${placement.x} ${placement.y}) scale(${placement.scale})`);
 }
}

export function installTracing(root){
 const update=()=>alignTracing(root);update();
 root?.fonts?.ready?.then(update,()=>{});root?.fonts?.addEventListener('loadingdone',update);
 root?.defaultView?.addEventListener('beforeprint',update);
 return update;
}
