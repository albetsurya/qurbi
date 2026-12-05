import Header from "@/components/layout/Header";
import BottomNav from "@/components/layout/BottomNav";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-app border-black/5 bg-background pb-24 transition-colors duration-300 md:pb-4 dark:border-white/10">
      <Header />
      <main>{children}</main>
      <footer className="container-app py-8 text-center text-xs text-ink-muted">
        © 2026 Qurbi — Qurban & Aqiqah Online
      </footer>
      <BottomNav />
    </div>
  );
}
