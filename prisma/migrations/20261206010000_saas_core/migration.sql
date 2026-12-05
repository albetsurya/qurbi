-- CreateTable
CREATE TABLE "Merchant" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "whatsapp" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "bankAccount" TEXT NOT NULL,
    "bankHolder" TEXT NOT NULL,
    "depositPercent" INTEGER NOT NULL DEFAULT 30,
    "depositEnabled" BOOLEAN NOT NULL DEFAULT true,
    "plan" TEXT NOT NULL DEFAULT 'TRIAL',
    "activeUntil" TIMESTAMP(3) NOT NULL,
    "suspended" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Merchant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MerchantProduct" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "purpose" "LivestockPurpose" NOT NULL,
    "type" "LivestockType" NOT NULL,
    "price" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MerchantProduct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MerchantOrder" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "checkoutKey" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "paid" INTEGER NOT NULL DEFAULT 0,
    "deposit" INTEGER NOT NULL,
    "purpose" "LivestockPurpose" NOT NULL,
    "schedule" TIMESTAMP(3) NOT NULL,
    "notes" TEXT NOT NULL DEFAULT '',
    "status" "OrderStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MerchantOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MerchantPayment" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "reference" TEXT NOT NULL,
    "proof" BYTEA NOT NULL,
    "mime" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'REVIEW',
    "reviewedAt" TIMESTAMP(3),
    "reviewerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MerchantPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MerchantSubscription" (
    "id" TEXT NOT NULL,
    "merchantId" TEXT NOT NULL,
    "plan" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "reference" TEXT NOT NULL,
    "proof" BYTEA NOT NULL,
    "mime" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewerId" TEXT,

    CONSTRAINT "MerchantSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_slug_key" ON "Merchant"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_ownerId_key" ON "Merchant"("ownerId");

-- CreateIndex
CREATE INDEX "MerchantProduct_merchantId_active_idx" ON "MerchantProduct"("merchantId", "active");

-- CreateIndex
CREATE UNIQUE INDEX "MerchantProduct_merchantId_id_key" ON "MerchantProduct"("merchantId", "id");

-- CreateIndex
CREATE INDEX "MerchantOrder_merchantId_status_idx" ON "MerchantOrder"("merchantId", "status");

-- CreateIndex
CREATE INDEX "MerchantOrder_merchantId_customerId_idx" ON "MerchantOrder"("merchantId", "customerId");

-- CreateIndex
CREATE UNIQUE INDEX "MerchantOrder_merchantId_id_key" ON "MerchantOrder"("merchantId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "MerchantOrder_merchantId_customerId_checkoutKey_key" ON "MerchantOrder"("merchantId", "customerId", "checkoutKey");

-- CreateIndex
CREATE INDEX "MerchantPayment_merchantId_orderId_state_idx" ON "MerchantPayment"("merchantId", "orderId", "state");

-- CreateIndex
CREATE INDEX "MerchantSubscription_merchantId_state_idx" ON "MerchantSubscription"("merchantId", "state");

-- AddForeignKey
ALTER TABLE "Merchant" ADD CONSTRAINT "Merchant_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MerchantProduct" ADD CONSTRAINT "MerchantProduct_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MerchantOrder" ADD CONSTRAINT "MerchantOrder_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MerchantOrder" ADD CONSTRAINT "MerchantOrder_merchantId_productId_fkey" FOREIGN KEY ("merchantId", "productId") REFERENCES "MerchantProduct"("merchantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MerchantOrder" ADD CONSTRAINT "MerchantOrder_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MerchantPayment" ADD CONSTRAINT "MerchantPayment_merchantId_orderId_fkey" FOREIGN KEY ("merchantId", "orderId") REFERENCES "MerchantOrder"("merchantId", "id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MerchantSubscription" ADD CONSTRAINT "MerchantSubscription_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Database invariants for the merchant ledger and catalog.
ALTER TABLE "Merchant" ADD CONSTRAINT "Merchant_dp_range" CHECK ("depositPercent" BETWEEN 10 AND 90);
ALTER TABLE "Merchant" ADD CONSTRAINT "Merchant_plan_check" CHECK ("plan" IN ('TRIAL','STARTER','BUSINESS'));
ALTER TABLE "MerchantProduct" ADD CONSTRAINT "MerchantProduct_stock_price" CHECK ("stock">=0 AND "price">=1000 AND "price"<=100000000);
ALTER TABLE "MerchantOrder" ADD CONSTRAINT "MerchantOrder_amount_check" CHECK ("qty">0 AND "total"="qty"*"unitPrice" AND "deposit">0 AND "deposit"<="total" AND "paid">=0 AND "paid"<="total");
ALTER TABLE "MerchantPayment" ADD CONSTRAINT "MerchantPayment_amount_state" CHECK ("amount">0 AND "state" IN ('REVIEW','APPROVED','REJECTED') AND octet_length("proof")<=153600);
ALTER TABLE "MerchantSubscription" ADD CONSTRAINT "MerchantSubscription_amount_state" CHECK ("amount">0 AND "state" IN ('REVIEW','APPROVED','REJECTED') AND "plan" IN ('STARTER','BUSINESS') AND octet_length("proof")<=153600);
CREATE UNIQUE INDEX "MerchantPayment_one_review" ON "MerchantPayment"("merchantId","orderId") WHERE "state"='REVIEW';
CREATE UNIQUE INDEX "MerchantSubscription_one_review" ON "MerchantSubscription"("merchantId") WHERE "state"='REVIEW';
