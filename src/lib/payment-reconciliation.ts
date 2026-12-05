import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const gatewayResultSchema=z.object({
 order:z.object({invoice_number:z.string().min(1),amount:z.union([z.number().finite().nonnegative(),z.string().regex(/^\d+(\.\d{1,2})?$/)])}),
 transaction:z.object({status:z.string()})
});
type GatewayResult=z.infer<typeof gatewayResultSchema>;

/** Trusted provider response only. SERIALIZABLE prevents duplicate money or stock updates. */
export async function reconcileGatewayResult(result:GatewayResult){
 const status=result.transaction.status;
 if(status!=="SUCCESS"&&status!=="EXPIRED")return "UNCHANGED";
 return prisma.$transaction(async tx=>{
  const payment=await tx.payment.findUnique({where:{invoice:result.order.invoice_number},include:{order:{include:{items:true,payments:true}}}});
  if(!payment)return "UNKNOWN";
  if(!payment.amount.equals(new Prisma.Decimal(result.order.amount)))return "MISMATCH";
  if(payment.status==="PAID")return "OK";
  if(payment.status==="EXPIRED")return status==="EXPIRED"?"OK":"REVIEW";
  if(payment.order.status!=="PENDING")return "REVIEW";
  if(status==="SUCCESS"){
   const paid=payment.order.amountPaid.plus(payment.amount);
   if(paid.greaterThan(payment.order.totalAmount))return "MISMATCH";
   await tx.payment.update({where:{id:payment.id},data:{status:"PAID",paidAt:new Date()}});
   const full=paid.equals(payment.order.totalAmount);
   await tx.order.update({where:{id:payment.orderId},data:{amountPaid:paid,...(full?{status:"PAID" as const,paidAt:new Date()}:{})}});
  }else{
   await tx.payment.update({where:{id:payment.id},data:{status:"EXPIRED",paymentUrl:null}});
   // No funds received and no payable invoice remains: release reserved stock once.
   if(payment.order.amountPaid.isZero()&&payment.order.payments.every(p=>p.id===payment.id||p.status==="EXPIRED")){
    const changed=await tx.order.updateMany({where:{id:payment.orderId,status:"PENDING",amountPaid:0},data:{status:"CANCELLED"}});
    if(changed.count!==1)throw new Error("Concurrent order change");
    for(const item of payment.order.items) await tx.livestock.update({where:{id:item.livestockId},data:{stock:{increment:item.quantity}}});
   }
   // A paid deposit stays reserved; refund/late-balance policy needs operator review.
  }
  return "OK";
 },{isolationLevel:"Serializable"});
}
