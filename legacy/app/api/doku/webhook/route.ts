import { NextRequest, NextResponse } from "next/server";
import { verifyDokuWebhookSignature } from "@/lib/doku";
import { gatewayResultSchema, reconcileGatewayResult } from "@/lib/payment-reconciliation";
export async function POST(req:NextRequest){
 const raw=await req.text();
 if(raw.length>65536)return NextResponse.json({success:false},{status:413});
 const timestamp=req.headers.get("request-timestamp")??"",requestId=req.headers.get("request-id")??"",signature=req.headers.get("signature")??"";
 const target=new URL(req.url).pathname;
 if(!timestamp||!requestId||!signature||!verifyDokuWebhookSignature(timestamp,target,raw,signature,requestId))return NextResponse.json({success:false,error:"Signature tidak valid"},{status:401});
 let parsed;
 try{parsed=gatewayResultSchema.safeParse(JSON.parse(raw));}catch{return NextResponse.json({success:false},{status:400});}
 if(!parsed.success)return NextResponse.json({success:false},{status:400});
 try{
  const result=await reconcileGatewayResult(parsed.data);
  if(result!=="OK"&&result!=="UNCHANGED")return NextResponse.json({success:false,error:"Pembayaran perlu rekonsiliasi"},{status:409});
  return NextResponse.json({success:true});
 }catch{return NextResponse.json({success:false,error:"Coba ulang notifikasi"},{status:503});}
}
