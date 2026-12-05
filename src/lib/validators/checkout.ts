import { z } from "zod";

export const PAYMENT_METHODS = [
  "va_bca",
  "va_bri",
  "va_mandiri",
  "qris",
  "dana",
  "ovo",
  "shopeepay",
  "credit_card",
] as const;

export const checkoutSchema = z
  .object({
    checkoutKey: z.string().uuid().optional(),
    purpose: z.enum(["QURBAN","AQIQAH"]),
    paymentPlan: z.enum(["FULL","DEPOSIT"]),
    aqiqahDetails: z.object({childName:z.string().trim().min(1).max(100), eventDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/), menuNotes:z.string().max(400).optional(), portions:z.coerce.number().int().min(1).max(1000).optional()}).optional(),
    guestName: z.string().trim().min(3, "Nama lengkap minimal 3 karakter").max(100),
    guestPhone: z
      .string()
      .regex(/^08\d{8,11}$/, "Nomor WhatsApp tidak valid"),
    guestEmail: z.string().email("Email tidak valid").optional().or(z.literal("")),
    deliveryType: z.enum(["DELIVERY", "PICKUP", "SLAUGHTER"]),
    deliveryAddress: z.string().max(500).optional(),
    deliveryDate: z.string().optional(),
    notes: z.string().max(500).optional(),
    paymentMethod: z.enum(PAYMENT_METHODS),
    // Nama-nama shohibul qurban — wajib diisi manual saat patungan sapi (maks 7 orang).
    participants: z
      .array(
        z.object({
          name: z.string().min(3, "Nama pequrban minimal 3 karakter").max(100),
          binOf: z.string().max(100, "Nama ayah maksimal 100 karakter").optional(),
        })
      )
      .max(7, "Maksimal 7 pequrban (1 ekor sapi)")
      .optional(),
    items: z
      .array(
        z.object({
          livestockId: z.string().min(1),
          quantity: z.coerce.number().int().min(1, "Minimal 1 ekor").max(10, "Maksimal 10 per jenis"),
        })
      )
      .min(1, "Keranjang masih kosong").max(20),
  })
  .refine(data=>data.purpose!=="AQIQAH"||Boolean(data.aqiqahDetails),{message:"Lengkapi data aqiqah",path:["aqiqahDetails"]})
  .refine(data=>new Set(data.items.map(i=>i.livestockId)).size===data.items.length,{message:"Produk duplikat",path:["items"]})
  .refine(data=>!data.deliveryDate||(/^\d{4}-\d{2}-\d{2}$/.test(data.deliveryDate)&&Number.isFinite(Date.parse(data.deliveryDate))),{message:"Tanggal tidak valid",path:["deliveryDate"]})
  .refine(
    (data) => data.deliveryType !== "DELIVERY" || (data.deliveryAddress && data.deliveryAddress.length >= 10),
    { message: "Alamat lengkap wajib diisi (minimal 10 karakter)", path: ["deliveryAddress"] }
  );

export type CheckoutInput = z.infer<typeof checkoutSchema>;
