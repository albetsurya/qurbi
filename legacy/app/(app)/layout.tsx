import Header from "@/components/layout/Header";
import BottomNav from "@/components/layout/BottomNav";
import InstallPrompt from "@/components/layout/InstallPrompt";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-app border-black/5 bg-background pb-24 md:pb-4 dark:border-white/10">
      <Header />
      <main>{children}</main>
      <BottomNav />
      <InstallPrompt />
    </div>
  );
}
