import { NextResponse } from "next/server";
export async function POST(){
 return NextResponse.json({success:false,error:"Verifikasi OTP sekarang dilakukan langsung saat masuk."},{status:410,headers:{"Cache-Control":"no-store"}});
}
