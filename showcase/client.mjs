export const client=`
(function(){
  const root=document.documentElement;
  const media=matchMedia("(prefers-color-scheme: dark)");
  function saved(){try{const s=localStorage.getItem("qurbi-catalog-theme");return s==="dark"||s==="light"?s:null}catch{return null}}
  root.dataset.theme=saved()||(media.matches?"dark":"light");
  document.querySelector("meta[name=theme-color]").content=root.dataset.theme==="dark"?"#17231c":"#f7f4e7";
  addEventListener("DOMContentLoaded",()=>{
    const theme=document.querySelector("#theme");
    function apply(mode){root.dataset.theme=mode;theme?.setAttribute("aria-pressed",String(mode==="dark"));document.querySelector("meta[name=theme-color]").content=mode==="dark"?"#17231c":"#f7f4e7"}
    apply(root.dataset.theme);
    if(theme)theme.hidden=false;
    theme?.addEventListener("click",()=>{const m=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("qurbi-catalog-theme",m)}catch{}apply(m)});
    const filters=document.querySelector(".filters");
    if(filters){
      filters.hidden=false;
      const buttons=[...filters.querySelectorAll("[data-filter]")], cards=[...document.querySelectorAll("[data-kind]")];
      for(const button of buttons)button.addEventListener("click",()=>{
        const key=button.dataset.filter;
        buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
        let count=0;
        for(const card of cards){card.hidden=key!=="all"&&card.dataset.kind!==key;if(!card.hidden)count++}
        document.querySelector("#catalog-count").textContent=count+" pilihan";
      });
    }
    const dialog=document.querySelector(".chat-dialog");
    if(dialog&&typeof dialog.showModal==="function"){
      let trigger;
      for(const a of document.querySelectorAll("[data-contact]")){
        const b=document.createElement("button");
        b.type="button";b.className=a.className;b.append(...a.childNodes);b.setAttribute("aria-haspopup","dialog");a.replaceWith(b);
        b.addEventListener("click",()=>{trigger=b;const first=dialog.querySelector('[name="handover"][value="delivery"]');if(first)first.checked=true;dialog.showModal()});
      }
      dialog.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>dialog.close()));
      dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
      dialog.addEventListener("close",()=>trigger?.focus());
    }
    media.addEventListener("change",()=>{if(!saved())apply(media.matches?"dark":"light")});
  },{once:true});
})();
`;
