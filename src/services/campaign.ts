import { Prisma, PaymentStatus, PaymentType, OrderStatus, SenderRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { generateCodeNumber } from '@/lib/utils';

export interface LaunchCampaignSummary {
  id: string;
  slug: string;
  name: string;
  headline: string;
  description: string;
  launchPricePaise: number;
  advancePaise: number;
  finalPaise: number;
  maxBookings: number;
  confirmedBookings: number;
  remainingBookings: number;
  isActive: boolean;
  isAvailable: boolean;
  startsAt: string | null;
  endsAt: string | null;
  includedFeatures: string[];
  excludedFeatures: string[];
  terms: string[];
  databaseUnavailable?: boolean;
}

export async function getLaunchCampaignSummary(): Promise<LaunchCampaignSummary | null> {
  const campaign = await prisma.campaign.findUnique({
    where: { slug: 'launch-299' },
    include: {
      _count: {
        select: { bookings: true },
      },
    },
  });

  if (!campaign) return null;

  const now = Date.now();
  const started = !campaign.startsAt || campaign.startsAt.getTime() <= now;
  const notEnded = !campaign.endsAt || campaign.endsAt.getTime() >= now;
  const confirmedBookings = campaign._count.bookings;
  const remainingBookings = Math.max(0, campaign.maxBookings - confirmedBookings);
  const isAvailable = campaign.isActive && started && notEnded && remainingBookings > 0;

  return {
    id: campaign.id,
    slug: campaign.slug,
    name: campaign.name,
    headline: campaign.headline,
    description: campaign.description,
    launchPricePaise: campaign.launchPricePaise,
    advancePaise: campaign.advancePaise,
    finalPaise: campaign.finalPaise,
    maxBookings: campaign.maxBookings,
    confirmedBookings,
    remainingBookings,
    isActive: campaign.isActive,
    isAvailable,
    startsAt: campaign.startsAt?.toISOString() ?? null,
    endsAt: campaign.endsAt?.toISOString() ?? null,
    includedFeatures: Array.isArray(campaign.includedFeatures)
      ? (campaign.includedFeatures as string[])
      : [],
    excludedFeatures: Array.isArray(campaign.excludedFeatures)
      ? (campaign.excludedFeatures as string[])
      : [],
    terms: Array.isArray(campaign.terms) ? (campaign.terms as string[]) : [],
  };
}

/**
 * Transaction-safe payment verification + launch campaign booking + invoice generation.
 * Uses PostgreSQL row-level locking (FOR UPDATE) inside a Serializable transaction
 * so concurrent verified advance payments can NEVER exceed campaign.maxBookings (100).
 */
export async function finalizeVerifiedPaymentTx(params: {
  paymentId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  verifiedByAdminId?: string;
  actorRole: SenderRole;
  note?: string;
}) {
  return prisma.$transaction(
    async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: params.paymentId },
        include: {
          order: true,
          quotation: true,
          invoice: true,
          campaignBooking: true,
        },
      });

      if (!payment) {
        throw new Error('Payment record not found.');
      }

      // Idempotent guard: never double-verify or double-book
      if (payment.status === PaymentStatus.VERIFIED) {
        return { payment, alreadyVerified: true, bookingNumber: payment.campaignBooking?.bookingNumber ?? null, invoice: payment.invoice };
      }

      let assignedBookingNumber: number | null = null;

      // Launch offer booking check with row-level lock
      const isAdvanceOrFull =
        payment.paymentType === PaymentType.ADVANCE || payment.paymentType === PaymentType.FULL;
      if (payment.order.isLaunchOffer && isAdvanceOrFull && !payment.campaignBooking) {
        const campaignSlug = 'launch-299';
        const lockedRows = await tx.$queryRaw<
          Array<{ id: string; maxBookings: number; isActive: boolean }>
        >`SELECT id, "maxBookings", "isActive" FROM "Campaign" WHERE slug = ${campaignSlug} FOR UPDATE`;

        const lockedCampaign = lockedRows[0];
        if (!lockedCampaign || !lockedCampaign.isActive) {
          throw new Error('Launch offer campaign is no longer active.');
        }

        const existingForOrder = await tx.campaignBooking.findUnique({
          where: { orderId: payment.order.id },
        });

        if (!existingForOrder) {
          const currentCount = await tx.campaignBooking.count({
            where: { campaignId: lockedCampaign.id },
          });
          if (currentCount >= lockedCampaign.maxBookings) {
            throw new Error(
              `Launch offer limit of ${lockedCampaign.maxBookings} confirmed bookings has been reached.`
            );
          }

          assignedBookingNumber = currentCount + 1;
          await tx.campaignBooking.create({
            data: {
              campaignId: lockedCampaign.id,
              orderId: payment.order.id,
              paymentId: payment.id,
              bookingNumber: assignedBookingNumber,
              metadata: {
                verifiedAt: new Date().toISOString(),
                amountPaise: payment.amountPaise,
              },
            },
          });
        } else {
          assignedBookingNumber = existingForOrder.bookingNumber;
        }
      }

      const verifiedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.VERIFIED,
          razorpayPaymentId: params.razorpayPaymentId ?? payment.razorpayPaymentId,
          razorpaySignature: params.razorpaySignature ?? payment.razorpaySignature,
          verifiedByAdminId: params.verifiedByAdminId ?? payment.verifiedByAdminId,
          verifiedAt: new Date(),
        },
      });

      // Compute cumulative verified payment amount for this order
      const agg = await tx.payment.aggregate({
        where: {
          orderId: payment.order.id,
          status: PaymentStatus.VERIFIED,
        },
        _sum: { amountPaise: true },
      });
      const totalVerifiedPaise = agg._sum.amountPaise ?? 0;

      const quotationTotal = payment.quotation?.totalPricePaise ?? null;
      const isFullyPaid =
        payment.paymentType === PaymentType.FULL ||
        (quotationTotal !== null && totalVerifiedPaise >= quotationTotal) ||
        payment.paymentType === PaymentType.FINAL;

      let nextOrderStatus: OrderStatus = payment.order.status;
      if (isFullyPaid) {
        if (
          payment.order.status === OrderStatus.WAITING_FOR_FINAL_PAYMENT ||
          payment.order.status === OrderStatus.PREVIEW_READY ||
          payment.order.status === OrderStatus.REVISION
        ) {
          nextOrderStatus = OrderStatus.COMPLETED;
        } else if (
          payment.order.status === OrderStatus.WAITING_FOR_ADVANCE ||
          payment.order.status === OrderStatus.QUOTATION_SENT ||
          payment.order.status === OrderStatus.UNDER_REVIEW ||
          payment.order.status === OrderStatus.NEW_REQUEST
        ) {
          nextOrderStatus = OrderStatus.CONFIRMED;
        }
      } else if (payment.paymentType === PaymentType.ADVANCE) {
        if (
          payment.order.status === OrderStatus.WAITING_FOR_ADVANCE ||
          payment.order.status === OrderStatus.QUOTATION_SENT ||
          payment.order.status === OrderStatus.UNDER_REVIEW ||
          payment.order.status === OrderStatus.NEW_REQUEST
        ) {
          nextOrderStatus = OrderStatus.CONFIRMED;
        }
      }

      await tx.order.update({
        where: { id: payment.order.id },
        data: {
          status: nextOrderStatus,
          sourceCodeUnlocked: payment.order.sourceCodeUnlocked || isFullyPaid,
        },
      });

      await tx.orderActivity.create({
        data: {
          orderId: payment.order.id,
          actorUserId: params.verifiedByAdminId ?? payment.userId,
          actorRole: params.actorRole,
          action: 'PAYMENT_VERIFIED',
          fromStatus: payment.order.status,
          toStatus: nextOrderStatus,
          note:
            params.note ||
            `${payment.paymentType} payment of ₹${(payment.amountPaise / 100).toFixed(2)} verified.${
              assignedBookingNumber ? ` Launch slot #${assignedBookingNumber} reserved.` : ''
            }`,
          metadata: {
            paymentId: payment.id,
            provider: payment.provider,
            amountPaise: payment.amountPaise,
            bookingNumber: assignedBookingNumber,
          } as Prisma.InputJsonValue,
        },
      });

      let invoice = payment.invoice;
      if (!invoice) {
        const lineItems = [
          {
            title: `${payment.order.isLaunchOffer ? 'Launch Offer — ' : ''}${payment.paymentType} Payment (${payment.order.orderNumber})`,
            quantity: 1,
            unitPricePaise: payment.amountPaise,
            totalPaise: payment.amountPaise,
          },
        ];
        invoice = await tx.invoice.create({
          data: {
            invoiceNumber: generateCodeNumber('INV'),
            orderId: payment.order.id,
            paymentId: payment.id,
            customerName: payment.order.customerName,
            customerEmail: payment.order.customerEmail,
            customerPhone: payment.order.customerPhone,
            lineItems: lineItems as Prisma.InputJsonValue,
            subtotalPaise: payment.amountPaise,
            taxPaise: 0,
            totalPaise: payment.amountPaise,
            amountPaidPaise: payment.amountPaise,
            notes: assignedBookingNumber
              ? `Confirmed Launch Offer Booking #${assignedBookingNumber}`
              : 'Verified payment receipt issued by FirstFolio Studio.',
          },
        });
      }

      return {
        payment: verifiedPayment,
        alreadyVerified: false,
        bookingNumber: assignedBookingNumber,
        invoice,
        nextOrderStatus,
        isFullyPaid,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 5000,
      timeout: 10000,
    }
  );
}
