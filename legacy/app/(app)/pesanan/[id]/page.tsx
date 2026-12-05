"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faClock, faCommentDots, faCopy, faDownload, faEye, faTruck, faUtensils, faHouse, faFlagCheckered, faCircleXmark, faVideo } from "@fortawesome/free-solid-svg-icons";
import apiClient from "@/lib/axios-client";
import { toast } from "sonner";
import { useOrderDetail } from "@/lib/queries/orders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buildNiatText, downloadCertificate } from "@/lib/certificate";
import { formatRupiah, formatDate, ORDER_STATUS_LABEL } from "@/lib/utils";

const TIMELINE = [
  { status: "PENDING", label: "Pesanan dibuat", icon: faClock },
  { status: "PAID", label: "Pembayaran diterima", icon: faCircleCheck },
  { status: "PROCESSING", label: "Hewan disiapkan", icon: faUtensils },
  { status: "DELIVERING", label: "Dalam perjalanan", icon: faTruck },
  { status: "DELIVERED", label: "Tiba di lokasi", icon: faHouse },
  { status: "COMPLETED", label: "Selesai", icon: faFlagCheckered },
] as const;

const STEPPER = ["Dibuat", "Dibayar", "Disiapkan", "Diantar", "Selesai"] as const;

const STEPPER_INDEX: Record<string, number> = {
  PENDING: 1,
  PAID: 2,
  PROCESSING: 2,
  DELIVERING: 3,
  DELIVERED: 4,
  COMPLETED: 5,
};

/** Extraksi nama shohibul qurban dari notes (format yang ditulis API saat checkout). */
function parseParticipants(notes: string | null): { names: string[]; cleanNotes: string | null } {
  if (!notes) return { names: [], cleanNotes: null };
  const match = notes.match(/Shohibul qurban \(\d+ orang\): (.+)/);
  const names = match ? match[1].split(",").map((s) => s.trim()).filter(Boolean) : [];
  const cleanNotes = notes.replace(/\n*\s*Shohibul qurban \(\d+ orang\): .+/, "").trim() || null;
  return { names, cleanNotes };
}

