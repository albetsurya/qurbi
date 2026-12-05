/** Business default: 30% deposit, no surcharge. All currency values are integer IDR. */
export const DEFAULT_DEPOSIT_PERCENT = 30;
export function paymentAmounts(total: number, plan: "FULL" | "DEPOSIT", percent = DEFAULT_DEPOSIT_PERCENT) {
  if (!Number.isSafeInteger(total) || total <= 0 || !Number.isInteger(percent) || percent < 1 || percent > 99) throw new Error("Nominal pembayaran tidak valid");
  const dueNow = plan === "DEPOSIT" ? Number((BigInt(total) * BigInt(percent) + BigInt(99)) / BigInt(100)) : total;
  return { dueNow, remaining: total - dueNow };
}
export function depositEnabled() {
  // Only activate when the operator has verified the gateway and published payment terms.
  return process.env.QURBI_DEPOSIT_ENABLED === "true";
}
