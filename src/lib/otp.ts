import { randomInt, createHmac } from "node:crypto";
import { redis } from "@/lib/redis";
const keys=(phone:string)=>[`otp:${phone}`,`otp:ratelimit:${phone}`,`otp:attempts:${phone}`];
function digest(phone:string,code:string){
 const secret=process.env.AUTH_SECRET??process.env.NEXTAUTH_SECRET;
 if(!secret)throw new Error("Auth secret wajib dikonfigurasi");
 return createHmac("sha256",secret).update(`${phone}:${code}`).digest("hex");
}
export class OtpCooldown extends Error{}
/** Atomic cooldown + issue OTP. Stored code is HMAC, not plaintext. */
export async function createOtp(phone:string){
 const code=randomInt(0,1_000_000).toString().padStart(6,"0");
 const result=await redis.eval<[string],number>(`
 if redis.call('EXISTS',KEYS[2])==1 then return 0 end
 redis.call('SET',KEYS[1],ARGV[1],'EX',300)
 redis.call('SET',KEYS[2],'1','EX',60)
 redis.call('DEL',KEYS[3])
 return 1`,keys(phone),[digest(phone,code)]);
 if(result!==1)throw new OtpCooldown("Mohon tunggu 60 detik sebelum meminta kode baru");
 return code;
}
/** Verification and consumption are a single Redis operation. No phone-only verified flag. */
export async function verifyOtp(phone:string,code:string){
 const result=await redis.eval<[string],number>(`
 local stored=redis.call('GET',KEYS[1])
 if not stored then return 0 end
 local attempts=redis.call('INCR',KEYS[3])
 if attempts==1 then redis.call('EXPIRE',KEYS[3],300) end
 if stored==ARGV[1] and attempts<=5 then
  redis.call('DEL',KEYS[1],KEYS[3]); return 1
 end
 if attempts>=5 then redis.call('DEL',KEYS[1]); return -1 end
 return 0`,keys(phone),[digest(phone,code)]);
 return {ok:result===1,reason:result===-1?"Terlalu banyak percobaan. Minta kode baru.":"Kode salah atau kedaluwarsa"};
}