export default function PesananDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isLoading, isFetching, refetch } = useOrderDetail(id);

  const [paying,setPaying]=useState(false);
  useEffect(() => { document.title = "Detail Pesanan | Qurbi"; }, []);

  if (isLoading) return <p className="py-16 text-center text-sm text-ink-muted" role="status">Memuat detail pesanan...</p>;
  if (!order) return <div className="container-app py-16 text-center"><p className="mb-3 text-sm text-ink-muted">Pesanan tidak ditemukan atau akses belum terverifikasi.</p><Link href="/login" className="font-bold text-primary">Masuk dengan WhatsApp →</Link></div>;

  const activeIndex = TIMELINE.findIndex((t) => t.status === order.status);
  const cancelled = order.status === "CANCELLED";
  const pending = order.status === "PENDING";
  const legacy=parseParticipants(order.notes??null);
  const participantNames=order.participants?.length?order.participants.map(p=>p.binOf?`${p.name} (${p.binOf})`:p.name):legacy.names;
  const cleanNotes=legacy.cleanNotes;
  const paid=Number(order.amountPaid??0),total=Number(order.totalAmount);
  const currentPayment=order.payments?.find(p=>p.status==="PENDING"||p.status==="REVIEW");
  const payRemaining=async()=>{setPaying(true);try{const r=await apiClient.post<{data:{paymentUrl:string}}>("/doku/create",{orderNumber:order.orderNumber,paymentMethod:order.paymentMethod});if(r.data.data.paymentUrl)window.location.assign(r.data.data.paymentUrl);else toast.error("Link pembayaran belum tersedia")}catch(e){toast.error(e instanceof Error?e.message:"Pembayaran belum tersedia")}finally{setPaying(false);void refetch()}};
  const livestockImages = Array.isArray(order.livestock.images) ? order.livestock.images : [];
  const showDocs = !cancelled && ["PAID", "PROCESSING", "DELIVERING", "DELIVERED", "COMPLETED"].includes(order.status);
  const adminWa = process.env.NEXT_PUBLIC_ADMIN_WA;

  return (
    <div className="container-app space-y-4 py-4">
      <div className="rounded-card bg-surface p-4 shadow-subtle">
        <div className="flex items-center justify-between">
          <p className="font-heading text-h3 font-bold">{order.orderNumber}</p>
          <Badge variant={cancelled ? "error" : order.status === "PENDING" ? "warning" : "success"}>
            {pending&&paid>0?"DP diterima":ORDER_STATUS_LABEL[order.status]}
          </Badge>
        </div>
        <p className="mt-1 text-sm">{order.items?.map(i=>`${i.name} × ${i.quantity}`).join(", ")||`${order.livestock.name} × ${order.quantity}`}</p>
        <p className="mt-1 text-xs text-ink-muted">{formatDate(order.createdAt)}</p>
        <p className="mt-2 font-heading text-h2 font-bold text-primary">{formatRupiah(order.totalAmount)}</p>
      </div>

      <section className="space-y-3 rounded-card bg-surface p-4"><h2 className="font-heading font-bold">Pembayaran</h2><div className="flex justify-between text-sm"><span>Sudah dibayar</span><strong>{formatRupiah(paid)}</strong></div><div className="h-2.5 rounded-full bg-accent"><div className="h-full rounded-full bg-primary" style={{width:`${Math.min(100,paid/total*100)}%`}}/></div><div className="flex justify-between text-sm"><span>Sisa pembayaran</span><strong className="text-primary">{formatRupiah(Math.max(0,total-paid))}</strong></div>{order.balanceDueAt&&pending&&<p className="text-xs text-ink-muted">Batas pelunasan {formatDate(order.balanceDueAt)}</p>}{order.payments?.map(p=><div key={p.id} className="flex justify-between gap-2 border-t border-primary/10 pt-2 text-xs"><span>{p.status==="PAID"?"Diterima":p.status==="REVIEW"?"Perlu konfirmasi admin":p.status==="EXPIRED"?"Kedaluwarsa":"Menunggu pembayaran"}</span><strong>{formatRupiah(p.amount)}</strong></div>)}</section>
      {order.aqiqahDetails&&<section className="rounded-card bg-surface p-4 text-sm"><h2 className="mb-2 font-bold">Detail aqiqah</h2><p>Nama anak: {order.aqiqahDetails.childName}</p><p>Jadwal: {order.aqiqahDetails.eventDate}</p>{order.aqiqahDetails.portions&&<p>Porsi: {order.aqiqahDetails.portions}</p>}{order.aqiqahDetails.menuNotes&&<p>Permintaan menu: {order.aqiqahDetails.menuNotes}</p>}</section>}
      {!cancelled && (
        <ol aria-label="Progres pesanan" className="flex items-start rounded-card bg-surface px-2 py-4 shadow-subtle">
          {STEPPER.map((label, i) => {
            const current = STEPPER_INDEX[order.status] ?? 0;
            const done = i < current;
            const isCurrent = i === current;
            return (
              <li key={label} className="flex min-w-0 flex-1 flex-col items-center" aria-current={isCurrent ? "step" : undefined}>
                <span className="flex w-full items-center" aria-hidden="true">
                  <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : done || isCurrent ? "bg-primary" : "bg-black/10 dark:bg-white/10"}`} />
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      done ? "bg-primary text-on-primary" : isCurrent ? "animate-dot-pulse bg-warning text-white" : "bg-black/10 text-ink-muted dark:bg-white/10"
                    }`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <span className={`h-0.5 flex-1 ${i === STEPPER.length - 1 ? "opacity-0" : done ? "bg-primary" : "bg-black/10 dark:bg-white/10"}`} />
                </span>
                <span className={`mt-1 text-center text-[10px] leading-tight ${done || isCurrent ? "font-semibold text-ink" : "text-ink-muted"}`}>
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {cancelled ? (
        <div className="flex items-center gap-2 rounded-card bg-error/10 p-4 text-sm text-error">
          <FontAwesomeIcon icon={faCircleXmark} className="h-5 w-5" /> Pesanan ini telah dibatalkan.
        </div>
      ) : (
        <ol className="space-y-0 rounded-card bg-surface p-4 shadow-subtle" aria-label="Timeline pesanan">
          {TIMELINE.map((step, i) => {
            const done = i < activeIndex || (activeIndex === -1 && order.status === "COMPLETED") || i <= (order.status === "COMPLETED" ? TIMELINE.length : activeIndex);
            const isDone = order.status === "COMPLETED" ? true : i <= activeIndex;
            const isCurrent = i === activeIndex && order.status !== "COMPLETED";
            return (
              <li key={step.status} className="relative flex gap-3 pb-5 last:pb-0">
                {i < TIMELINE.length - 1 && (
                  <span className={`absolute left-[15px] top-8 h-full w-0.5 ${isDone ? "bg-primary" : "bg-black/10"}`} aria-hidden="true" />
                )}
                <span className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-pill ${isDone ? "bg-primary text-on-primary" : "bg-black/5 text-ink-muted"} ${isCurrent ? "animate-dot-pulse" : ""}`}>
                  <FontAwesomeIcon icon={step.icon} className="h-3.5 w-3.5" />
                </span>
                <div className="pt-1">
                  <p className={`text-sm font-semibold ${isDone ? "text-ink" : "text-ink-muted"}`}>{step.label}</p>
                  {isCurrent && <p className="text-xs text-secondary">Sedang berjalan</p>}
                  {step.status === "PAID" && order.paidAt && isDone && (
                    <p className="text-xs text-ink-muted">{formatDate(order.paidAt)}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="space-y-1 rounded-card bg-surface p-4 text-sm shadow-subtle">
        <h2 className="mb-2 font-heading text-h3 font-semibold">Info Pengiriman</h2>
        <p><span className="text-ink-muted">Nama:</span> {order.guestName}</p>
        <p><span className="text-ink-muted">WhatsApp:</span> {order.guestPhone}</p>
        <p><span className="text-ink-muted">Metode:</span> {order.deliveryType}</p>
        {order.deliveryAddress && <p><span className="text-ink-muted">Alamat:</span> {order.deliveryAddress}</p>}
        {cleanNotes && <p><span className="text-ink-muted">Catatan:</span> {cleanNotes}</p>}
      </div>

      {participantNames.length > 0 && (
        <div className="rounded-card bg-surface p-4 shadow-subtle">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-heading text-h3 font-semibold">Shohibul Qurban</h2>
            <Badge variant="primary">{participantNames.length}/7 orang</Badge>
          </div>
          <ol className="divide-y divide-black/5 dark:divide-white/10">
            {participantNames.map((name, i) => (
              <li key={`${name}-${i}`} className="flex items-center gap-3 py-2 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span className="font-medium">{name}</span>
              </li>
            ))}
          </ol>
          {order.status==="COMPLETED"&&<NiatActions names={participantNames} orderNumber={order.orderNumber} date={formatDate(order.createdAt)} />}
        </div>
      )}

      {showDocs && (livestockImages.length > 0 || order.livestock.cctvUrl) && (
        <div className="space-y-2 rounded-card bg-surface p-4 shadow-subtle">
          <h2 className="font-heading text-h3 font-semibold">Dokumentasi Hewan</h2>
          <p className="text-xs text-ink-muted">Pantau kondisi hewan qurbanmu secara transparan.</p>
          <div className="flex gap-2">
            {livestockImages[0] && (
              <a href={livestockImages[0]} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button variant="outline" fullWidth={false} className="w-full">
                  <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
                  Lihat Foto Hewan
                </Button>
              </a>
            )}
            {order.livestock.cctvUrl && (
              <a href={order.livestock.cctvUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button variant="outline" fullWidth={false} className="w-full">
                  <FontAwesomeIcon icon={faVideo} className="h-3.5 w-3.5" />
                  Live CCTV
                </Button>
              </a>
            )}
          </div>
        </div>
      )}

      {pending && (
        <div className="space-y-3 rounded-card bg-warning/10 p-4 text-sm" role="status" aria-live="polite">
          <div className="flex items-start gap-2">
            <FontAwesomeIcon icon={faClock} className="mt-0.5 h-4 w-4 shrink-0 animate-dot-pulse text-warning" />
            <div>
              <p className="font-semibold">Menunggu pembayaran via DOKU</p>
              <p className="mt-0.5 text-xs opacity-90">
                Selesaikan pembayaran sebelum kedaluwarsa. Status diperbarui otomatis
                setelah webhook DOKU diterima — tidak perlu refresh manual, tapi kamu
                bisa cek ulang di bawah.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {currentPayment?.paymentUrl && (
              <a href={currentPayment.paymentUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button fullWidth={false} className="w-full">Bayar Sekarang</Button>
              </a>
            )}
            {!currentPayment&&paid>0&&paid<total&&<Button fullWidth={false} className="flex-1" disabled={paying} onClick={()=>void payRemaining()}>{paying?"Menyiapkan...":"Lunasi sekarang"}</Button>}
            {currentPayment&&!currentPayment.paymentUrl&&<p className="text-xs text-ink-muted">Link belum tersedia. Hubungi admin untuk konfirmasi tagihan.</p>}
            <Button
              variant="outline"
              fullWidth={false}
              onClick={async()=>{try{await apiClient.post("/doku/reconcile",{orderNumber:order.orderNumber});}catch(e){toast.error(e instanceof Error?e.message:"Belum dapat memeriksa pembayaran")}finally{void refetch()}}}
              disabled={isFetching||paying}
            >
              {isFetching ? "Mengecek..." : "Cek Status"}
            </Button>
          </div>
        </div>
      )}
      <Link href="/pesanan" className="block text-center text-xs font-semibold text-secondary">← Kembali ke Daftar Pesanan</Link>

      {adminWa && (
        <a
          href={`https://wa.me/${adminWa}?text=${encodeURIComponent(`Halo Admin Qurbi, saya ingin menanyakan status pesanan ${order.orderNumber}.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat WhatsApp admin tentang pesanan ini"
          className="btn-press fixed inset-x-0 bottom-36 z-40 mx-auto w-full max-w-app pointer-events-none"
        >
          <span className="container-app flex justify-end">
            <span className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-success text-white shadow-float">
              <FontAwesomeIcon icon={faCommentDots} className="h-5 w-5" />
            </span>
          </span>
        </a>
      )}
    </div>
  );
}

function NiatActions({ names, orderNumber, date }: { names: string[]; orderNumber: string; date: string }) {
  const [copied, setCopied] = useState(false);

  const copyNiat = async () => {
    try {
      await navigator.clipboard.writeText(buildNiatText(names, orderNumber));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard tidak tersedia
    }
  };

  return (
    <div className="mt-3 flex gap-2">
      <Button variant="outline" fullWidth={false} className="flex-1" onClick={copyNiat}>
        <FontAwesomeIcon icon={faCopy} className="h-3.5 w-3.5" />
        {copied ? "Niat Tersalin!" : "Salin Niat Qurban"}
      </Button>
      <Button
        variant="outline"
        fullWidth={false}
        className="flex-1"
        onClick={() => downloadCertificate({ names, orderNumber, date })}
      >
        <FontAwesomeIcon icon={faDownload} className="h-3.5 w-3.5" />
        Unduh Sertifikat
      </Button>
    </div>
  );
}
