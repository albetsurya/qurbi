import { NextRequest, NextResponse } from "next/server";
export function middleware(req:NextRequest) {
  const path=req.nextUrl.pathname;
  // SaaS deployments must never serve the old unscoped endpoints.
  const legacy=/^\/(?:legacy|produk|checkout|keranjang|pesanan|tagihan|akun|admin|login|otp|tentang)(?:\/|$)/.test(path)||/^\/api\/(?:products|orders|analytics|doku|otp|config)(?:\/|$)/.test(path);
  if(legacy){
    if(path.startsWith("/api/"))return NextResponse.json({error:"Endpoint legacy dinonaktifkan."},{status:404,headers:{"Cache-Control":"no-store"}});
    return NextResponse.redirect(new URL("/",req.url));
  }
  return NextResponse.next();
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|brand/|icons/|sw.js|manifest.json).*)"]};
