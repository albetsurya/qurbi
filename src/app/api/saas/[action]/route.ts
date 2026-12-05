import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma, withDatabase } from "@/lib/prisma";
import { active, DAY, PLANS, productLimit, orderTotals, nextPayment, renewalDate, decodeProof, sameOrigin } from "@/lib/saas/policy";
export const dynamic = "force-dynamic";
const headers={"Cache-Control":"private, no-store"};
const ok=(data:unknown,status=200)=>NextResponse.json({data},{status,headers});
const fail=(error:string,status=400)=>NextResponse.json({error},{status,headers});
const str=(max:number)=>z.string().trim().min(1).max(max);
const slug=z.string().regex(/^[a-z0-9][a-z0-9-]{2,39}$/);
const storeSchema=z.object({slug,name:str(80),description:z.string().trim().max(600),whatsapp:z.string().regex(/^62\d{8,13}$/),bankName:str(40),bankAccount:z.string().regex(/^\d{5,30}$/),bankHolder:str(80),depositPercent:z.number().int().min(10).max(90),depositEnabled:z.boolean()});
const productSchema=z.object({name:str(100),description:z.string().max(500),purpose:z.enum(["QURBAN","AQIQAH","BOTH"]),type:z.enum(["KAMBING","DOMBA","SAPI"]),price:z.number().int().min(1000).max(100000000),stock:z.number().int().min(0).max(10000),active:z.boolean(),imageUrl:z.union([z.literal(""),z.string().url().startsWith("https://").max(500)])}).refine(p=>p.type!=="SAPI"||p.purpose==="QURBAN","Sapi hanya untuk Qurban");
const proofSchema=z.object({reference:str(100),proof:z.string().max(221000)});
const checkoutSchema=z.object({slug,productId:str(80),checkoutKey:z.string().uuid(),qty:z.number().int().min(1).max(20),purpose:z.enum(["QURBAN","AQIQAH"]),schedule:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),customerName:str(100),phone:z.string().regex(/^\+?\d{9,16}$/),notes:z.string().max(500),paymentPlan:z.enum(["FULL","DEPOSIT"])});
type Ctx={params:Promise<{action:string}>};
class Problem extends Error { constructor(message:string,public status=409){super(message)} }
const ensure=(condition:unknown,message:string,status=409)=>{if(!condition)throw new Problem(message,status)};
async function identity(){const session=await auth();if(!session?.user?.id)throw new Problem("Masuk terlebih dahulu dengan Google.",401);const user=await prisma.user.findUnique({where:{id:session.user.id},select:{googleSubject:true}});if(!user?.googleSubject)throw new Problem("Masuk ulang dengan akun Google terverifikasi.",401);return session.user.id;}
async function operator(userId:string){const u=await prisma.user.findUnique({where:{id:userId},select:{email:true,googleSubject:true}});const allowed=process.env.QURBI_ADMIN_EMAIL?.trim().toLowerCase();ensure(allowed&&u?.googleSubject&&u.email?.toLowerCase()===allowed,"Akses ditolak.",403);}
async function owner(userId:string){const m=await prisma.merchant.findUnique({where:{ownerId:userId}});if(!m)throw new Problem("Toko belum dibuat.",404);return m;}
const publicMerchant={id:true,slug:true,name:true,description:true,whatsapp:true,depositEnabled:true,depositPercent:true,activeUntil:true,suspended:true} as const;
const publicProduct={id:true,name:true,description:true,purpose:true,type:true,price:true,stock:true,imageUrl:true} as const;
const paymentFields={id:true,amount:true,state:true,reference:true,createdAt:true} as const;
const subscriptionFields={id:true,plan:true,amount:true,state:true,createdAt:true} as const;
const billing=()=>process.env.QURBI_BILLING_BANK&&process.env.QURBI_BILLING_ACCOUNT&&process.env.QURBI_BILLING_HOLDER?{bankName:process.env.QURBI_BILLING_BANK,bankAccount:process.env.QURBI_BILLING_ACCOUNT,bankHolder:process.env.QURBI_BILLING_HOLDER}:null;
const orderInclude={payments:{select:paymentFields,orderBy:{createdAt:"desc" as const},take:10}} as const;
function errorResponse(e:unknown){if(e instanceof Problem)return fail(e.message,e.status);if(e instanceof z.ZodError)return fail(e.issues[0]?.message??"Data tidak valid");if(e instanceof Error&&e.message.startsWith("Bukti")||e instanceof Error&&e.message.startsWith("Format bukti"))return fail(e.message);if(typeof e==="object"&&e!==null&&"code" in e&&["P2002","P2034"].includes(String(e.code)))return fail("Perubahan bersamaan atau data sudah ada. Silakan coba lagi.",409);return fail("Layanan belum tersedia. Coba lagi.",503);}
async function get(req:NextRequest,ctx:Ctx){
 try{
  const {action}=await ctx.params;const q=req.nextUrl.searchParams;
  if(action==="store"){
   const s=slug.parse(q.get("slug"));const merchant=await prisma.merchant.findUnique({where:{slug:s},select:publicMerchant});if(!merchant||!active(merchant))return fail("Toko tidak tersedia.",404);
   return ok({merchant,products:await prisma.merchantProduct.findMany({where:{merchantId:merchant.id,active:true},select:publicProduct,orderBy:{createdAt:"desc"},take:150})});
  }
  const userId=await identity();
  if(action==="dashboard"){
   const merchant=await prisma.merchant.findUnique({where:{ownerId:userId}});if(!merchant)return ok({merchant:null});
   const [products,orders,subscriptions]=await Promise.all([prisma.merchantProduct.findMany({where:{merchantId:merchant.id},orderBy:{createdAt:"desc"},take:150}),prisma.merchantOrder.findMany({where:{merchantId:merchant.id},include:orderInclude,orderBy:{createdAt:"desc"},take:100}),prisma.merchantSubscription.findMany({where:{merchantId:merchant.id},select:subscriptionFields,orderBy:{createdAt:"desc"},take:20})]);
   return ok({merchant,products,orders,subscriptions,billing:billing()});
  }
  if(action==="orders"){
   const s=slug.parse(q.get("slug"));const merchant=await prisma.merchant.findUnique({where:{slug:s},select:{id:true,name:true,slug:true,bankName:true,bankAccount:true,bankHolder:true,whatsapp:true}});if(!merchant)return fail("Toko tidak ditemukan",404);
   return ok({merchant,orders:await prisma.merchantOrder.findMany({where:{merchantId:merchant.id,customerId:userId},include:orderInclude,orderBy:{createdAt:"desc"},take:100})});
  }
  if(action==="platform"){
   await operator(userId);return ok({stores:await prisma.merchant.findMany({select:{id:true,name:true,slug:true,plan:true,activeUntil:true,suspended:true,subscriptions:{where:{state:"REVIEW"},select:subscriptionFields,take:10}},orderBy:{createdAt:"desc"},take:100})});
  }
  if(action==="proof"){
   const id=str(80).parse(q.get("id"));let proof:{proof:Uint8Array;mime:string}|null;
   if(q.get("kind")==="subscription"){await operator(userId);proof=await prisma.merchantSubscription.findUnique({where:{id},select:{proof:true,mime:true}});}
   else proof=await prisma.merchantPayment.findFirst({where:{id,order:{merchant:{ownerId:userId}}},select:{proof:true,mime:true}});
   if(!proof)return fail("Bukti tidak ditemukan.",404);
   return new NextResponse(Buffer.from(proof.proof),{headers:{...headers,"Content-Type":proof.mime,"X-Content-Type-Options":"nosniff","Content-Disposition":"inline","Content-Security-Policy":"default-src 'none'; sandbox"}});
  }
  return fail("Tidak ditemukan.",404);
 }catch(e){return errorResponse(e);}
}
async function post(req:NextRequest,ctx:Ctx){
 try{
  if(!sameOrigin(req.headers.get("origin"),req.url,process.env.APP_URL))return fail("Origin tidak diizinkan.",403);
  if(Number(req.headers.get("content-length")??0)>240000)return fail("Permintaan terlalu besar.",413);
  const reader=req.body?.getReader();if(!reader)return fail("Body kosong.",400);let size=0;const chunks:Uint8Array[]=[];while(true){const part=await reader.read();if(part.done)break;size+=part.value.length;if(size>240000){await reader.cancel();return fail("Permintaan terlalu besar.",413)}chunks.push(part.value)}const raw=Buffer.concat(chunks).toString("utf8");
  let body;try{body=JSON.parse(raw)}catch{return fail("JSON tidak valid.",400)}const {action}=await ctx.params;const userId=await identity();
  if(action==="onboard"){
   const input=storeSchema.parse(body);return ok(await prisma.$transaction(async tx=>{ensure(await tx.merchant.count()<20,"Kapasitas pilot 20 toko telah tercapai. Hubungi pengelola.",429);return tx.merchant.create({data:{...input,ownerId:userId,activeUntil:new Date(Date.now()+14*DAY)}})},{isolationLevel:"Serializable"}),201);
  }
  if(action==="settings"){
   const {slug:_,...data}=storeSchema.parse(body);const m=await owner(userId);ensure(active(m),"Langganan tidak aktif.");
   return ok(await prisma.merchant.update({where:{id:m.id,ownerId:userId},data}));
  }
  if(action==="product"){
   const data=productSchema.parse(body);const id=z.string().max(80).optional().parse(body.id);
   return ok(await prisma.$transaction(async tx=>{
    const m=await tx.merchant.findUnique({where:{ownerId:userId}});if(!m||!active(m))throw new Problem("Langganan tidak aktif.",403);
    if(id)return tx.merchantProduct.update({where:{merchantId_id:{merchantId:m.id,id}},data:{...data,imageUrl:data.imageUrl||null}});
    ensure(await tx.merchantProduct.count({where:{merchantId:m.id}})<productLimit(m.plan),"Batas produk paket telah tercapai.");
    return tx.merchantProduct.create({data:{...data,imageUrl:data.imageUrl||null,merchantId:m.id}});
   },{isolationLevel:"Serializable"}));
  }
  if(action==="checkout"){
   const input=checkoutSchema.parse(body);const schedule=new Date(input.schedule+"T00:00:00+07:00");
   ensure(!Number.isNaN(schedule.getTime())&&schedule.getTime()>Date.now()&&schedule.getTime()<Date.now()+400*DAY,"Jadwal tidak valid.",400);
   return ok(await prisma.$transaction(async tx=>{
    const m=await tx.merchant.findUnique({where:{slug:input.slug}});if(!m||!active(m))throw new Problem("Toko tidak tersedia.",404);
    const existing=await tx.merchantOrder.findUnique({where:{merchantId_customerId_checkoutKey:{merchantId:m.id,customerId:userId,checkoutKey:input.checkoutKey}}});if(existing)return {id:existing.id};
    ensure(await tx.merchantOrder.count({where:{merchantId:m.id,customerId:userId,status:"PENDING"}})<5,"Maksimal lima pesanan terbuka untuk satu pelanggan.");
    const p=await tx.merchantProduct.findUnique({where:{merchantId_id:{merchantId:m.id,id:input.productId}}});if(!p||!p.active||(p.purpose!=="BOTH"&&p.purpose!==input.purpose))throw new Problem("Produk tidak tersedia.",404);
    ensure(input.paymentPlan!=="DEPOSIT"||m.depositEnabled,"DP tidak tersedia.");
    const {total,deposit}=orderTotals(p.price,input.qty,input.paymentPlan==="DEPOSIT"?m.depositPercent:100);
    const changed=await tx.merchantProduct.updateMany({where:{id:p.id,merchantId:m.id,stock:{gte:input.qty},active:true,price:p.price},data:{stock:{decrement:input.qty}}});ensure(changed.count===1,"Stok atau harga telah berubah.");
    const row=await tx.merchantOrder.create({data:{merchantId:m.id,productId:p.id,customerId:userId,checkoutKey:input.checkoutKey,customerName:input.customerName,phone:input.phone,productName:p.name,qty:input.qty,unitPrice:p.price,total,deposit,purpose:input.purpose,schedule,notes:input.notes},select:{id:true}});return row;
   },{isolationLevel:"Serializable"}),201);
  }
  if(action==="payment"){
   const input=proofSchema.extend({slug,orderId:str(80)}).parse(body);const proof=decodeProof(input.proof);
   return ok(await prisma.$transaction(async tx=>{
    const order=await tx.merchantOrder.findFirst({where:{id:input.orderId,customerId:userId,merchant:{slug:input.slug}},include:{merchant:{select:{suspended:true}}}});if(!order||order.status!=="PENDING"||order.merchant.suspended)throw new Problem("Tagihan tidak tersedia.",404);
    ensure(nextPayment(order)>0,"Tagihan sudah lunas.");ensure(await tx.merchantPayment.count({where:{merchantId:order.merchantId,orderId:order.id,state:"REVIEW"}})===0,"Bukti sebelumnya masih diperiksa.");
    ensure(await tx.merchantPayment.count({where:{merchantId:order.merchantId,createdAt:{gte:new Date(Date.now()-30*DAY)}}})<100,"Kuota pilot bukti transfer 100 per 30 hari tercapai. Hubungi toko.",429);
    ensure(await tx.merchantPayment.count({where:{merchantId:order.merchantId,orderId:order.id}})<6,"Batas pengajuan bukti tercapai. Hubungi toko.");
    return tx.merchantPayment.create({data:{merchantId:order.merchantId,orderId:order.id,amount:nextPayment(order),reference:input.reference,...proof},select:paymentFields});
   },{isolationLevel:"Serializable"}),201);
  }
  if(action==="review-payment"){
   const input=z.object({id:str(80),approve:z.boolean()}).parse(body);
   return ok(await prisma.$transaction(async tx=>{
    const p=await tx.merchantPayment.findFirst({where:{id:input.id,order:{merchant:{ownerId:userId}}},include:{order:true}});if(!p)throw new Problem("Bukti tidak ditemukan.",404);
    ensure(p.state==="REVIEW","Bukti sudah diperiksa.");ensure(p.order.status==="PENDING","Pesanan tidak dapat dibayar.");
    if(input.approve){ensure(p.amount===nextPayment(p.order)&&p.amount+p.order.paid<=p.order.total,"Nominal tidak sesuai.");await tx.merchantOrder.update({where:{merchantId_id:{merchantId:p.merchantId,id:p.orderId}},data:{paid:{increment:p.amount},status:p.amount+p.order.paid===p.order.total?"PAID":"PENDING"}});}
    return tx.merchantPayment.update({where:{id:p.id},data:{state:input.approve?"APPROVED":"REJECTED",reviewedAt:new Date(),reviewerId:userId},select:paymentFields});
   },{isolationLevel:"Serializable"}));
  }
  if(action==="order-status"){
   const input=z.object({id:str(80),status:z.enum(["PROCESSING","COMPLETED","CANCELLED"])}).parse(body);
   return ok(await prisma.$transaction(async tx=>{
    const order=await tx.merchantOrder.findFirst({where:{id:input.id,merchant:{ownerId:userId}}});if(!order)throw new Problem("Pesanan tidak ditemukan.",404);
    if(input.status==="CANCELLED"){ensure(order.status==="PENDING"&&order.paid===0,"Pesanan sudah menerima pembayaran.");ensure(await tx.merchantPayment.count({where:{merchantId:order.merchantId,orderId:order.id,state:"REVIEW"}})===0,"Periksa bukti pembayaran terlebih dahulu.");await tx.merchantProduct.update({where:{merchantId_id:{merchantId:order.merchantId,id:order.productId}},data:{stock:{increment:order.qty}}});}
    else ensure(input.status==="PROCESSING"?order.status==="PAID":order.status==="PROCESSING","Status tidak valid.");
    return tx.merchantOrder.update({where:{merchantId_id:{merchantId:order.merchantId,id:order.id}},data:{status:input.status}});
   },{isolationLevel:"Serializable"}));
  }
  if(action==="subscription"){
   ensure(billing(),"Rekening langganan belum dikonfigurasi.",503);
   const input=proofSchema.extend({plan:z.enum(["STARTER","BUSINESS"])}).parse(body);const proof=decodeProof(input.proof);
   return ok(await prisma.$transaction(async tx=>{const m=await tx.merchant.findUnique({where:{ownerId:userId}});if(!m)throw new Problem("Toko belum dibuat.",404);ensure(await tx.merchantSubscription.count({where:{merchantId:m.id,createdAt:{gte:new Date(Date.now()-30*DAY)}}})<4,"Batas pengajuan langganan tercapai.",429);ensure(await tx.merchantSubscription.count({where:{merchantId:m.id,state:"REVIEW"}})===0,"Pengajuan sebelumnya masih diperiksa.");return tx.merchantSubscription.create({data:{merchantId:m.id,plan:input.plan,amount:PLANS[input.plan].price,reference:input.reference,...proof},select:subscriptionFields});},{isolationLevel:"Serializable"}),201);
  }
  if(action==="review-subscription"){
   await operator(userId);const input=z.object({id:str(80),approve:z.boolean()}).parse(body);
   return ok(await prisma.$transaction(async tx=>{const s=await tx.merchantSubscription.findUnique({where:{id:input.id},include:{merchant:true}});if(!s)throw new Problem("Pengajuan tidak ditemukan.",404);ensure(s.state==="REVIEW","Pengajuan sudah diperiksa.");if(input.approve){ensure(s.plan==="STARTER"||s.plan==="BUSINESS","Paket tidak valid.");ensure(s.amount===PLANS[s.plan as keyof typeof PLANS].price,"Harga paket berubah.");await tx.merchant.update({where:{id:s.merchantId},data:{plan:s.plan,activeUntil:renewalDate(s.merchant.activeUntil)}});}return tx.merchantSubscription.update({where:{id:s.id},data:{state:input.approve?"APPROVED":"REJECTED",reviewerId:userId,reviewedAt:new Date()},select:subscriptionFields});},{isolationLevel:"Serializable"}));
  }
  if(action==="suspend"){
   await operator(userId);const input=z.object({id:str(80),suspended:z.boolean()}).parse(body);return ok(await prisma.merchant.update({where:{id:input.id},data:{suspended:input.suspended},select:{id:true,suspended:true}}));
  }
  return fail("Tidak ditemukan.",404);
 }catch(e){return errorResponse(e);}
}

export const GET=(req:NextRequest,ctx:Ctx)=>withDatabase(()=>get(req,ctx));
export const POST=(req:NextRequest,ctx:Ctx)=>withDatabase(()=>post(req,ctx));
