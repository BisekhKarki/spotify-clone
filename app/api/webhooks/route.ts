import Stripe from "stripe";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/libs/stripe";

import {
  upsertPriceRecord,
  upsertProductRecord,
  manageSubscriptionStatusChange,
} from "@/libs/supabaseAdmin";

const relevantEvent = new Set([
  "product.created",
  "product.updated",
  "price.created",
  "price.updated",
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
]);

export async function POST(request: Request) {
  try {
    const body = await request.text();

    const headerList = await headers();
    const sig = headerList.get("stripe-signature");

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!sig || !webhookSecret) {
      console.error("Missing signature or webhook secret");
      return new NextResponse("Missing Stripe signature", { status: 400 });
    }

    let event: Stripe.Event;

    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);

    if (!relevantEvent.has(event.type)) {
      return NextResponse.json({ received: true });
    }

    switch (event.type) {
      case "product.created":
      case "product.updated":
        await upsertProductRecord(event.data.object as Stripe.Product);
        break;

      case "price.created":
      case "price.updated":
        await upsertPriceRecord(event.data.object as Stripe.Price);
        break;

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;

        await manageSubscriptionStatusChange(
          subscription.id,
          subscription.customer as string,
          event.type === "customer.subscription.created",
        );
        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.mode === "subscription") {
          await manageSubscriptionStatusChange(
            session.subscription as string,
            session.customer as string,
            true,
          );
        }
        break;
      }

      default:
        console.log("Unhandled event:", event.type);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook error:", error.message);
    return new NextResponse(`Webhook Error: ${error.message}`, {
      status: 400,
    });
  }
}
