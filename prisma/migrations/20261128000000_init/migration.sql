-- CreateEnum
CREATE TYPE "PoolVisibility" AS ENUM ('PUBLIC', 'PRIVATE');

-- CreateEnum
CREATE TYPE "PoolMemberRole" AS ENUM ('MEMBER', 'STEWARD');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CHECKED_OUT', 'RETURNED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "EvidenceType" AS ENUM ('CHECK_IN', 'CHECK_OUT');

-- CreateEnum
CREATE TYPE "FundProposalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'EXECUTED');

-- CreateTable
CREATE TABLE "Pool" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "visibility" "PoolVisibility" NOT NULL DEFAULT 'PUBLIC',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pool_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoolMember" (
    "id" TEXT NOT NULL,
    "poolId" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "role" "PoolMemberRole" NOT NULL DEFAULT 'MEMBER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoolMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipment" (
    "id" TEXT NOT NULL,
    "contractId" TEXT NOT NULL,
    "poolId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "rules" JSONB,
    "depositAmount" TEXT NOT NULL DEFAULT '0',
    "rentalFee" TEXT NOT NULL DEFAULT '0',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "contractId" TEXT,
    "equipmentId" TEXT NOT NULL,
    "memberWallet" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "depositHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingStatusHistory" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evidence" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "type" "EvidenceType" NOT NULL,
    "ipfsHash" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "uploadedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceFund" (
    "id" TEXT NOT NULL,
    "poolId" TEXT NOT NULL,
    "balance" TEXT NOT NULL DEFAULT '0',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceFund_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FundProposal" (
    "id" TEXT NOT NULL,
    "contractId" TEXT,
    "fundId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "amount" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "status" "FundProposalStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FundProposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MemberReputation" (
    "id" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "completed" INTEGER NOT NULL DEFAULT 0,
    "lateReturns" INTEGER NOT NULL DEFAULT 0,
    "damageReports" INTEGER NOT NULL DEFAULT 0,
    "score" INTEGER NOT NULL DEFAULT 100,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberReputation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventCheckpoint" (
    "id" TEXT NOT NULL DEFAULT 'barrow-event-indexer',
    "ledgerSequence" INTEGER NOT NULL DEFAULT 0,
    "cursor" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EventCheckpoint_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pool_contractId_key" ON "Pool"("contractId");

-- CreateIndex
CREATE INDEX "PoolMember_wallet_idx" ON "PoolMember"("wallet");

-- CreateIndex
CREATE UNIQUE INDEX "PoolMember_poolId_wallet_key" ON "PoolMember"("poolId", "wallet");

-- CreateIndex
CREATE UNIQUE INDEX "Equipment_contractId_key" ON "Equipment"("contractId");

-- CreateIndex
CREATE INDEX "Equipment_poolId_idx" ON "Equipment"("poolId");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_contractId_key" ON "Booking"("contractId");

-- CreateIndex
CREATE INDEX "Booking_memberWallet_idx" ON "Booking"("memberWallet");

-- CreateIndex
CREATE INDEX "Booking_equipmentId_startAt_endAt_idx" ON "Booking"("equipmentId", "startAt", "endAt");

-- CreateIndex
CREATE INDEX "BookingStatusHistory_bookingId_idx" ON "BookingStatusHistory"("bookingId");

-- CreateIndex
CREATE INDEX "Evidence_bookingId_idx" ON "Evidence"("bookingId");

-- CreateIndex
CREATE INDEX "Evidence_ipfsHash_idx" ON "Evidence"("ipfsHash");

-- CreateIndex
CREATE UNIQUE INDEX "MaintenanceFund_poolId_key" ON "MaintenanceFund"("poolId");

-- CreateIndex
CREATE UNIQUE INDEX "FundProposal_contractId_key" ON "FundProposal"("contractId");

-- CreateIndex
CREATE UNIQUE INDEX "MemberReputation_wallet_key" ON "MemberReputation"("wallet");

-- AddForeignKey
ALTER TABLE "PoolMember" ADD CONSTRAINT "PoolMember_poolId_fkey" FOREIGN KEY ("poolId") REFERENCES "Pool"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_poolId_fkey" FOREIGN KEY ("poolId") REFERENCES "Pool"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingStatusHistory" ADD CONSTRAINT "BookingStatusHistory_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceFund" ADD CONSTRAINT "MaintenanceFund_poolId_fkey" FOREIGN KEY ("poolId") REFERENCES "Pool"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FundProposal" ADD CONSTRAINT "FundProposal_fundId_fkey" FOREIGN KEY ("fundId") REFERENCES "MaintenanceFund"("id") ON DELETE CASCADE ON UPDATE CASCADE;

