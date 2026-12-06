export const style=`
:root{color-scheme:light;--bg:#f7f4e7;--panel:#fffdf5;--ink:#243729;--muted:#4c6053;--line:#d9ddcc;--hero:#f5d16f;--hi:#243425;--hm:#45452a;--sun:#f9e5a1;--hill-back:#d7b75c;--hill-front:#b7bc6e;--accent:#235039;--cta:#254733;--on-cta:#fffdf6;--sage:#dde8d2;--gold:#f8e6aa;--dock-bg:#fffdf7}
:root[data-theme=dark]{color-scheme:dark;--bg:#17231c;--panel:#203027;--ink:#f1f3e9;--muted:#bdc9ba;--line:#405448;--hero:#283c2b;--hi:#fff0ce;--hm:#e0dfc4;--sun:#ad834d;--hill-back:#405538;--hill-front:#34472e;--accent:#bfe2ae;--cta:#f2cc65;--on-cta:#223828;--sage:#314932;--gold:#50482d;--dock-bg:#203027}
*,*::before,*::after{box-sizing:border-box}
body{margin:0;font:16px/1.5 system-ui,sans-serif;background:var(--bg);color:var(--ink);overflow-wrap:break-word}
a{color:inherit;text-decoration:none}
button{font:inherit;cursor:pointer}
a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
[hidden]{display:none!important}
h1,h2,p{margin:0}
h1,h2,strong{line-height:1.13}
.wrap{width:min(calc(100% - 2rem),65rem);margin-inline:auto}
.skip{position:fixed;z-index:20;top:.5rem;left:.5rem;padding:.65rem;background:var(--panel);transform:translateY(-150%)}
.skip:focus{transform:none}
.header{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top)}
.bar{display:flex;align-items:center;justify-content:space-between;gap:.6rem;min-height:64px}
.brand{display:inline-flex;align-items:center;gap:.22rem;min-height:44px;font-size:1.55rem;font-weight:840;letter-spacing:-.075em;flex-shrink:0}
.brand img{margin-right:.28rem;border-radius:.64rem;background:var(--sage)}
.brand span{color:var(--accent)}
.desktop-nav{display:flex;gap:.25rem}
.desktop-nav a{display:grid;place-items:center;min-height:44px;padding:0 .9rem;font-size:.9rem;font-weight:690;border-radius:999px}
.desktop-nav a[aria-current]{background:var(--sage);color:var(--accent)}
.theme{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--line);background:var(--panel);color:var(--ink);border-radius:50%;flex:none}
.theme svg{width:18px;height:18px}
.theme svg:last-child,[data-theme=dark] .theme svg:first-child{display:none}
[data-theme=dark] .theme svg:last-child{display:block}
.dock{display:none}
.screen-title{font-size:1.12rem;line-height:1.2;font-weight:770;letter-spacing:-.025em;min-width:0}
main.wrap{padding:1.3rem 0 1rem;outline:none}
.hero{display:flex;align-items:center;position:relative;isolation:isolate;overflow:hidden;min-height:370px;border-radius:1.75rem;background:var(--hero);color:var(--hi)}
.hero-copy{z-index:1;padding:2rem clamp(1.4rem,4vw,3rem);width:53%}
.hero .tagline{font-weight:850;font-size:clamp(2.9rem,6vw,5rem);letter-spacing:-.075em;line-height:.92;margin:.5rem 0 .75rem}
.hero-copy>p:last-child{color:var(--hm);max-width:25ch}
.eyebrow{font-size:.7rem;font-weight:810;letter-spacing:.085em;text-transform:uppercase;color:var(--accent)}
.hero .eyebrow{color:var(--hm)}
.sun{position:absolute;border-radius:50%;width:41%;aspect-ratio:1;background:var(--sun);right:6%;top:8%;z-index:-2}
.hills{position:absolute;inset:auto 0 0;width:100%;height:66%;z-index:-1}
.herd{position:absolute;right:0;bottom:0;width:56%;height:auto;max-height:100%;object-fit:contain;object-position:bottom right}
.choices{margin-top:1.15rem;scroll-margin-top:80px}
.choices h2{font-size:1.15rem;margin:0 0 .6rem}
.choice-grid,.items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}
.choice{display:grid;grid-template-columns:42px minmax(0,1fr) 20px;align-items:center;gap:.65rem;min-height:68px;padding:.62rem .8rem;border:1px solid var(--line);background:var(--panel);border-radius:1rem}
.tile-icon{display:grid;place-items:center;height:42px;border-radius:.72rem;background:var(--sage);color:var(--ink)}
.tile-icon.aqiqah{background:var(--gold)}
.choice strong,.choice small{display:block}
.choice small{font-size:.73rem;color:var(--muted);margin-top:.18rem}
.choice>svg{width:18px;color:var(--accent)}
.status{display:flex;align-items:center;gap:.5rem;font-size:.82rem;color:var(--muted);margin-top:.8rem;min-height:44px}
.status svg{width:18px;height:18px;color:var(--accent);flex:none}
.status a{display:grid;place-items:center;min-width:44px;min-height:44px;margin-left:auto;color:var(--accent);font-weight:750;text-decoration:underline;text-underline-offset:3px}
.intro{margin:0 0 .9rem}
.intro h1,.detail h1{font-size:clamp(1.9rem,4.5vw,3.4rem);letter-spacing:-.055em;margin:.15rem 0 .35rem}
.intro p:last-child,.detail-copy>p:not(.eyebrow):not(.status){color:var(--muted);font-size:.94rem}
.item{min-width:0;border-radius:1rem;background:var(--panel);border:1px solid var(--line);overflow:hidden}
.photo{position:relative;background:var(--sage);overflow:hidden}
.photo img{display:block;width:100%;height:auto;aspect-ratio:2/1;object-fit:cover}
.photo span{position:absolute;left:.5rem;bottom:.5rem;color:#fff;background:#17231cee;border-radius:999px;padding:.17rem .48rem;font-size:.65rem;font-weight:700}
.item-copy{padding:.66rem .8rem}
.item-copy h2{font-size:1.05rem;margin-bottom:.25rem}
.item-copy>span{display:flex;align-items:center;justify-content:space-between;gap:.25rem;font-size:.78rem;font-weight:650;color:var(--accent)}
.item-copy svg{width:16px;height:16px;flex:none}
.return{grid-column:1/-1;display:inline-flex;align-items:center;min-height:44px;color:var(--accent);justify-self:start;font-weight:720;font-size:.84rem}
.detail{display:grid;grid-template-columns:1.1fr 1fr;align-items:start;gap:0 1.2rem}
.detail .photo{border-radius:1rem}
.detail .status{margin-top:.35rem}
.detail details{margin-top:.7rem}
.details-copy,.info-list{max-width:42rem}
.info-list{display:grid;gap:.55rem}
details{border:1px solid var(--line);border-radius:.83rem;background:var(--panel)}
summary{display:flex;align-items:center;justify-content:space-between;gap:.6rem;list-style:none;min-height:47px;padding:.55rem .8rem;cursor:pointer;font-weight:720;font-size:.9rem}
summary::-webkit-details-marker{display:none}
summary::after{content:'+';flex:none;color:var(--accent);font-size:1.1rem}
details[open]>summary::after{content:'−'}
details p{padding:0 .8rem .75rem;font-size:.87rem;color:var(--muted)}
details .primary{margin:0 .8rem .8rem}
.primary{display:inline-flex;justify-content:center;align-items:center;gap:.55rem;min-height:48px;padding:.55rem 1rem;border-radius:999px;background:var(--cta);color:var(--on-cta);font-weight:730}
.primary svg{width:19px}
.footer{padding:.55rem 0 1rem;font-size:.75rem;color:var(--muted)}
@media(hover:hover){.choice:hover,.item:hover,.theme:hover{border-color:var(--accent)}.desktop-nav a:hover{background:var(--sage)}}
@media(max-width:720px){
  body{padding-bottom:calc(67px + env(safe-area-inset-bottom))}
  .desktop-nav{display:none}.bar{min-height:57px}
  .screen-title{display:block;font-weight:720;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.86rem}
  .wrap{width:auto;margin-inline:max(14px,env(safe-area-inset-left)) max(14px,env(safe-area-inset-right))}
  .brand{font-size:1.35rem}.brand img{width:28px;height:28px}
  main.wrap{padding:.68rem 0 .5rem}.footer{display:none}
  .hero{min-height:216px;border-radius:1.2rem;align-items:flex-start}
  .hero-copy{padding:1.03rem .85rem .9rem;width:63%}
  .hero .tagline{font-size:clamp(2rem,8.65vw,3.6rem);margin:.48rem 0 .5rem}
  .hero .eyebrow{font-size:.62rem;letter-spacing:.04em}
  .hero-copy>p:last-child{font-size:.82rem;line-height:1.35;max-width:20ch}
  .herd{width:58%;bottom:0;right:-5%}
  .sun{right:0;top:auto;bottom:6%;width:53%}
  .choices{margin-top:.9rem}.choices h2{font-size:1rem}
  .choice-grid,.items{gap:.5rem}
  .choice{grid-template-columns:32px minmax(0,1fr);gap:.4rem;min-height:57px;padding:.45rem;border-radius:.75rem}
  .choice strong{font-size:.87rem}.choice small{font-size:.68rem}
  .choice>svg{display:none}.tile-icon{height:33px;border-radius:.52rem}.tile-icon svg{width:19px}
  .intro{margin:.25rem 0 .68rem}.intro p:last-child{font-size:.87rem}
  .item-copy{padding:.58rem .55rem}.item-copy h2{font-size:.91rem}
  .item-copy>span{font-size:.72rem}
  .photo img{aspect-ratio:1.4}.detail .photo img{aspect-ratio:2.2}
  .detail{grid-template-columns:1fr;gap:.43rem}
  .detail h1{margin:.1rem 0 .35rem}.detail .status{min-height:30px}
  .detail .primary,.info-list .primary{justify-content:center;width:100%}
  .info-list .primary{width:calc(100% - 1.6rem)}
  .dock{position:fixed;z-index:8;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));inset:auto 0 0;padding:.28rem max(.5rem,env(safe-area-inset-right)) calc(.22rem + env(safe-area-inset-bottom)) max(.5rem,env(safe-area-inset-left));border-top:1px solid var(--line);background:var(--dock-bg);box-shadow:0 -4px 24px #18291912}
  .dock a{min-height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1rem;color:var(--muted);font-size:.68rem;font-weight:650;text-align:center}
  .nav-icon{display:grid;place-items:center;min-width:46px;height:28px;border-radius:999px}
  .dock a[aria-current]{color:var(--accent);font-weight:810}.dock a[aria-current] .nav-icon{background:var(--sage)}
}
@media(min-width:460px) and (max-width:720px){.hero{min-height:258px}.hero-copy{padding:1.2rem}.herd{right:-1%;width:55%}.choice{grid-template-columns:42px 1fr 20px;padding:.6rem}.choice>svg{display:block}}
@media(prefers-reduced-motion:no-preference){a,button{transition:background-color .15s,color .15s,border-color .15s}a:active,button:active{opacity:.78}}
.hero .tagline{line-height:.92}
.lead{color:var(--muted);font-size:.93rem}
.section-bar{display:flex;align-items:center;justify-content:space-between;gap:.65rem;min-height:28px}
.catalog>.lead{margin:.22rem 0 .7rem}
.count{border:1px solid var(--line);border-radius:20px;padding:.17rem .55rem;color:var(--muted);font-size:.72rem;font-weight:690;white-space:nowrap}
.guide{display:grid;grid-template-columns:41px minmax(0,1fr) 22px;gap:.65rem;align-items:center;padding:.55rem .65rem;margin-top:.6rem;border:1px solid var(--line);border-radius:.83rem;background:var(--panel);max-width:36rem}
.guide strong,.guide small{display:block}
.guide small{font-size:.72rem;color:var(--muted);margin:.18rem 0 0}
.guide>svg{width:17px;color:var(--accent)}
.contact{display:flex;align-items:center;flex-wrap:wrap;gap:.55rem;padding:.55rem .65rem;background:var(--sage);border:1px solid var(--line);border-radius:.83rem;margin-top:.65rem}
.contact-icon{display:grid;place-items:center;width:36px;height:36px;background:var(--panel);color:var(--accent);border-radius:.64rem;flex:none}
.contact-icon svg{width:18px}
.contact>div{flex:1;min-width:0}
.contact strong,.contact div span{display:block}
.contact strong{font-size:.88rem}
.contact div span{font-size:.75rem;color:var(--muted);margin-top:.16rem}
.contact .primary{margin:0}
.spec-list{list-style:none;padding:0;margin:.55rem 0 0;border:1px solid var(--line);border-radius:.83rem;background:var(--panel)}
.spec-list li{display:grid;grid-template-columns:17px minmax(0,1fr) auto;align-items:center;gap:.42rem;padding:.38rem .62rem;min-height:36px;font-size:.79rem}
.spec-list li+li{border-top:1px solid var(--line)}
.spec-list li svg{width:15px;height:15px;color:var(--accent)}
.spec-list li span{color:var(--muted)}
.info-layout{max-width:42rem}.info-list{margin-top:.65rem}
.detail .eyebrow{margin-bottom:.24rem}
@media(max-width:720px){.guide{max-width:none}.guide .tile-icon{width:36px;height:36px}.guide{grid-template-columns:36px minmax(0,1fr) 19px}.screen-title{font-size:.94rem}.detail .contact{margin-top:.52rem}.detail details{margin-top:.52rem}.detail .photo img{aspect-ratio:2.5}.return{min-height:44px}}
/* Catalogue, buyer timeline and demo contact */
.catalog .items{grid-template-columns:repeat(4,minmax(0,1fr))}
.catalog .photo img{aspect-ratio:1.65;object-position:center 43%}
.detail .photo img{max-height:530px;aspect-ratio:1.18;object-position:center 41%}
.items .item-copy{display:grid;align-content:start;gap:.3rem}
.items .item-copy h2{margin:0}
.item-measure,.market-note{font-size:.72rem;color:var(--muted);font-weight:660}
.market-note{margin:.15rem 0 .6rem}
.card-price,.product-price{color:var(--accent);font-weight:820;letter-spacing:-.025em;line-height:1.2}
.card-price span,.product-price span{color:var(--muted);font-size:.66em;font-weight:640;white-space:nowrap}
.product-price{font-size:clamp(1.55rem,5.5vw,2.5rem);margin:.35rem 0 .42rem}
.filters{display:flex;gap:.4rem;flex-wrap:wrap;margin:0 0 .65rem}
.filters button{min-height:44px;padding:.35rem .75rem;border:1px solid var(--line);color:var(--ink);background:var(--panel);border-radius:1.2rem;font-size:.8rem;font-weight:720}
.filters button[aria-pressed=true]{background:var(--sage);border-color:var(--accent);color:var(--accent)}
.timeline-title{font-size:1.29rem;margin:.25rem 0 .55rem}
.timeline{list-style:none;padding:0;margin:0;border:1px solid var(--line);background:var(--panel);border-radius:.9rem}
.timeline li{display:grid;grid-template-columns:32px minmax(0,1fr);align-items:start;gap:.58rem;position:relative;padding:.52rem .65rem}
.timeline li:not(:last-child)::after{content:'';position:absolute;left:calc(.65rem + 15px);top:2.35rem;bottom:-.55rem;width:1px;background:var(--line)}
.step-num{width:32px;height:32px;border-radius:11px;display:grid;place-items:center;background:var(--sage);color:var(--accent);font-size:.74rem;font-weight:790}
.timeline h3{font-size:.89rem;margin:0 0 .12rem;line-height:1.25}
.timeline p,.order-note p{font-size:.79rem;color:var(--muted);line-height:1.38}
.order-note,.product-action{display:grid;justify-items:start;gap:.28rem;margin-top:.65rem}
.product-action small{color:var(--muted);font-size:.71rem}
.contact-btn,.chat-inner .primary{border:0}
.chat-dialog{width:min(calc(100% - 2rem),27rem);max-height:calc(100% - 2rem);padding:0;border:1px solid var(--line);border-radius:1.25rem;background:var(--panel);color:var(--ink)}
.chat-dialog::backdrop{background:#122217a1}
.chat-inner{position:relative;display:grid;gap:.66rem;padding:1rem}
.chat-inner h2{font-size:1.24rem}.chat-inner p{color:var(--muted);font-size:.9rem}
.dialog-x{position:absolute;right:.5rem;top:.5rem;width:44px;height:44px;border:1px solid var(--line);border-radius:50%;background:var(--panel);color:var(--ink);font-size:1.5rem}
.sources{margin:0 .8rem .65rem;padding-left:1.1rem;font-size:.78rem;color:var(--accent)}
.sources a{text-decoration:underline;display:inline-flex;min-height:32px;align-items:center}
.footer{display:flex;justify-content:space-between;gap:.5rem}
@media(max-width:950px){.catalog .items{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:720px){
.catalog .items{grid-template-columns:repeat(2,minmax(0,1fr))}
.catalog .photo img{aspect-ratio:1.65}
.detail .photo img{aspect-ratio:1.8}
.items .item-copy{gap:.23rem}
.card-price{font-size:.95rem}
.footer{display:none}
.product-action .primary,.order-note .primary{width:100%}
.chat-dialog{margin:auto 0 0;width:100%;max-width:none;border-radius:1.25rem 1.25rem 0 0}
.screen-title{white-space:normal;overflow:visible;line-height:1.12;text-align:center}
.chat-inner{padding-bottom:max(1rem,env(safe-area-inset-bottom))}
}
@media(prefers-reduced-motion:no-preference){.chat-dialog[open]{animation:sheet-enter .19s ease-out}@keyframes sheet-enter{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}}
/* Browse animals or services without a duplicate page header. */
.sr-only{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.no-header{padding-bottom:calc(69px + env(safe-area-inset-bottom))}
.no-header main.wrap{padding-top:max(.65rem,env(safe-area-inset-top))}
.section-switch{display:flex;gap:.25rem;padding:.24rem;background:var(--panel);border:1px solid var(--line);border-radius:.95rem;margin-bottom:.72rem}
.section-switch a{display:grid;place-items:center;flex:1;min-height:44px;padding:.25rem .75rem;border-radius:.7rem;font-size:.88rem;font-weight:730;color:var(--muted)}
.section-switch a[aria-current]{background:var(--sage);color:var(--accent)}
.home-row{margin:.86rem 0 0}
.home-row h2,.home-title h2{margin:0 0 .45rem;font-size:1.03rem}
.home-title{display:flex;align-items:center;justify-content:space-between;gap:.55rem}
.home-title a{display:inline-flex;align-items:center;gap:.25rem;min-height:44px;font-size:.76rem;color:var(--accent);font-weight:780;white-space:nowrap}
.home-title a svg{width:15px;height:15px}
.home-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}
.route-tile{display:grid;grid-template-columns:34px minmax(0,1fr) 16px;gap:.45rem;align-items:center;min-height:58px;padding:.43rem .52rem;border:1px solid var(--line);border-radius:.82rem;background:var(--panel)}
.route-tile .tile-icon{height:34px}
.route-tile strong,.route-tile small{display:block}
.route-tile strong{font-size:.9rem}
.route-tile small{font-size:.72rem;color:var(--muted);margin:.12rem 0 0}
.route-tile>svg{width:16px;color:var(--accent)}
.home-items .photo img{aspect-ratio:2.05;object-position:center 42%}
.home-items{max-width:44rem}
.inline-service{display:inline-flex;align-items:center;gap:.35rem;min-height:44px;margin-top:.25rem;font-size:.82rem;color:var(--accent);font-weight:720}
.inline-service svg{width:18px;flex:none}
.handover-grid{display:grid;gap:.42rem;margin-top:.65rem}
.handover{display:grid;grid-template-columns:23px 1fr;gap:.5rem;align-items:start;padding:.6rem .65rem;border:1px solid var(--line);border-radius:.75rem;background:var(--panel);scroll-margin-top:75px}
.handover>svg{color:var(--accent)}
.handover h3{margin:0;font-size:.87rem}.handover p{font-size:.8rem;color:var(--muted);line-height:1.37;margin:.15rem 0 0}
.handover-choice{display:flex;gap:.4rem;flex-wrap:wrap;border:0;margin:0;padding:0}
.handover-choice legend{font-weight:680;font-size:.83rem;padding-bottom:.25rem}
.handover-choice label{display:flex;align-items:center;gap:.3rem;min-height:44px;padding:.15rem .58rem;border:1px solid var(--line);border-radius:.65rem;font-size:.82rem}
.handover-choice label:has(:checked){background:var(--sage);border-color:var(--accent)}
.dock,.no-header .dock{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(min-width:721px){
.no-header .dock{position:fixed;z-index:8;display:grid;inset:auto 50% 1rem auto;transform:translateX(50%);min-width:290px;background:var(--dock-bg);border:1px solid var(--line);border-radius:1.2rem;box-shadow:0 8px 25px #16251e28}
.no-header .dock a{display:grid;justify-items:center;gap:.15rem;align-content:center;min-height:55px;padding:.38rem .6rem;font-size:.76rem;color:var(--muted)}
.no-header .dock a[aria-current]{color:var(--accent);font-weight:800}
.no-header .dock .nav-icon{display:grid;place-items:center;width:42px;height:25px;border-radius:999px}
.no-header .dock a[aria-current] .nav-icon{background:var(--sage)}
}
@media(max-width:720px){
.route-tile{grid-template-columns:32px minmax(0,1fr);gap:.4rem}
.route-tile>svg{display:none}
.route-tile small{font-size:.68rem}
.home-row{margin-top:.75rem}
.home-title a,.home-title h2{margin:0}
.home-items .photo img{aspect-ratio:2.1}
.detail .photo img{aspect-ratio:1.66}
}
.package-items .photo img,.package-detail .photo img{object-position:center 66%}
`;
