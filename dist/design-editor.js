import { designGeometry, designHeight } from './custom-pages.js';

export function attachDesignPointers({document,store,ui,commit,render}){
  let gesture=null;
  const finish=(event,cancel=false)=>{
    if(!gesture||event.pointerId!==gesture.pointerId)return;
    const g=gesture;gesture=null;
    if(!cancel&&store.page.id===g.pageId&&JSON.stringify(g.original)!==JSON.stringify(g.draft))commit(()=>Object.assign(store.page.elements.find(e=>e.id===g.id),g.draft));
    else render();
    document.querySelector(`[data-design-element="${g.id}"]`)?.focus({preventScroll:true});
  };
  document.addEventListener('pointerdown',event=>{
    if(store.page.kind!=='custom'||event.button!==undefined&&event.button!==0)return;
    const item=event.target.closest('[data-design-element]');if(!item)return;
    const element=store.page.elements.find(e=>e.id===item.dataset.designElement);if(!element)return;
    event.preventDefault();const resize=!!event.target.closest('[data-design-resize]');
    if(ui.selectedDesign!==element.id){ui.selectedDesign=element.id;render();}
    const canvas=document.querySelector('[data-design-canvas]'),node=document.querySelector(`[data-design-element="${element.id}"]`);if(!canvas||!node)return;
    node.focus({preventScroll:true});canvas.setPointerCapture?.(event.pointerId);
    gesture={id:element.id,pageId:store.page.id,pointerId:event.pointerId,x:event.clientX,y:event.clientY,rect:canvas.getBoundingClientRect(),resize,original:structuredClone(element),draft:structuredClone(element)};
  });
  document.addEventListener('pointermove',event=>{
    const g=gesture;if(!g||event.pointerId!==g.pointerId)return;
    if(store.page.id!==g.pageId){gesture=null;render();return;}
    const dx=event.clientX-g.x,dy=event.clientY-g.y,e=g.original;
    if(g.resize){const a=e.rotation*Math.PI/180;g.draft=designGeometry(e,{width:e.width+(dx*Math.cos(a)+dy*Math.sin(a))/g.rect.width*100,height:e.height+(-dx*Math.sin(a)+dy*Math.cos(a))/g.rect.height*100});}
    else g.draft=designGeometry(e,{x:e.x+dx/g.rect.width*100,y:e.y+dy/g.rect.height*100});
    const node=document.querySelector(`[data-design-element="${g.id}"]`);if(node)Object.assign(node.style,{left:g.draft.x+'%',top:g.draft.y+'%',width:g.draft.width+'%',height:g.draft.height+'%'});
  });
  document.addEventListener('pointerup',event=>finish(event));
  document.addEventListener('pointercancel',event=>finish(event,true));
}
export function designKeyboard(event,{store,ui,commit}){
  if(store.page.kind!=='custom'||!event.target.closest?.('[data-design-element]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)||event.ctrlKey||event.metaKey||event.altKey)return false;
  const focused=event.target.closest('[data-design-element]');
  const e=store.page.elements.find(e=>e.id===focused.dataset.designElement);if(!e)return false;
  ui.selectedDesign=e.id;
  event.preventDefault();const step=event.shiftKey?10:1,delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[event.key];
  commit(()=>Object.assign(e,designGeometry(e,{x:e.x+delta[0]/640*100,y:e.y+delta[1]/designHeight(store.book.paper)*100})));
  globalThis.document?.querySelector(`[data-design-element="${e.id}"]`)?.focus({preventScroll:true});
  return true;
}
