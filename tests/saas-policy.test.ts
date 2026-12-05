import {describe,it,expect} from "vitest";
import {active,orderTotals,nextPayment,renewalDate,decodeProof,sameOrigin,productLimit,DAY} from "@/lib/saas/policy";
describe("SaaS free-first policy",()=>{
 it("calculates integer deposit and exact balance",()=>{expect(orderTotals(2600001,1,30)).toEqual({total:2600001,deposit:780001});expect(nextPayment({paid:780001,total:2600001,deposit:780001})).toBe(1820000)});
 it("rejects out of range price/quantity/percent",()=>{for(const args of [[0,1,30],[1000,21,30],[1000,1,101],[100000001,1,30]])expect(()=>orderTotals(args[0],args[1],args[2])).toThrow()});
 it("disables expired or suspended shop",()=>{const now=new Date("2026-12-06");expect(active({suspended:false,activeUntil:new Date(now.getTime()+DAY)},now)).toBe(true);expect(active({suspended:true,activeUntil:new Date(now.getTime()+DAY)},now)).toBe(false);expect(active({suspended:false,activeUntil:now},now)).toBe(false)});
 it("renewal extends current subscription or starts now",()=>{const now=new Date("2026-12-06");expect(renewalDate(new Date(now.getTime()+DAY),now).getTime()).toBe(now.getTime()+31*DAY);expect(renewalDate(new Date(now.getTime()-DAY),now).getTime()).toBe(now.getTime()+30*DAY)});
 it("enforces tier limits",()=>{expect(productLimit("TRIAL")).toBe(30);expect(productLimit("BUSINESS")).toBe(150)});
 it("rejects foreign origin and missing origin",()=>{expect(sameOrigin("https://evil.test","https://qurbi.test/api/saas")).toBe(false);expect(sameOrigin(null,"https://qurbi.test/api")).toBe(false);expect(sameOrigin("https://qurbi.test","https://qurbi.test/api")).toBe(true)});
 it("rejects non-image or oversized receipt",()=>{expect(()=>decodeProof("data:image/svg+xml;base64,PHN2Zz4=")).toThrow();expect(()=>decodeProof("data:image/jpeg;base64,AAAA")).toThrow();expect(()=>decodeProof("data:image/png;base64,"+"A".repeat(221000))).toThrow();expect(decodeProof("data:image/jpeg;base64,/9j/AA==").mime).toBe("image/jpeg")});
});
