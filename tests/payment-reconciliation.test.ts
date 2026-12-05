import { beforeEach, describe, expect, it, vi } from "vitest";
import { Prisma } from "@prisma/client";
const tx=vi.hoisted(()=>({
 payment:{findUnique:vi.fn(),update:vi.fn()},
 order:{update:vi.fn(),updateMany:vi.fn()},
 livestock:{update:vi.fn()},
}));
vi.mock("@/lib/prisma",()=>({prisma:{$transaction:(fn:(t:typeof tx)=>unknown)=>fn(tx)}}));
import {reconcileGatewayResult} from "@/lib/payment-reconciliation";
const decimal=(n:number)=>new Prisma.Decimal(n);
const fixture=(status="PENDING",amountPaid=0,amount=300)=>({
 id:"p1",orderId:"o1",status,amount:decimal(amount),
 order:{status:"PENDING",amountPaid:decimal(amountPaid),totalAmount:decimal(1000),
 items:[{livestockId:"l1",quantity:2}],payments:[{id:"p1",status}]}
});
const gateway=(status:string,amount=300)=>({order:{invoice_number:"invoice",amount},transaction:{status}});
beforeEach(()=>{vi.resetAllMocks();tx.order.updateMany.mockResolvedValue({count:1})});
describe("DOKU ledger reconciliation",()=>{
 it("rejects incorrect amount without writes",async()=>{tx.payment.findUnique.mockResolvedValue(fixture());expect(await reconcileGatewayResult(gateway("SUCCESS",301))).toBe("MISMATCH");expect(tx.payment.update).not.toHaveBeenCalled()});
 it("applies deposit without marking full payment",async()=>{tx.payment.findUnique.mockResolvedValue(fixture());expect(await reconcileGatewayResult(gateway("SUCCESS"))).toBe("OK");expect(tx.order.update).toHaveBeenCalledWith({where:{id:"o1"},data:{amountPaid:decimal(300)}})});
 it("settles order only after full amount",async()=>{tx.payment.findUnique.mockResolvedValue(fixture("PENDING",300,700));expect(await reconcileGatewayResult(gateway("SUCCESS",700))).toBe("OK");expect(tx.order.update).toHaveBeenCalledWith({where:{id:"o1"},data:{amountPaid:decimal(1000),status:"PAID",paidAt:expect.any(Date)}})});
 it("does not double count duplicate success",async()=>{tx.payment.findUnique.mockResolvedValue(fixture("PAID",300));expect(await reconcileGatewayResult(gateway("SUCCESS"))).toBe("OK");expect(tx.order.update).not.toHaveBeenCalled()});
 it("releases unpaid reservation on provider expiry",async()=>{tx.payment.findUnique.mockResolvedValue(fixture());expect(await reconcileGatewayResult(gateway("EXPIRED"))).toBe("OK");expect(tx.livestock.update).toHaveBeenCalledWith({where:{id:"l1"},data:{stock:{increment:2}}})});
 it("keeps reservation when balance expires after deposit",async()=>{tx.payment.findUnique.mockResolvedValue(fixture("PENDING",300,700));expect(await reconcileGatewayResult(gateway("EXPIRED",700))).toBe("OK");expect(tx.livestock.update).not.toHaveBeenCalled()});
 it("flags late payment after expiry for operator review",async()=>{tx.payment.findUnique.mockResolvedValue(fixture("EXPIRED"));expect(await reconcileGatewayResult(gateway("SUCCESS"))).toBe("REVIEW");expect(tx.order.update).not.toHaveBeenCalled()});
});
