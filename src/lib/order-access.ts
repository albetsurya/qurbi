import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import type { Session } from "next-auth";

export const GUEST_COOKIE = "qurbi_guest";
export function guestToken(req: NextRequest) {
  const token = req.cookies.get(GUEST_COOKIE)?.value;
  return token && /^[a-f0-9]{64}$/.test(token) ? token : undefined;
}
export const newGuestToken = () => randomBytes(32).toString("hex");
export const hashGuest = (token: string) => createHash("sha256").update(token).digest("hex");
export function ownershipFilter(session: Session | null, token?: string): Prisma.OrderWhereInput {
  const clauses: Prisma.OrderWhereInput[] = [];
  if (session?.user?.id) clauses.push({userId:session.user.id});
  if (session?.user?.phone) clauses.push({userId:null, guestPhone:session.user.phone});
  if (token && !session?.user) clauses.push({userId:null, guestAccessHash:hashGuest(token)});
  return {OR:clauses};
}
