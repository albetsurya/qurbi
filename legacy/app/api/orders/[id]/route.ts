import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { guestToken, ownershipFilter } from "@/lib/order-access";
import type { Prisma } from "@prisma/client";
type Ctx={params:Promise<{id:string}>};
const headers={"Cache-Control":"private, no-store"};
const include={livestock:{select:{name:true,images:true,type:true,cctvUrl:true}},items:true,payments:true} as const;
export async function GET(req:NextRequest,ctx:Ctx){
 const {id}=await ctx.params;
 const session=await auth();
 const o=await prisma.order.findFirst({where:{id,...(session?.user?.role==="ADMIN"?{}:ownershipFilter(session,guestToken(req)))},include});
 if(!o)return NextResponse.json({success:false,error:"Pesanan tidak ditemukan atau belum terverifikasi"},{status:404,headers});
 const {guestAccessHash,checkoutKey,...safe}=o;
 return NextResponse.json({success:true,data:safe},{headers});
}
const schema=z.object({status:z.enum(["PENDING","PAID","PROCESSING","DELIVERING","DELIVERED","COMPLETED","CANCELLED"])});
const next:Record<string,string>={PAID:"PROCESSING",PROCESSING:"DELIVERING",DELIVERING:"DELIVERED",DELIVERED:"COMPLETED"};
export async function PATCH(req:NextRequest,ctx:Ctx){
 const session=await auth();
 if(session?.user?.role!=="ADMIN")return NextResponse.json({success:false,error:"Akses ditolak"},{status:403});
 const parsed=schema.safeParse(await req.json());
 if(!parsed.success)return NextResponse.json({success:false,error:"Status tidak valid"},{status:400});
 const {id}=await ctx.params;
 const result=await prisma.$transaction(async(tx:Prisma.TransactionClient)=>{
  const order=await tx.order.findUnique({where:{id},include:{items:true,payments:true}});
  if(!order)return null;
  const target=parsed.data.status;
  // Paid and ambiguous payment attempts must be reconciled; no manual status override.
  if(target==="CANCELLED"){
   if(order.status!=="PENDING"||Number(order.amountPaid)!==0||order.payments.length>0||order.items.length===0||order.paymentUrl)return false;
   const changed=await tx.order.updateMany({where:{id,status:"PENDING"},data:{status:"CANCELLED"}});
   if(changed.count!==1)return false;
   for(const i of order.items.length?order.items:[{livestockId:order.livestockId,quantity:order.quantity}])await tx.livestock.update({where:{id:i.livestockId},data:{stock:{increment:i.quantity}}});
  }else{
   if(next[order.status]!==target)return false;
   const changed=await tx.order.updateMany({where:{id,status:order.status},data:{status:target}});
   if(changed.count!==1)return false;
  }
  return tx.order.findUnique({where:{id},include});
 });
 if(!result)return NextResponse.json({success:false,error:result===null?"Pesanan tidak ditemukan":"Perubahan status tidak diizinkan. Rekonsiliasi pembayaran terlebih dahulu."},{status:result===null?404:409});
 const {guestAccessHash,checkoutKey,...safe}=result;
 return NextResponse.json({success:true,data:safe},{headers});
}
