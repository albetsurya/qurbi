export const PLANS = { STARTER: { price: 49000, products: 30 }, BUSINESS: { price: 99000, products: 150 } } as const;
export type Plan = keyof typeof PLANS;
export const DAY = 86400000;
export function active(merchant:{suspended:boolean;activeUntil:Date},now=new Date()) {
  return !merchant.suspended && merchant.activeUntil > now;
}
export function productLimit(plan:string) { return plan === "BUSINESS" ? PLANS.BUSINESS.products : PLANS.STARTER.products; }
export function orderTotals(unitPrice:number,qty:number,dpPercent:number) {
  if(!Number.isInteger(unitPrice)||unitPrice<1000||unitPrice>100000000||!Number.isInteger(qty)||qty<1||qty>20||!Number.isInteger(dpPercent)||dpPercent<1||dpPercent>100)throw Error("Nominal tidak valid");
  const total=unitPrice*qty;
  return {total,deposit:Math.ceil(total*dpPercent/100)};
}
export function nextPayment(order:{paid:number;total:number;deposit:number}) {
  return order.paid===0?order.deposit:order.total-order.paid;
}
export function renewalDate(current:Date,now=new Date()) { return new Date(Math.max(current.getTime(),now.getTime())+30*DAY); }
export function sameOrigin(origin:string|null,requestUrl:string,canonical?:string) {
  return !!origin && (origin===new URL(requestUrl).origin || (!!canonical && origin===new URL(canonical).origin));
}
export function decodeProof(data:string) {
  const m=/^data:(image\/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);
  if(!m || m[2].length > 220000) throw Error("Bukti harus JPEG/PNG maksimal 150 KB setelah kompresi.");
  const proof=Buffer.from(m[2],"base64");
  if(proof.length>150*1024) throw Error("Bukti terlalu besar.");
  const png=proof.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const jpeg=proof[0]===255&&proof[1]===216&&proof[2]===255;
  if(!(m[1]==="image/png"?png:jpeg)) throw Error("Format bukti tidak valid.");
  return {proof:new Uint8Array(proof),mime:m[1]};
}
