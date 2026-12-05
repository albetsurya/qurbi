import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCalendarDays, faCircleCheck, faHeart, faLocationDot, faPeopleGroup, faWallet, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { depositEnabled } from "@/lib/payment-policy";
import HomeProducts from "@/components/product/HomeProducts";

export default function HomePage() {
  return (
    <div className="container-app space-y-6 pb-8 pt-4 md:space-y-9 md:pt-8">
      <section className="relative isolate overflow-hidden rounded-[28px] bg-[#DCE9CB] px-5 py-6 text-[#183E2D] md:px-10 md:py-10">
        <div className="absolute -right-10 -bottom-24 -z-10 size-64 rounded-full bg-[#C5D9A6] md:size-96" />
        <div className="absolute right-8 top-4 -z-10 size-14 rounded-full bg-[#F2CB65] opacity-70 md:right-32 md:size-24" />
        <div className="relative z-10 w-[64%] max-w-lg">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[.16em] md:text-xs">Assalamu'alaikum</p>
          <h1 className="font-heading text-[clamp(1.65rem,5vw,3.5rem)] font-extrabold leading-[1.1] tracking-tight">Setiap niat baik, lebih dekat.</h1>
          <p className="mt-3 text-xs leading-relaxed text-[#35543C] md:text-base">Qurban & aqiqah, lebih mudah direncanakan. Pilih layanan dan bayar sesuai kebutuhanmu.</p>
          <Link href="/produk" className="btn-press mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#183E2D] px-4 text-xs font-bold text-white md:px-6 md:text-sm">Mulai niat baik <FontAwesomeIcon icon={faArrowRight} className="size-3"/></Link>
        </div>
        <Image src="/brand/qubi.svg" alt="Qubi, kambing kecil yang ramah" width={320} height={260} priority className="pointer-events-none absolute -bottom-1 -right-6 w-[47%] max-w-[360px] md:right-8 md:bottom-2"/>
      </section>
      <section aria-labelledby="services">
        <div className="mb-3 flex items-center justify-between"><h2 id="services" className="section-title">Pilih layanan</h2><Link href="/produk" className="text-xs font-bold text-primary">Lihat katalog <span aria-hidden>→</span></Link></div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            {href:"/produk?purpose=QURBAN", title:"Qurban", sub:"Untuk niat ibadahmu", icon:"goat" as const, tone:"bg-[#183E2D] text-white"},
            {href:"/produk?purpose=AQIQAH", title:"Aqiqah", sub:"Sambut rasa syukur", icon:faHeart, tone:"bg-[#F2CB65] text-[#183E2D]"},
            {href:"/produk?purpose=QURBAN&type=SAPI", title:"Patungan", sub:"Satu sapi, bersama", icon:faPeopleGroup, tone:"bg-[#E0EAD4] text-[#183E2D]"},
            {href:"/tagihan", title:"DP & pelunasan", sub:"Rencanakan pembayaran", icon:faWallet, tone:"bg-[#F0E7D4] text-[#594025]"},
          ] .map(s => <Link key={s.title} href={s.href} className={`btn-press relative flex min-h-[118px] flex-col justify-between overflow-hidden rounded-[22px] p-4 ${s.tone}`}>
            {s.icon==="goat"?<Image src="/brand/qubi.svg" alt="" width={64} height={52} className="absolute -right-1 -top-1 w-20 rotate-6"/>:<FontAwesomeIcon icon={s.icon as typeof faHeart} className="size-6 opacity-85"/>}
            <div className="relative mt-5"><h3 className="font-heading text-sm font-extrabold md:text-base">{s.title}</h3><p className="mt-0.5 text-[11px] opacity-85">{s.sub}</p></div>
            <FontAwesomeIcon icon={faArrowRight} className="absolute right-3 bottom-3 size-3 opacity-70"/>
          </Link>)}
        </div>
      </section>
      <section className="flex items-center gap-3 rounded-[22px] border border-primary/10 bg-surface p-4 md:p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#E8EDDE] text-[#183E2D]"><FontAwesomeIcon icon={faWallet} className="size-5"/></span>
        <div className="min-w-0 flex-1"><h2 className="font-heading text-sm font-extrabold md:text-base">{depositEnabled()?"Pesan dulu, lunasi kemudian.":"Kelola pembayaran dengan mudah."}</h2><p className="mt-1 text-xs text-ink-muted">{depositEnabled()?"Pilih pembayaran penuh atau DP saat checkout.":"Pantau status pembayaran dan pelunasan pesananmu."}</p></div>
        <Link href="/produk" aria-label="Pilih layanan dengan DP" className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><FontAwesomeIcon icon={faArrowRight} className="size-4"/></Link>
      </section>
      <HomeProducts />
      <section className="rounded-[24px] bg-surface p-5">
        <h2 className="section-title">Lebih tenang bersama Qurbi</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[[faShieldHalved,"Informasi transparan","Lihat spesifikasi dan asal peternak."],[faCalendarDays,"Rencana lebih fleksibel","Atur jadwal dan metode pembayaran."],[faLocationDot,"Pantau pesanan","Lihat status layanan hingga selesai."]].map(([icon,title,desc])=><div key={String(title)} className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary"><FontAwesomeIcon icon={icon as typeof faCircleCheck} className="size-4"/></span><div><p className="text-sm font-bold">{String(title)}</p><p className="mt-1 text-xs text-ink-muted">{String(desc)}</p></div></div>)}
        </div>
      </section>
    </div>
  );
}
