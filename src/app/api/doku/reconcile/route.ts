import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { guestToken,ownershipFilter } from "@/lib/order-access";
import { getDokuStatus } from "@/lib/doku";
import { gatewayResultSchema,reconcileGatewayResult } from "@/lib/payment-reconciliation";
import { redis } from "@/lib/redis";
const input=z.object({orderNumber:z.string().min(4).max(60)});
export async function POST(req:NextRequest){
 try{
  const parsed=input.safeParse(await req.json());
  if(!parsed.success)return NextResponse.json({success:false,error:"Pesanan tidak valid"},{status:400});
  const session=await auth();
  const order=await prisma.order.findFirst({where:{orderNumber:parsed.data.orderNumber,...(session?.user?.role==="ADMIN"?{}:ownershipFilter(session,guestToken(req)))},include:{payments:true}});
  if(!order)return NextResponse.json({success:false,error:"Pesanan tidak ditemukan"},{status:404});
  const pending=order.payments.find(p=>p.status==="PENDING"||p.status==="REVIEW");
  if(!pending)return NextResponse.json({success:true,data:{status:"UNCHANGED"}});
  if(Date.now()-pending.createdAt.getTime()<60000)return NextResponse.json({success:false,error:"Tunggu satu menit lalu cek kembali."},{status:429});
  const lock=await redis.set("qurbi:reconcile:"+pending.id,"1",{nx:true,ex:60});
  if(!lock)return NextResponse.json({success:false,error:"Tunggu satu menit lalu cek kembali."},{status:429});
  const status=gatewayResultSchema.safeParse(await getDokuStatus(pending.invoice));
  if(!status.success||status.data.order.invoice_number!==pending.invoice)return NextResponse.json({success:false,error:"Status belum dapat dipastikan."},{status:503});
  const result=await reconcileGatewayResult(status.data);
  if(result!=="OK"&&result!=="UNCHANGED")return NextResponse.json({success:false,error:"Pembayaran memerlukan pemeriksaan admin."},{status:409});
  return NextResponse.json({success:true,data:{status:result}},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({success:false,error:"Status belum dapat diperiksa. Coba kembali."},{status:503});}
}
