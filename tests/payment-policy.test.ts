import {describe,it,expect} from "vitest";
import {paymentAmounts} from "@/lib/payment-policy";
import {checkoutSchema} from "@/lib/validators/checkout";
import {ownershipFilter,hashGuest} from "@/lib/order-access";
describe("Payment & order policy",()=>{
 it("calculates deposit and balance without rounding loss",()=>{expect(paymentAmounts(2600001,"DEPOSIT")).toEqual({dueNow:780001,remaining:1820000})});
 it("full amount is due for FULL",()=>{expect(paymentAmounts(2600000,"FULL")).toEqual({dueNow:2600000,remaining:0})});
 it("rejects invalid amount",()=>{for(const n of [0,-1,Infinity,NaN,2.5])expect(()=>paymentAmounts(n,"DEPOSIT")).toThrow()});
 const input={guestName:"Test User",guestPhone:"081234567890",paymentMethod:"qris",paymentPlan:"FULL",purpose:"QURBAN",deliveryType:"PICKUP",items:[{livestockId:"abc",quantity:1}]};
 it("rejects duplicate product lines",()=>{expect(checkoutSchema.safeParse({...input,items:[input.items[0],input.items[0]]}).success).toBe(false)});
 it("requires separate aqiqah data",()=>{expect(checkoutSchema.safeParse({...input,purpose:"AQIQAH"}).success).toBe(false);expect(checkoutSchema.safeParse({...input,purpose:"AQIQAH",aqiqahDetails:{childName:"A",eventDate:"2027-03-01"}}).success).toBe(true)});
 it("anonymous session cannot query arbitrary phone",()=>{expect(ownershipFilter(null)).toEqual({OR:[]})});
 it("guest ownership is cookie-bound",()=>{expect(ownershipFilter(null,"test")).toEqual({OR:[{userId:null,guestAccessHash:hashGuest("test")}]})});
 it("verified identity only exposes owned or guest orders for own phone",()=>{expect(ownershipFilter({user:{id:"user1",phone:"081234567890",role:"USER"},expires:""}, "guest-token")).toEqual({OR:[{userId:"user1"},{userId:null,guestPhone:"081234567890"}]})});
});
