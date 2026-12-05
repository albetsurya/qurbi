"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useProducts } from "@/lib/queries/products";
import ProductGrid from "@/components/product/ProductGrid";
import ProductFilter, { type ProductFilters } from "@/components/product/ProductFilter";
import EmptyState from "@/components/shared/EmptyState";
import { ProductGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";

function Products({search}:{search:URLSearchParams}) {
  const initialPurpose = search.get("purpose");
  const initialType = search.get("type");
  const [filters, setFilters] = useState<ProductFilters>({ sort: "newest", purpose: initialPurpose==="QURBAN"||initialPurpose==="AQIQAH"?initialPurpose:undefined, type: initialType==="SAPI"?initialType:undefined });
  const [keyword,setKeyword]=useState("");
  const [page,setPage]=useState(1);
  const params = {
    search: keyword.trim() || undefined,
    type: filters.type,
    purpose: filters.purpose,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    minWeight: filters.minWeight,
    sort: filters.sort,
    page,
    limit: 24,
  };
  const { data, isLoading, isError, refetch } = useProducts(params);

  return (
    <div className="container-app space-y-4 py-4">
      <h1 className="font-heading text-h1 font-semibold">Jelajahi pilihan</h1>
      <p className="text-sm text-ink-muted">Temukan pilihan hewan untuk qurban dan aqiqah.</p>
      <div className="flex gap-2 overflow-x-auto">{([["Semua",undefined],["Qurban","QURBAN"],["Aqiqah","AQIQAH"]] as const).map(([label,v])=><button key={label} onClick={()=>{setFilters(f=>({...f,purpose:v}));setPage(1)}} aria-pressed={filters.purpose===v} className={`min-h-11 rounded-full px-4 text-sm font-semibold ${filters.purpose===v?"bg-primary text-on-primary":"bg-surface"}`}>{label}</button>)}</div>
      <input className="min-h-12 w-full rounded-full border border-primary/15 bg-surface px-4 text-sm" type="search" aria-label="Cari produk" placeholder="Cari kambing, domba, sapi..." value={keyword} onChange={e=>{setKeyword(e.target.value);setPage(1)}}/><ProductFilter filters={filters} onChange={f=>{setFilters(f);setPage(1)}} resultCount={data?.total ?? 0} />

      {isLoading && <ProductGridSkeleton count={6} />}

      {isError && (
        <EmptyState
          icon={faMagnifyingGlass}
          title="Gagal memuat katalog"
          description="Periksa koneksi internetmu, lalu coba lagi."
          actionLabel="Coba Lagi"
          onAction={() => void refetch()}
        />
      )}

      {data && data.items.length === 0 && (
        <EmptyState
          icon={faMagnifyingGlass}
          title="Tidak ada hewan yang cocok"
          description="Coba longgarkan filter atau kata kunci pencarianmu."
        />
      )}

      {data && data.items.length > 0 && <ProductGrid items={data.items} />}{data&&data.totalPages>1&&<nav aria-label="Halaman katalog" className="flex items-center justify-center gap-4"><button className="rounded-full bg-surface px-4 py-2 disabled:opacity-40" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Sebelumnya</button><span className="text-sm">{page}/{data.totalPages}</span><button className="rounded-full bg-primary px-4 py-2 text-on-primary disabled:opacity-40" disabled={page===data.totalPages} onClick={()=>setPage(p=>p+1)}>Berikutnya</button></nav>}
    </div>
  );
}

function ProductsRoute(){const search=useSearchParams();return <Products key={search.toString()} search={new URLSearchParams(search.toString())}/>}
export default function ProdukPage(){return <Suspense fallback={<ProductGridSkeleton count={4}/>}><ProductsRoute/></Suspense>}
