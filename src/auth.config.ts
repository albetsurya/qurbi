import type { NextAuthConfig } from "next-auth";

/** Konfig edge-safe untuk middleware — tanpa Prisma/providers. */
export default {
  pages: {
    signIn: "/masuk",
  },
  trustHost: true,
  providers: [],
  callbacks:{session({session,token}){if(session.user){session.user.id=token.id as string;session.user.role=(token.role as "USER"|"ADMIN")??"USER";session.user.phone=token.phone as string|undefined;}return session;}},

} satisfies NextAuthConfig;
