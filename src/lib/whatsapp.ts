/** Kirim pesan WhatsApp lewat gateway generik (Fonnte, official API, dsb). */

async function sendMessage(phone: string, message: string): Promise<void> {
  const url = process.env.WHATSAPP_API_URL;
  if (!url) {
    // Mode dev: hanya log ke console supaya alur bisa diuji tanpa gateway.
    if(process.env.NODE_ENV !== "development") throw new Error("Gateway WhatsApp belum dikonfigurasi");
    return;
  }
  const token = process.env.WHATSAPP_TOKEN;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: token } : {}),
    },
    body: JSON.stringify({ phone, message }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    throw new Error("Gateway WhatsApp gagal mengirim pesan");
  }
}

export async function sendOtp(phone: string, code: string): Promise<void> {
  await sendMessage(
    phone,
    `Qurbi: Kode OTP kamu adalah *${code}*. Berlaku 5 menit. Jangan berikan kode ini ke siapa pun.`
  );
}

export async function sendOrderNotification(phone: string, message: string): Promise<void> {
  await sendMessage(phone, message);
}
