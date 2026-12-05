import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { Prisma, OrderStatus } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "@/lib/validators/checkout";
import { depositEnabled, paymentAmounts } from "@/lib/payment-policy";
import { GUEST_COOKIE, guestToken, newGuestToken, hashGuest, ownershipFilter } from "@/lib/order-access";
import { startPayment } from "@/lib/order-payment";
const noCache = {"Cache-Control":"private, no-store"};
const include = {livestock:{select:{name:true,images:true,type:true}},items:true,payments:true} as const;
class CheckoutError extends Error {}
export async function POST(req:NextRequest) {
 try {
  const parsed = checkoutSchema.safeParse(await req.json());
  if(!parsed.success) return NextResponse.json({success:false,error:parsed.error.issues[0]?.message},{status:400});
  const input=parsed.data;
  if(input.paymentPlan==="DEPOSIT"&&!depositEnabled()) return NextResponse.json({success:false,error:"DP belum diaktifkan oleh admin."},{status:400});
  const session=await auth();
  const token=guestToken(req);
  if(!session?.user&&!token)return NextResponse.json({success:false,error:"Sesi checkout belum siap. Muat ulang halaman."},{status:428});
  const checkoutKey=input.checkoutKey;
  const orderNumber=`QBI-${new Date().toISOString().slice(0,10).replace(/-/g,"")}-${nanoid(8).toUpperCase()}`;
  const owner=ownershipFilter(session,token);
  if(checkoutKey){
   const existing=await prisma.order.findFirst({where:{checkoutKey,...owner}});
   if(existing) return NextResponse.json({success:true,data:{id:existing.id,orderNumber:existing.orderNumber}},{headers:noCache});
  }
  const ids=input.items.map(i=>i.livestockId);
  const result=await prisma.$transaction(async tx=>{
   const rows=await tx.livestock.findMany({where:{id:{in:ids},isActive:true}});
   if(rows.length!==ids.length) throw new CheckoutError("Produk tidak tersedia");
   const lineItems=input.items.map(item=>{
    const animal=rows.find(r=>r.id===item.livestockId)!;
    if(animal.purpose!=="BOTH"&&animal.purpose!==input.purpose) throw new CheckoutError(`${animal.name} tidak tersedia untuk layanan ini`);
    if(input.purpose==="AQIQAH"&&animal.type==="SAPI") throw new CheckoutError("Pilih kambing atau domba untuk paket aqiqah");
    return {livestockId:animal.id,name:animal.name,quantity:item.quantity,unitPrice:animal.price};
   });
   if(input.participants?.length &&(input.purpose!=="QURBAN"||lineItems.length!==1||rows[0].type!=="SAPI"||lineItems[0].quantity!==1)) throw new CheckoutError("Patungan hanya untuk satu sapi qurban");
   const total=lineItems.reduce((sum,it)=>sum.plus(it.unitPrice.mul(it.quantity)),new Prisma.Decimal(0));
   const amounts=paymentAmounts(Number(total),input.paymentPlan);
   if(input.paymentPlan==="DEPOSIT"&&amounts.remaining<=0) throw new CheckoutError("Nominal DP tidak valid");
   const now=new Date();
   const eventDate=input.purpose==="AQIQAH"?input.aqiqahDetails?.eventDate:input.deliveryDate;
   const requestedDate=eventDate?new Date(eventDate+"T00:00:00+07:00"):undefined;
   if(requestedDate&&(!Number.isFinite(requestedDate.getTime())||requestedDate.getTime()<now.getTime()+86400000)) throw new CheckoutError("Pilih jadwal minimal dua hari ke depan");
   const dueAt=input.paymentPlan==="DEPOSIT"?new Date(Math.min(now.getTime()+30*86400000, (requestedDate?.getTime()??Infinity)-86400000)):null;
   // Conditional UPDATE ensures stock can never go below zero even under concurrent requests.
   for(const i of [...lineItems].sort((a,b)=>a.livestockId.localeCompare(b.livestockId))){
    const stock=await tx.livestock.updateMany({where:{id:i.livestockId,isActive:true,stock:{gte:i.quantity},price:i.unitPrice},data:{stock:{decrement:i.quantity}}});
    if(stock.count!==1) throw new CheckoutError(`Stok atau harga ${i.name} berubah, silakan periksa katalog`);
   }
   return tx.order.create({data:{
    orderNumber,checkoutKey,userId:session?.user?.id,guestAccessHash:session?.user?null:hashGuest(token!),
    guestName:input.guestName,guestPhone:input.guestPhone,guestEmail:input.guestEmail||null,
    livestockId:lineItems[0].livestockId,quantity:lineItems[0].quantity,totalAmount:total,
    purpose:input.purpose,aqiqahDetails:input.aqiqahDetails??undefined,participants:input.participants??[],
    paymentPlan:input.paymentPlan,depositAmount:input.paymentPlan==="DEPOSIT"?amounts.dueNow:0,balanceDueAt:dueAt,
    deliveryType:input.deliveryType,deliveryAddress:input.deliveryAddress,deliveryDate:requestedDate,notes:input.notes,
    paymentMethod:input.paymentMethod,
    items:{create:lineItems},payments:{create:{invoice:orderNumber+"-01",amount:amounts.dueNow,method:input.paymentMethod}}
   },include:{payments:true}});
  });
  let paymentUrl:string|undefined;
  try{paymentUrl=await startPayment(result,result.payments[0]);}catch{await prisma.payment.updateMany({where:{id:result.payments[0].id,status:"PENDING",paymentUrl:null},data:{status:"REVIEW"}});}
  const response=NextResponse.json({success:true,data:{id:result.id,orderNumber,paymentUrl}},{status:201,headers:noCache});
  if(!session?.user) response.cookies.set(GUEST_COOKIE,token!,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*90});
  return response;
 }catch(e){
  if(e instanceof CheckoutError)return NextResponse.json({success:false,error:e.message},{status:409});
  if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==="P2002")return NextResponse.json({success:false,error:"Pesanan sudah diproses. Periksa Pesanan."},{status:409});
  return NextResponse.json({success:false,error:"Gagal membuat pesanan"},{status:500});
 }
}
export async function GET(req:NextRequest) {
 try{
  const session=await auth();
  const admin=req.nextUrl.searchParams.get("admin")==="true";
  if(admin&&session?.user?.role!=="ADMIN")return NextResponse.json({success:false,error:"Akses ditolak"},{status:403,headers:noCache});
  const status=req.nextUrl.searchParams.get("status");
  if(status&&!Object.values(OrderStatus).includes(status as OrderStatus))return NextResponse.json({success:false,error:"Status tidak valid"},{status:400});
  const rows=await prisma.order.findMany({where:{...(admin?{}:ownershipFilter(session,guestToken(req))),...(status?{status:status as OrderStatus}:{})},orderBy:{createdAt:"desc"},take:admin?100:50,include});
  return NextResponse.json({success:true,data:rows.map(({guestAccessHash,checkoutKey,...row})=>row)},{headers:noCache});
 }catch{return NextResponse.json({success:false,error:"Gagal memuat pesanan"},{status:500,headers:noCache});}
}
