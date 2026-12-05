import {beforeEach,describe,expect,it,vi} from "vitest";
import {NextRequest} from "next/server";
const db=vi.hoisted(()=>({
 user:{findUnique:vi.fn()},
 merchant:{findUnique:vi.fn(),count:vi.fn(),create:vi.fn()},
 merchantProduct:{findUnique:vi.fn(),updateMany:vi.fn(),update:vi.fn()},
 merchantOrder:{findUnique:vi.fn(),findFirst:vi.fn(),count:vi.fn(),create:vi.fn(),findMany:vi.fn(),update:vi.fn()},
 merchantPayment:{findFirst:vi.fn(),count:vi.fn(),update:vi.fn(),create:vi.fn()},
}));
const auth=vi.hoisted(()=>vi.fn());
vi.mock("@/auth",()=>({auth}));
vi.mock("@/lib/prisma",()=>({prisma:{...db,$transaction:(fn:(tx:typeof db)=>unknown)=>fn(db)},withDatabase:(fn:()=>unknown)=>fn()}));
import {GET,POST} from "@/app/api/saas/[action]/route";
const ctx=(action:string)=>({params:Promise.resolve({action})});
const request=(action:string,body?:unknown,origin="https://test.example")=>new NextRequest("https://test.example/api/saas/"+action,{method:body?"POST":"GET",headers:body?{"content-type":"application/json",origin}:undefined,body:body?JSON.stringify(body):undefined});
const shop={id:"shop-a",slug:"store-a",ownerId:"owner-a",suspended:false,activeUntil:new Date(Date.now()+86400000),depositEnabled:true,depositPercent:30};
const checkout={slug:"store-a",productId:"product-b",checkoutKey:"11111111-1111-4111-8111-111111111111",qty:1,purpose:"QURBAN",schedule:new Date(Date.now()+86400000*3).toISOString().slice(0,10),customerName:"Pelanggan",phone:"08123456789",notes:"",paymentPlan:"DEPOSIT"};
beforeEach(()=>{vi.resetAllMocks();auth.mockResolvedValue({user:{id:"user-a"}});db.user.findUnique.mockResolvedValue({googleSubject:"verified",email:"test@example.com"});db.merchant.findUnique.mockResolvedValue(shop);db.merchantOrder.count.mockResolvedValue(0)});
describe("SaaS route boundaries",()=>{
 it("denies unauthenticated merchant access",async()=>{auth.mockResolvedValue(null);expect((await GET(request("dashboard"),ctx("dashboard"))).status).toBe(401)});
 it("denies legacy identity without verified Google subject",async()=>{db.user.findUnique.mockResolvedValue({googleSubject:null});expect((await GET(request("dashboard"),ctx("dashboard"))).status).toBe(401)});
 it("rejects cross-origin write before data lookup",async()=>{expect((await POST(request("checkout",checkout,"https://evil.example"),ctx("checkout"))).status).toBe(403);expect(db.merchant.findUnique).not.toHaveBeenCalled()});
 it("scopes product by tenant and rejects cross-tenant checkout",async()=>{db.merchantProduct.findUnique.mockResolvedValue(null);expect((await POST(request("checkout",checkout),ctx("checkout"))).status).toBe(404);expect(db.merchantProduct.findUnique).toHaveBeenCalledWith({where:{merchantId_id:{merchantId:"shop-a",id:"product-b"}}});expect(db.merchantProduct.updateMany).not.toHaveBeenCalled()});
 it("rejects out of stock and does not insert order",async()=>{db.merchantProduct.findUnique.mockResolvedValue({id:"product-b",active:true,purpose:"BOTH",price:1000000});db.merchantProduct.updateMany.mockResolvedValue({count:0});expect((await POST(request("checkout",checkout),ctx("checkout"))).status).toBe(409);expect(db.merchantOrder.create).not.toHaveBeenCalled()});
 it("returns existing order for retry without reducing stock again",async()=>{db.merchantOrder.findUnique.mockResolvedValue({id:"prior"});const res=await POST(request("checkout",checkout),ctx("checkout"));expect(res.status).toBe(201);expect(await res.json()).toEqual({data:{id:"prior"}});expect(db.merchantProduct.updateMany).not.toHaveBeenCalled()});
 it("requires owner scope for receipt reads",async()=>{db.merchantPayment.findFirst.mockResolvedValue(null);expect((await GET(request("proof?id=foreign"),ctx("proof"))).status).toBe(404);expect(db.merchantPayment.findFirst).toHaveBeenCalledWith({where:{id:"foreign",order:{merchant:{ownerId:"user-a"}}},select:{proof:true,mime:true}})});
 it("does not approve another merchant's payment",async()=>{db.merchantPayment.findFirst.mockResolvedValue(null);expect((await POST(request("review-payment",{id:"foreign",approve:true}),ctx("review-payment"))).status).toBe(404);expect(db.merchantOrder.update).not.toHaveBeenCalled()});
 it("rejects replayed payment approvals",async()=>{db.merchantPayment.findFirst.mockResolvedValue({state:"APPROVED",order:{status:"PENDING"}});expect((await POST(request("review-payment",{id:"already",approve:true}),ctx("review-payment"))).status).toBe(409);expect(db.merchantOrder.update).not.toHaveBeenCalled()});
 it("prevents ordinary merchant from changing platform subscription",async()=>{vi.stubEnv("QURBI_ADMIN_EMAIL","admin@example.com");expect((await POST(request("suspend",{id:"store-b",suspended:true}),ctx("suspend"))).status).toBe(403);vi.unstubAllEnvs()});
});
