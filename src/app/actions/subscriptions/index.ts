import { db } from "@/lib/prisma";
import { and, or } from "@prisma/orm-postgres/orm-client";
import { safeAction } from "..";

export function getActiveSubscriptions(userId: string) {
  return safeAction(async () => {
    const currentDate = new Date();
    return await db.orm.public.Subscription.where({ userId })
      .where((s) =>
        or(
          s.status.eq("LIFETIME"),
          and(
            s.lastBillingDate.lte(currentDate),
            s.nextBillingDate.gte(currentDate),
          ),
        ),
      )
      .orderBy((s) => s.createdAt.desc())
      .all();
  });
}

export function getExpiredSubscriptions(userId: string) {
  return safeAction(async () => {
    const currentDate = new Date();
    return await db.orm.public.Subscription.where({ userId })
      .where((s) => s.nextBillingDate.lt(currentDate))
      .orderBy((s) => s.createdAt.desc())
      .all();
  });
}

export function getUserPaymentHistory(userId: string) {
  return safeAction(async () => {
    return await db.orm.public.Payment.where({ userId })
      .include("subscription")
      .orderBy((p) => p.createdAt.desc())
      .all();
  });
}
