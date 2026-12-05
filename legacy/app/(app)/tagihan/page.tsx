"use client";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import {useMyOrders} from "@/lib/queries/orders";
import {formatRupiah,formatDate} from "@/lib/utils";
export default function Tagihan(){
 const {data:session,status}=useSession();
 const {data,isLoading,isError,refetch}=useMyOrders(status==="loading"?undefined:session?.user?.id??"guest");
 const pending=data?.filter(o=>o.status==="PENDING"&&Number(o.totalAmount)>Number(o.amountPaid??0))??[];
 const remaining=pending.reduce((sum,o)=>sum+Number(o.totalAmount)-Number(o.amountPaid??0),0);
 return <div className="container-app space-y-4 py-5"><h1 className="section-title">Tagihan</h1><p className="text-sm text-ink-muted">Kelola DP, pelunasan, dan riwayat pembayaran.</p>
 <section className="relative overflow-hidden rounded-[24px] bg-[#183E2D] p-5 text-white"><div className="w-[65%]"><p className="text-sm text-[#DCE9CB]">Total belum lunas</p><p className="mt-2 text-2xl font-extrabold">{formatRupiah(remaining)}</p><p className="mt-3 text-xs text-[#DCE9CB]">{pending.length} pesanan menunggu pembayaran</p></div><Image src="/brand/qubi.svg" alt="" width={155} height={126} className="absolute -bottom-2 -right-4 w-[38%] max-w-[155px]"/></section>
 {!session?.user&&<Link className="block rounded-card bg-accent p-4 text-sm font-semibold text-primary" href="/login">Masuk untuk melihat tagihan di perangkat lain →</Link>}
 {status==="loading"||isLoading?<p role="status" className="text-sm text-ink-muted">Memuat tagihan...</p>:isError?<button onClick={()=>void refetch()} className="rounded-card bg-surface p-4 text-sm">Gagal memuat. Coba lagi.</button>:!pending.length?<div className="rounded-card bg-surface p-6 text-center text-sm text-ink-muted">Tidak ada tagihan aktif.</div>:<div className="grid gap-3 md:grid-cols-2">{pending.map(o=>{const total=Number(o.totalAmount),paid=Number(o.amountPaid??0);return <Link href={`/pesanan/${o.id}`} key={o.id} className="space-y-3 rounded-card border border-primary/10 bg-surface p-4"><div className="flex items-center justify-between gap-2"><p className="text-xs font-bold">{o.orderNumber}</p><span className="text-xs font-bold text-primary">{Math.floor(paid/total*100)}% dibayar</span></div><p className="font-bold">{o.items?.map(i=>i.name).join(", ")||o.livestock.name}</p><div className="h-2 overflow-hidden rounded-full bg-accent"><div className="h-full rounded-full bg-primary" style={{width:`${Math.min(100,paid/total*100)}%`}}/></div><div className="flex justify-between text-xs text-ink-muted"><span>Dibayar {formatRupiah(paid)}</span><strong className="text-ink">{formatRupiah(total-paid)}</strong></div>{o.balanceDueAt&&<p className="text-xs text-ink-muted">Batas pelunasan {formatDate(o.balanceDueAt)}</p>}<p className="text-sm font-bold text-primary">Lihat pembayaran →</p></Link>})}</div>}
 <Link href="/pesanan" className="block rounded-card bg-surface p-4 text-sm font-bold text-primary">Lihat seluruh riwayat pesanan →</Link></div>
}
