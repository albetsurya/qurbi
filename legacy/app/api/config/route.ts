import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_DEPOSIT_PERCENT, depositEnabled } from "@/lib/payment-policy";
import { GUEST_COOKIE,guestToken,newGuestToken } from "@/lib/order-access";
export function GET(req:NextRequest){const response=NextResponse.json({depositEnabled:depositEnabled(),depositPercent:DEFAULT_DEPOSIT_PERCENT},{headers:{"Cache-Control":"no-store"}});if(!guestToken(req))response.cookies.set(GUEST_COOKIE,newGuestToken(),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:60*60*24*90});return response;}
