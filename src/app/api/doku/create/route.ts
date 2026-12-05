import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { guestToken, ownershipFilter } from "@/lib/order-access";
import { startPayment } from "@/lib/order-payment";
import { PAYMENT_METHODS } from "@/lib/validators/checkout";
import { nanoid } from "nanoid";
const schema=z.object({orderNumber:z.string().min(4).max(60),paymentMethod:z.enum(PAYMENT_METHODS)});
export async function POST(req:NextRequest){
 const parsed=schema.safeParse(await req.json());
 if(!parsed.success)return NextResponse.json({success:false,error:"Data tidak valid"},{status:400});
 const session=await auth();
 try{
  const result=await prisma.$transaction(async tx=>{
   const order=await tx.order.findFirst({where:{orderNumber:parsed.data.orderNumber,...(session?.user?.role==="ADMIN"?{}:ownershipFilter(session,guestToken(req)))},include:{payments:true}});
   if(!order||order.status!=="PENDING")return null;
   const pending=order.payments.find(p=>p.status==="PENDING"||p.status==="REVIEW");
   if(pending)return {order,payment:pending,isNew:false};
   if(order.balanceDueAt&&order.balanceDueAt.getTime()<=Date.now())return null;
   if(!order.payments.length||Number(order.amountPaid)<=0||Number(order.amountPaid)>=Number(order.totalAmount))return null;
   const payment=await tx.payment.create({data:{orderId:order.id,invoice:`${order.orderNumber}-${nanoid(7)}`,amount:order.totalAmount.minus(order.amountPaid),method:parsed.data.paymentMethod}});
   return {order,payment,isNew:true};
  },{isolationLevel:"Serializable"});
  if(!result)return NextResponse.json({success:false,error:"Tagihan tidak tersedia"},{status:404});
  if(!result.isNew&&!result.payment.paymentUrl)return NextResponse.json({success:false,error:"Tagihan perlu rekonsiliasi admin sebelum dibuat ulang."},{status:409});
  let paymentUrl=result.payment.paymentUrl;
  if(result.isNew)try{paymentUrl=await startPayment(result.order,result.payment);}catch{await prisma.payment.updateMany({where:{id:result.payment.id,status:"PENDING"},data:{status:"REVIEW"}});return NextResponse.json({success:false,error:"Hubungi admin untuk rekonsiliasi tagihan."},{status:503});}
  return NextResponse.json({success:true,data:{paymentUrl}},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return NextResponse.json({success:false,error:"Tagihan sedang diproses, coba kembali."},{status:409});}
}
