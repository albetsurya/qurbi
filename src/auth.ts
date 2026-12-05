import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import authConfig from "@/auth.config";
import { prisma } from "@/lib/prisma";
import { verifyOtp } from "@/lib/otp";
import { phoneSchema } from "@/lib/validators/auth";

const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  providers: [
    ...(googleConfigured
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            allowDangerousEmailAccountLinking: false,
          }),
        ]
      : []),
    Credentials({
      id: "whatsapp-otp",
      name: "WhatsApp OTP",
      credentials: {
        phone: { label: "Nomor WhatsApp", type: "text" },
        code: { label: "Kode OTP", type: "text" },
      },
      async authorize(credentials) {
        const parsed=phoneSchema.safeParse({phone:String(credentials?.phone??"").trim()});
        const code=String(credentials?.code??"");
        if(!parsed.success||!/^\d{6}$/.test(code))return null;
        const phone=parsed.data.phone;
        const verified=await verifyOtp(phone,code);
        if(!verified.ok)return null;
        const user=await prisma.user.upsert({where:{phone},update:{},create:{phone}});
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    // Google OAuth: pastikan ada baris User di DB (email sebagai kunci),
    // lalu petakan ke format sesi internal (id DB + role).
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") return true;
      const email = user.email?.toLowerCase().trim();
      if (!email || profile?.email_verified !== true || !account.providerAccountId) return false;
      try {
        // Google subject is the only trusted identity, never a guest-supplied email.
        let dbUser = await prisma.user.findUnique({ where: { googleSubject:account.providerAccountId } });
        if (!dbUser) {
          const legacy=await prisma.user.findUnique({where:{phone:`google:${account.providerAccountId}`}});
          if(legacy) dbUser=await prisma.user.update({where:{id:legacy.id},data:{googleSubject:account.providerAccountId}});
          else {
            if(await prisma.user.findFirst({where:{email}}))return false;
            dbUser=await prisma.user.create({data:{phone:`google:${account.providerAccountId}`,googleSubject:account.providerAccountId,name:user.name??email.split("@")[0],email}});
          }
        }
        user.id=dbUser.id;user.role=dbUser.role;user.phone=dbUser.phone.startsWith("google:")?undefined:dbUser.phone;
        return true;
      } catch { return false; }
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
        token.phone = user.phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as "USER" | "ADMIN" | undefined) ?? "USER";
        session.user.phone = token.phone as string | undefined;
      }
      return session;
    },
  },
});
