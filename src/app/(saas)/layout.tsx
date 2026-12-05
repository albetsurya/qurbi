import Link from "next/link";
import { AccountAction } from "@/components/saas/workspace";
import StudioNav from "@/components/saas/studio-nav";
import ThemeSwitch from "@/components/saas/theme-switch";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="q-frame">
    <header className="q-header">
      <div className="container-app q-header-inner">
        <Link href="/" className="q-brand" aria-label="Qurbi, beranda"><span className="q-brand-mark"><img src="/brand/qubi.svg" alt="" width="30" height="30"/></span>qurbi<span className="q-brand-dot">.</span></Link>
        <nav className="q-desktop-links" aria-label="Navigasi utama"><Link href="/#layanan">Layanan</Link><Link href="/#paket">Paket</Link><Link href="/dashboard">Dashboard</Link></nav>
        <div className="q-header-actions"><ThemeSwitch/><AccountAction/></div>
      </div>
    </header>
    <main className="container-app q-main">{children}</main>
    <footer className="container-app q-footer"><span>Qurbi by ASK Studio</span><span>Setiap niat baik, lebih dekat.</span></footer>
    <StudioNav/>
  </div>;
}
