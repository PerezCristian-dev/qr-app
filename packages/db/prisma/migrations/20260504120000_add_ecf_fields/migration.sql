-- CreateEnum
CREATE TYPE "EcfStatus" AS ENUM ('NONE', 'PENDING_PAYMENT', 'PENDING_REVIEW', 'IN_PROGRESS', 'ACTIVE', 'SUSPENDED', 'REJECTED');

-- CreateEnum
CREATE TYPE "OrderEcfStatus" AS ENUM ('NONE', 'PENDING', 'ISSUED', 'FAILED', 'EXEMPT');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "ecfNumber" TEXT,
ADD COLUMN     "ecfPdfUrl" TEXT,
ADD COLUMN     "paidAt" TIMESTAMP(3),
DROP COLUMN "ecfStatus",
ADD COLUMN     "ecfStatus" "OrderEcfStatus" NOT NULL DEFAULT 'NONE';

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "ecfBusinessName" TEXT,
ADD COLUMN     "ecfCertExpiry" TIMESTAMP(3),
ADD COLUMN     "ecfEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "ecfOnboardingData" JSONB,
ADD COLUMN     "ecfProviderId" TEXT,
ADD COLUMN     "ecfProviderToken" TEXT,
ADD COLUMN     "ecfRnc" TEXT,
ADD COLUMN     "ecfStatus" "EcfStatus" NOT NULL DEFAULT 'NONE';

-- AlterTable
ALTER TABLE "User" DROP COLUMN "isPideloStaff",
ADD COLUMN     "isMeseroStaff" BOOLEAN NOT NULL DEFAULT false;

