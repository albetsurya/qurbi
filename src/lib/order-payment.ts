import { prisma } from "@/lib/prisma";
import { createDokuPayment, getDokuVaChannel } from "@/lib/doku";
import type { Order, Payment } from "@prisma/client";

/** No automatic retries after an ambiguous gateway response: reconcile the original invoice first. */
export async function startPayment(order: Order, payment: Payment) {
  if (payment.paymentUrl) return payment.paymentUrl;
  const channel = getDokuVaChannel(payment.method);
  if (!channel || !process.env.APP_URL) throw new Error("Konfigurasi pembayaran belum tersedia");
  const app = new URL(process.env.APP_URL);
  const detail = new URL(`/pesanan/${order.id}`, app).toString();
  const result = await createDokuPayment({
    orderNumber:payment.invoice, amount:Number(payment.amount), paymentMethod:channel,
    customer:{name:order.guestName,phone:order.guestPhone,email:order.guestEmail||undefined},
    items:[{name:`Pembayaran ${order.orderNumber}`,price:Number(payment.amount),quantity:1}],
    callbackUrl:new URL("/api/doku/webhook",app).toString(),successUrl:detail,failedUrl:detail,
  });
  const confirmation = result.response?.order;
  if (confirmation?.invoice_number !== payment.invoice || Number(confirmation?.amount) !== Number(payment.amount)) {
    throw new Error("Invoice pembayaran belum terverifikasi");
  }
  const url = result.response?.payment?.payment_url ?? result.response?.payment?.url;
  if (!url || new URL(url).protocol !== "https:") throw new Error("Link pembayaran belum tersedia");
  await prisma.payment.update({where:{id:payment.id},data:{paymentUrl:url}});
  return url;
}
