"use client";
import Link from "next/link";
import { useState } from "react";
import { useProducts } from "@/lib/queries/products";
import ProductGrid from "./ProductGrid";
import { ProductGridSkeleton } from "@/components/shared/LoadingSkeleton";
export default function HomeProducts() {
 const [purpose,setPurpose] = useState<"QURBAN"|"AQIQAH"|undefined>();
 const {data,isLoading,isError,refetch} = useProducts({purpose,sort:"newest",page:1,limit:4});
 return <section aria-labelledby="featured" className="space-y-3"><div className="flex items-center justify-between"><h2 id="featured" className="section-title">Pilihan untukmu</h2><Link href={purpose? `/produk?purpose=${purpose}`:"/produk"} className="text-xs font-bold text-primary">Semua →</Link></div>
 <div className="flex gap-2 overflow-x-auto pb-1">{([["Semua",undefined],["Qurban","QURBAN"],["Aqiqah","AQIQAH"]] as const).map(([label,v])=><button key={label} type="button" aria-pressed={purpose===v} onClick={()=>setPurpose(v)} className={`min-h-10 shrink-0 rounded-full px-4 text-xs font-bold ${purpose===v?"bg-primary text-on-primary":"border border-primary/15 bg-surface text-ink-muted"}`}>{label}</button>)}</div>
 {isLoading?<ProductGridSkeleton count={4}/>:isError?<div className="rounded-card border border-primary/10 bg-surface p-4 text-sm text-ink-muted">Katalog belum dapat dimuat. <button onClick={()=>void refetch()} className="font-bold text-primary">Coba lagi</button></div>:data?.items.length?<ProductGrid items={data.items}/>:<p className="rounded-card bg-surface p-4 text-sm text-ink-muted">Belum ada pilihan tersedia.</p>}</section>;
}
