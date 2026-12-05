import Link from "next/link";
import { AccountAction } from "@/components/saas/workspace";
export default function Layout({children}:{children:React.ReactNode}) {
 return <div className="min-h-screen"><header className="sticky top-0 z-20 border-b border-primary/10 bg-background/95 backdrop-blur"><div className="container-app flex h-16 items-center justify-between gap-3"><Link href="/" className="font-heading text-2xl font-extrabold tracking-tight text-primary">qurbi<span className="text-[#C38A26]">.</span></Link><div className="flex items-center gap-3 text-sm"><Link href="/dashboard" className="font-bold text-primary">Dashboard</Link><AccountAction/></div></div></header><main className="container-app py-5 md:py-8">{children}</main><footer className="container-app py-8 text-center text-xs text-ink-muted">Qurbi by ASK Studio · Setiap niat baik, lebih dekat.</footer></div>
}
