import { beforeEach,describe,expect,it,vi } from "vitest";
const redisEval=vi.hoisted(()=>vi.fn());
vi.mock("@/lib/redis",()=>({redis:{eval:redisEval}}));
import {createOtp,verifyOtp,OtpCooldown} from "@/lib/otp";
describe("OTP contract (mock Redis transport)",()=>{
 beforeEach(()=>{vi.resetAllMocks();process.env.NEXTAUTH_SECRET="test-secret-not-for-production";});
 it("issues a six digit OTP and persists a digest via one atomic command",async()=>{
  redisEval.mockResolvedValueOnce(1);
  const code=await createOtp("081234567890");
  expect(code).toMatch(/^\d{6}$/);expect(redisEval).toHaveBeenCalledTimes(1);
  const [script,keys,args]=redisEval.mock.calls[0];
  expect(script).toContain("EXISTS");expect(script).toContain("'EX',60");expect(keys).toHaveLength(3);expect(args[0]).not.toBe(code);expect(args[0]).toMatch(/^[a-f0-9]{64}$/);
 });
 it("rejects cooldown",async()=>{redisEval.mockResolvedValueOnce(0);await expect(createOtp("081234567890")).rejects.toBeInstanceOf(OtpCooldown)});
 it("fails closed on Redis outage",async()=>{redisEval.mockRejectedValueOnce(new Error("offline"));await expect(createOtp("081234567890")).rejects.toThrow("offline")});
 it("verifies and consumes in one command",async()=>{
  redisEval.mockResolvedValueOnce(1);expect((await verifyOtp("081234567890","123456")).ok).toBe(true);
  expect(redisEval.mock.calls[0][0]).toContain("redis.call('DEL',KEYS[1],KEYS[3])");
  redisEval.mockResolvedValueOnce(0);expect((await verifyOtp("081234567890","123456")).ok).toBe(false);
 });
 it("rejects attempts after five failures",async()=>{redisEval.mockResolvedValueOnce(-1);expect(await verifyOtp("081234567890","123456")).toMatchObject({ok:false,reason:expect.stringContaining("Terlalu banyak")})});
});
