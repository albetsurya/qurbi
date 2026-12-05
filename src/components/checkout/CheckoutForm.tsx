"use client";

import { useRouter } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useEffect, useState, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleExclamation, faLock, faPlus, faShieldHalved, faSpinner, faTrash, faWifi } from "@fortawesome/free-solid-svg-icons";
import { checkoutSchema, type CheckoutInput } from "@/lib/validators/checkout";
import { useCreateOrder } from "@/lib/queries/orders";
import { useUIStore } from "@/stores/ui-store";
import { useQuery } from "@tanstack/react-query";
import { DEFAULT_DEPOSIT_PERCENT, paymentAmounts } from "@/lib/payment-policy";
import type { CartItem } from "@/hooks/useCart";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import PaymentMethodSelector from "./PaymentMethodSelector";

const DELIVERY_OPTIONS = [
  { value: "DELIVERY", label: "Diantar ke lokasi" },
  { value: "PICKUP", label: "Ambil di kandang" },
  { value: "SLAUGHTER", label: "Sembelih & masak, ambil daging" },
] as const;

export default function CheckoutForm({ items, totalPrice, onSuccess }: {
  items: CartItem[]; totalPrice: number; onSuccess: () => void;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const setLastOrderPhone = useUIStore((s) => s.setLastOrderPhone);
  const [isOnline,setOnline]=useState(true);
  useEffect(()=>{const update=()=>setOnline(navigator.onLine);update();window.addEventListener("online",update);window.addEventListener("offline",update);return ()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update)}},[]);
  const config=useQuery({queryKey:["config"],queryFn:async()=>{const r=await fetch("/api/config",{cache:"no-store"});if(!r.ok)throw new Error("Konfigurasi tidak tersedia");return r.json() as Promise<{depositEnabled:boolean;depositPercent:number}>}});
  const checkoutKey=useRef<string|null>(null);
  const createOrder = useCreateOrder();

  const { register, handleSubmit, watch, setValue, control, formState: { errors } } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      purpose: items.every(i=>i.purpose==="AQIQAH"||i.purpose==="BOTH")&&items.some(i=>i.purpose==="AQIQAH")?"AQIQAH":"QURBAN",
      paymentPlan:"FULL",
      paymentMethod:"qris",
      guestName: session?.user?.name ?? "",
      guestPhone: session?.user?.phone ?? "",
      guestEmail: session?.user?.email ?? "",
      deliveryType: "DELIVERY",
      participants: [],
      items: items.map((i) => ({ livestockId: i.livestockId, quantity: i.quantity })),
    },
  });

  useEffect(() => {
    if (session?.user) {
      if (session.user.name) setValue("guestName", session.user.name);
      if (session.user.phone) setValue("guestPhone", session.user.phone);
      if (session.user.email) setValue("guestEmail", session.user.email);
    }
  }, [session, setValue]);

  const { fields, append, remove } = useFieldArray({ control, name: "participants" });
  const purpose=watch("purpose");
  const paymentPlan=watch("paymentPlan");
  const hasSapi = purpose==="QURBAN"&&items.length===1&&items[0].type==="SAPI"&&items[0].quantity===1;
  const dpPercent=config.data?.depositPercent??DEFAULT_DEPOSIT_PERCENT;
  const breakdown=Number.isSafeInteger(totalPrice)&&totalPrice>0?paymentAmounts(totalPrice,paymentPlan,dpPercent):{dueNow:0,remaining:0};

  const deliveryType = watch("deliveryType");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isSubmitting = createOrder.isPending;

  const onSubmit = async (values: CheckoutInput) => {
    setSubmitError(null);
    try {
      if(!isOnline)throw new Error("Sambungkan internet untuk membuat pesanan.");
      checkoutKey.current??=crypto.randomUUID();
      const result = await createOrder.mutateAsync({...values,checkoutKey:checkoutKey.current,participants:hasSapi?values.participants:[],aqiqahDetails:purpose==="AQIQAH"?values.aqiqahDetails:undefined});
      setLastOrderPhone(values.guestPhone);
      onSuccess();
      toast.success("Pesanan dibuat! Lanjutkan pembayaran.");
      router.push(`/pesanan/${result.id}`);
    } catch (e) {
      const message=e instanceof Error?e.message:"Checkout gagal. Coba lagi.";
      setSubmitError(message);toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {!isOnline && (
        <div role="alert" className="flex items-center gap-2 rounded-card bg-warning/10 p-3 text-xs font-medium text-warning">
          <FontAwesomeIcon icon={faWifi} className="h-4 w-4 shrink-0" />
          Kamu sedang offline. Keranjang tetap tersimpan. Sambungkan internet sebelum memesan.
        </div>
      )}

      {submitError && (
        <div role="alert" className="flex items-start gap-2 rounded-card bg-error/10 p-3 text-xs font-medium text-error">
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Pesanan belum berhasil dibuat</p>
            <p className="mt-0.5 opacity-90">{submitError}</p>
          </div>
        </div>
      )}

      <div aria-live="polite" className="sr-only">
        {isSubmitting ? "Sedang memproses pesanan..." : ""}
      </div>
      <div className="space-y-3 rounded-card bg-surface p-4 shadow-subtle">
        <h2 className="font-heading text-h3 font-semibold">Data Pemesan</h2>
        <Input label="Nama lengkap" placeholder="cth. Ahmad Fauzi" error={errors.guestName?.message} {...register("guestName")} />
        <Input label="Nomor WhatsApp" placeholder="08xxxxxxxxxx" error={errors.guestPhone?.message} {...register("guestPhone")} />
        <Input label="Email" type="email" placeholder="kamu@email.com" error={errors.guestEmail?.message} {...register("guestEmail")} />
      </div>

      <section className="space-y-3 rounded-card bg-surface p-4">
        <h2 className="font-heading font-bold">Jenis layanan</h2>
        <div className="grid grid-cols-2 gap-2">{(["QURBAN","AQIQAH"] as const).map(v=><button type="button" key={v} disabled={items.some(i=>i.purpose&&i.purpose!=="BOTH"&&i.purpose!==v)||v==="AQIQAH"&&items.some(i=>i.type==="SAPI")} onClick={()=>{setValue("purpose",v);if(v==="QURBAN")setValue("aqiqahDetails",undefined);else setValue("participants",[])}} aria-pressed={purpose===v} className={`min-h-12 rounded-control border text-sm font-bold disabled:opacity-40 ${purpose===v?"border-primary bg-accent text-primary":"border-primary/15"}`}>{v==="QURBAN"?"Qurban":"Aqiqah"}</button>)}</div>
      </section>
      {purpose==="AQIQAH"&&<section className="space-y-3 rounded-card bg-surface p-4"><h2 className="font-heading font-bold">Detail aqiqah</h2><Input label="Nama anak" error={errors.aqiqahDetails?.childName?.message} {...register("aqiqahDetails.childName")}/><Input label="Tanggal pelaksanaan" type="date" error={errors.aqiqahDetails?.eventDate?.message} {...register("aqiqahDetails.eventDate")}/><Input label="Jumlah porsi (opsional)" type="number" min={1} {...register("aqiqahDetails.portions",{setValueAs:v=>v===""?undefined:Number(v)})}/><Textarea label="Permintaan menu / kemasan" {...register("aqiqahDetails.menuNotes")}/><p className="text-xs text-ink-muted">Permintaan masakan dan porsi perlu dikonfirmasi admin. Harga hanya mencakup produk yang tercantum di katalog.</p></section>}
      {hasSapi && (
        <div className="space-y-3 rounded-card bg-surface p-4 shadow-subtle">
          <div>
            <h2 className="font-heading text-h3 font-semibold">Shohibul Qurban</h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Patungan 1 ekor sapi untuk maksimal 7 orang. Tambahkan nama tiap pequrban —
              namanya akan tercantum di laporan distribusi.
            </p>
          </div>
          {fields.length === 0 && (
            <p className="rounded-control bg-black/5 p-3 text-center text-xs text-ink-muted dark:bg-white/5">
              Belum ada nama pequrban. Tekan tombol di bawah untuk menambah.
            </p>
          )}
          <ol className="space-y-3">
            {fields.map((field, index) => (
              <li key={field.id} className="space-y-2 rounded-control border border-black/10 p-3 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-primary">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-[11px]">
                      {index + 1}
                    </span>
                    Pequrban {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label={`Hapus pequrban ${index + 1}`}
                    className="btn-press flex h-9 w-9 items-center justify-center rounded-control text-error hover:bg-error/10"
                  >
                    <FontAwesomeIcon icon={faTrash} className="h-4 w-4" />
                  </button>
                </div>
                <Input
                  label="Nama lengkap"
                  placeholder="cth. Budi Santoso"
                  error={errors.participants?.[index]?.name?.message}
                  {...register(`participants.${index}.name` as const)}
                />
                <Input
                  label="Bin/Binti — nama ayah (opsional)"
                  placeholder="cth. H. Ahmad (jadi: Budi Santoso bin H. Ahmad)"
                  error={errors.participants?.[index]?.binOf?.message}
                  {...register(`participants.${index}.binOf` as const)}
                />
              </li>
            ))}
          </ol>
          {typeof errors.participants?.message === "string" && (
            <p role="alert" className="text-xs text-error">{errors.participants.message}</p>
          )}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              fullWidth={false}
              onClick={() => append({ name: "" })}
              disabled={fields.length >= 7}
            >
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Tambah Nama
            </Button>
            <p className="text-xs font-medium text-ink-muted" role="status">
              {fields.length >= 7
                ? "Kuota penuh (7/7)"
                : `Tersisa ${7 - fields.length} dari 7 nama`}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-card bg-surface p-4 shadow-subtle">
        <h2 className="font-heading text-h3 font-semibold">Pengiriman</h2>
        <div className="grid gap-2">
          {DELIVERY_OPTIONS.map((o) => (
            <label key={o.value} className="flex h-11 cursor-pointer items-center gap-2 rounded-control border border-black/10 px-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5">
              <input type="radio" value={o.value} className="accent-primary" {...register("deliveryType")} />
              {o.label}
            </label>
          ))}
        </div>
        {deliveryType === "DELIVERY" && (
          <Textarea label="Alamat lengkap" placeholder="Jalan, nomor rumah, kelurahan, kota" error={errors.deliveryAddress?.message} {...register("deliveryAddress")} />
        )}
        <Input label="Tanggal pengiriman (opsional)" type="date" {...register("deliveryDate")} />
        <Textarea label="Catatan (opsional)" placeholder="cth. titip di satpam" {...register("notes")} />
      </div>

      <section className="space-y-3 rounded-card bg-surface p-4">
        <h2 className="font-heading font-bold">Cara pembayaran</h2>
        <label className="flex items-center justify-between gap-2 rounded-control border border-primary/15 p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-accent"><span><strong>Bayar lunas</strong><span className="block text-xs text-ink-muted">Selesaikan langsung</span></span><input type="radio" value="FULL" {...register("paymentPlan")} className="accent-primary"/></label>
        {config.data?.depositEnabled&&<label className="flex items-center justify-between gap-2 rounded-control border border-primary/15 p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-accent"><span><strong>DP {dpPercent}%</strong><span className="block text-xs text-ink-muted">Pelunasan sebelum jadwal atau maksimal 30 hari</span></span><input type="radio" value="DEPOSIT" {...register("paymentPlan")} className="accent-primary"/></label>}
        <div className="rounded-control bg-background p-3"><p className="text-xs text-ink-muted">Dibayar sekarang</p><p className="mt-1 text-xl font-extrabold text-primary">{formatCurrency(breakdown.dueNow)}</p>{paymentPlan==="DEPOSIT"&&<p className="mt-2 text-xs">Sisa pelunasan: <strong>{formatCurrency(breakdown.remaining)}</strong></p>}</div>
      </section>
      <PaymentMethodSelector value={watch("paymentMethod")} onChange={(v) => setValue("paymentMethod", v)} error={errors.paymentMethod?.message} />

      <Button type="submit" disabled={createOrder.isPending||!isOnline||!config.data} aria-busy={createOrder.isPending}>
        {createOrder.isPending ? (
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faSpinner} spin className="h-4 w-4" />
            Membuat pesanan & menyiapkan pembayaran...
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faLock} className="h-4 w-4" aria-hidden="true" />
            {`Bayar ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(breakdown.dueNow)}`}
          </span>
        )}
      </Button>
      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-ink-muted">
        <span className="inline-flex items-center gap-1 rounded-pill bg-surface px-2.5 py-1 shadow-subtle">
          <FontAwesomeIcon icon={faLock} className="h-3 w-3 text-success" />
          Pembayaran melalui DOKU
        </span>
        <span className="inline-flex items-center gap-1 rounded-pill bg-surface px-2.5 py-1 shadow-subtle">
          <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3 text-secondary" />
          Verifikasi pembayaran server
        </span>
      </div>
      <p className="text-center text-[11px] leading-relaxed text-ink-muted">
        Setelah membuat pesanan, lanjutkan pembayaran melalui tautan DOKU di detail pesanan.
        Status pesanan diperbarui otomatis via webhook.
      </p>
    </form>
  );
}

function formatCurrency(n:number){return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n)}
