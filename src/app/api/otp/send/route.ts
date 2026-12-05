import { NextRequest, NextResponse } from "next/server";
import { phoneSchema } from "@/lib/validators/auth";
import { createOtp, OtpCooldown } from "@/lib/otp";
import { sendOtp } from "@/lib/whatsapp";
export async function POST(req:NextRequest){
 try{
  const parsed=phoneSchema.safeParse(await req.json());
  if(!parsed.success)return NextResponse.json({success:false,error:"Nomor tidak valid"},{status:400});
  if(process.env.NODE_ENV!=="development"&&!process.env.WHATSAPP_API_URL)return NextResponse.json({success:false,error:"Layanan OTP belum tersedia"},{status:503});
  const code=await createOtp(parsed.data.phone);
  await sendOtp(parsed.data.phone,code);
  return NextResponse.json({success:true,data:process.env.NODE_ENV==="development"&&!process.env.WHATSAPP_API_URL?{devCode:code}:null},{headers:{"Cache-Control":"no-store"}});
 }catch(e){
  if(e instanceof OtpCooldown)return NextResponse.json({success:false,error:e.message},{status:429});
  return NextResponse.json({success:false,error:"Gagal mengirim kode OTP"},{status:503});
 }
}
