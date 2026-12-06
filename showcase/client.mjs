export const client=`
(function(){
  const root=document.documentElement;
  const media=matchMedia("(prefers-color-scheme: dark)");
  function saved(){try{const s=localStorage.getItem("qurbi-catalog-theme");return s==="dark"||s==="light"?s:null}catch{return null}}
  root.dataset.theme=saved()||(media.matches?"dark":"light");
  document.querySelector("meta[name=theme-color]").content=root.dataset.theme==="dark"?"#17231c":"#f7f4e7";
  addEventListener("DOMContentLoaded",()=>{
    const theme=document.querySelector("#theme");
    function apply(mode){root.dataset.theme=mode;theme.setAttribute("aria-pressed",String(mode==="dark"));document.querySelector("meta[name=theme-color]").content=mode==="dark"?"#17231c":"#f7f4e7"}
    apply(root.dataset.theme);
    theme.hidden=false;
    theme.addEventListener("click",()=>{const m=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("qurbi-catalog-theme",m)}catch{}apply(m)});
    media.addEventListener("change",()=>{if(!saved())apply(media.matches?"dark":"light")});
  },{once:true});
})();
`;
