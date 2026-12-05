"use client";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useMyOrders } from "@/lib/queries/orders";
import { Badge } from "@/components/ui/badge";
import { formatRupiah,formatDate,ORDER_STATUS_LABEL } from "@/lib/utils";
export default function PesananPage(){
 const {data:session,status}=useSession();
 const {data:orders,isLoading,isError,refetch}=useMyOrders(status==="loading"?undefined:session?.user?.id??"guest");
 return <div className="container-app space-y-4 py-5">
 <h1 className="section-title">Pesanan saya</h1><p className="text-sm text-ink-muted">Pantau qurban dan aqiqah dari pemesanan hingga selesai.</p>
 {!session?.user&&status!=="loading"&&<div className="flex items-center gap-3 rounded-card bg-accent p-4"><div className="flex-1 text-sm"><strong>Pesanan perangkat ini</strong><p className="mt-1 text-xs text-ink-muted">Masuk dengan WhatsApp terverifikasi untuk melihat pesanan di perangkat lain.</p></div><Link href="/login" className="rounded-full bg-primary px-4 py-3 text-xs font-bold text-on-primary">Masuk</Link></div>}
 {isLoading||status==="loading"?<p role="status" className="p-8 text-center text-sm text-ink-muted">Memuat pesanan...</p>:isError?<p className="rounded-card bg-surface p-4 text-sm">Gagal memuat pesanan. <button onClick={()=>void refetch()} className="font-bold text-primary">Coba lagi</button></p>:!orders?.length?<div className="flex flex-col items-center gap-3 rounded-card bg-surface p-8 text-center"><Image src="/brand/qubi.svg" alt="" width={140} height={114}/><h2 className="font-bold">Belum ada pesanan</h2><p className="text-xs text-ink-muted">Yuk, mulai niat baikmu.</p><Link href="/produk" className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-on-primary">Jelajahi layanan</Link></div>:<div className="grid gap-3 md:grid-cols-2">{orders.map(o=><Link key={o.id} href={`/pesanan/${o.id}`} className="btn-press space-y-3 rounded-card border border-primary/10 bg-surface p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-bold">{o.orderNumber}</p><Badge variant={o.status==="CANCELLED"?"error":o.status==="PENDING"?"warning":"success"}>{o.status==="PENDING"&&Number(o.amountPaid)>0?"DP diterima":ORDER_STATUS_LABEL[o.status]}</Badge></div><div><p className="text-xs font-bold uppercase tracking-wide text-secondary">{o.purpose==="AQIQAH"?"Aqiqah":"Qurban"}</p><p className="mt-1 font-bold">{o.items?.map(i=>`${i.name} × ${i.quantity}`).join(", ")||o.livestock.name}</p></div><div className="flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 pt-3 text-xs"><span className="text-ink-muted">{formatDate(o.createdAt)}</span><strong className="text-primary">{formatRupiah(o.totalAmount)}</strong></div></Link>)}</div>}
 </div>
}
