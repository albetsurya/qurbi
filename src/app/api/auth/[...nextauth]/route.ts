import { handlers } from "@/auth";
import { withDatabase } from "@/lib/prisma";
import type { NextRequest } from "next/server";
export const GET=(req:NextRequest)=>withDatabase(()=>handlers.GET(req));
export const POST=(req:NextRequest)=>withDatabase(()=>handlers.POST(req));
