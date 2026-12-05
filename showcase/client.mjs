export const client=`
(function(){
  const root=document.documentElement;
  function saved(){try{return localStorage.getItem("qurbi-catalog-theme")}catch{return null}}
  const media=matchMedia("(prefers-color-scheme: dark)");
  root.dataset.theme=saved()||(media.matches?"dark":"light");
  addEventListener("DOMContentLoaded",()=>{
    const q=(s)=>document.querySelector(s);
    const theme=q("#theme");
    function apply(mode){root.dataset.theme=mode;theme.setAttribute("aria-pressed",String(mode==="dark"));q("meta[name=theme-color]").content=mode==="dark"?"#17231c":"#f7f4e7"}
    apply(root.dataset.theme);
    theme.addEventListener("click",()=>{const m=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("qurbi-catalog-theme",m)}catch{}apply(m)});
    media.addEventListener("change",()=>{if(!saved())apply(media.matches?"dark":"light")});
    document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
      document.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      document.querySelectorAll("[data-group]").forEach(card=>card.hidden=button.dataset.filter!=="all"&&card.dataset.group!==button.dataset.filter);
    }));
    const dialog=q("#order"), date=q("#date"), msg=q("#message"), wa=q("#whatsapp");
    let product="";
    function render(){
      const d=date.value?new Date(date.value+"T12:00:00").toLocaleDateString("id-ID",{dateStyle:"long"}):"belum ditentukan";
      msg.value="Assalamu’alaikum, saya ingin tanya stok "+product+". Tanggal yang saya inginkan: "+d+". Terima kasih.";
      wa.href="https://wa.me/6285655501696?text="+encodeURIComponent("Halo ASK Studio, saya melihat demo Qurbi ("+product+") dan ingin konsultasi pembuatan website katalog.");
    }
    document.querySelectorAll("[data-product]").forEach(b=>b.addEventListener("click",()=>{product=b.dataset.product;date.value="";render();dialog.showModal();}));
    date.addEventListener("input",render);q("#close").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  },{once:true});
})();
`;
