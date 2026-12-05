import Link from "next/link";
import Icon, { type QurbiIcon } from "@/components/saas/studio-icons";
import { PLANS } from "@/lib/saas/policy";

const features: { icon: QurbiIcon; title: string; detail: string }[] = [
  { icon: "store", title: "Punya toko sendiri", detail: "Bagikan satu tautan katalog agar pelanggan bisa melihat pilihan dan memesan." },
  { icon: "wallet", title: "DP atau bayar penuh", detail: "Pembayaran masuk langsung ke rekening usaha. Kamu yang memverifikasi transfer." },
  { icon: "calendar", title: "Pesanan lebih rapi", detail: "Cek stok, jadwal, dan pelunasan dari satu dashboard." },
];

export default function Page() {
  return <div className="q-home">
    <section className="q-hero" aria-labelledby="q-home-title">
      <div className="q-hero-copy">
        <p className="q-kicker"><span/> Qurban & Aqiqah</p>
        <h1 id="q-home-title">Niat baik,<br/>lebih dekat<span>.</span></h1>
        <p className="q-hero-desc">Bikin toko online qurban dan aqiqah milikmu sendiri. Kelola katalog, pesanan, dan DP tanpa pindah aplikasi.</p>
        <div className="q-hero-actions"><Link className="q-cta" href="/dashboard">Mulai gratis 14 hari <Icon name="arrow"/></Link><Link className="q-subtle-link" href="#layanan">Lihat cara kerja</Link></div>
      </div>
      <div className="q-landscape" aria-hidden="true"><div className="q-sun"/><svg className="q-hills" viewBox="0 0 840 400" preserveAspectRatio="none"><path d="M0 302C170 254 240 108 382 133c130 23 199 136 458 97v170H0Z" fill="var(--q-hill-back)"/><path d="M0 350c210-101 306 52 485-37 167-83 232-29 355-84v171H0Z" fill="var(--q-hill-front)"/></svg></div>
      <img className="q-herd" src="/brand/qurbi-herd.webp" width="960" height="640" alt="Ilustrasi domba, kambing, dan sapi tersenyum" fetchPriority="high"/>
    </section>

    <section id="layanan" className="q-section" aria-labelledby="q-services-title">
      <div className="q-section-head"><div><p className="q-eyebrow">Untuk pemilik usaha</p><h2 id="q-services-title">Dari katalog sampai pelunasan</h2></div></div>
      <div className="q-pathways">
        <article className="q-path q-path-green"><div><p>01 / LAYANAN</p><h3>Qurban</h3><span>Kelola pilihan hewan dan jadwal.</span></div><span className="q-path-arrow"><Icon name="calendar"/></span></article>
        <article className="q-path q-path-honey"><div><p>02 / LAYANAN</p><h3>Aqiqah</h3><span>Terima pesanan dan atur tanggal.</span></div><span className="q-path-arrow"><Icon name="bag"/></span></article>
      </div>
      <div className="q-feature-grid">{features.map(({icon,title,detail}) => <article className="q-feature" key={title}><span className="q-feature-icon"><Icon name={icon}/></span><div><h3>{title}</h3><p>{detail}</p></div></article>)}</div>
    </section>

    <section id="paket" className="q-section" aria-labelledby="q-plan-title">
      <div className="q-section-head"><div><p className="q-eyebrow">Paket pilot</p><h2 id="q-plan-title">Mulai sesuai kebutuhan</h2></div><span className="q-trial">14 hari uji coba gratis</span></div>
      <p className="q-plan-intro">Qurbi tidak mengambil komisi pembayaran. Transfer mengikuti biaya bank masing-masing.</p>
      <div className="q-plan-grid">
        {Object.entries(PLANS).map(([name, plan]) => <article className="q-plan" key={name}>
          <h3>{name === "STARTER" ? "Starter" : "Business"}</h3>
          <p className="q-plan-price">Rp{plan.price.toLocaleString("id-ID")}<small> / 30 hari</small></p>
          <ul><li>1 toko dengan tautan sendiri</li><li>Hingga {plan.products} produk</li><li>Katalog, pesanan, DP dan pelunasan</li></ul>
          <Link className="q-cta q-cta-outline" href="/dashboard">Mulai uji coba <Icon name="arrow"/></Link>
        </article>)}
      </div>
    </section>
  </div>;
}
