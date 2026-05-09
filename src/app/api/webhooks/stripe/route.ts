import { NextRequest, NextResponse } from 'next/server';
import { constructWebhookEvent } from '@/lib/stripe/client';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { sendOrderConfirmation, sendAdminNotification } from '@/lib/email/templates';
import { buildPOSOrder, pushOrderToPOS } from '@/lib/pos/pushOrder';
import { printOrderTicket } from '@/lib/printer/print';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature') || '';

  let event;
  try {
    event = constructWebhookEvent(body, signature);
  } catch (err: any) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        await handlePaymentSuccess(paymentIntent);
        break;
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        await handlePaymentFailure(paymentIntent);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Stripe webhook handler error:', err);
    return NextResponse.json({ error: 'Handler failed' }, { status: 500 });
  }
}

async function handlePaymentSuccess(paymentIntent: any) {
  const orderId = paymentIntent.metadata?.order_id;
  if (!orderId) {
    console.error('No order_id in payment intent metadata');
    return;
  }

  // Get the order
  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (!order) {
    console.error('Order not found:', orderId);
    return;
  }

  // Already processed — idempotent
  if (order.payment_status === 'paid') return;

  // Update payment record
  await supabaseAdmin
    .from('payments')
    .update({
      status: 'paid',
      stripe_payment_intent_id: paymentIntent.id,
      paid_at: new Date().toISOString(),
    })
    .eq('order_id', orderId);

  // Update order
  await supabaseAdmin
    .from('orders')
    .update({
      status: 'confirmed',
      payment_status: 'paid',
      payment_method: 'card',
      confirmed_at: new Date().toISOString(),
    })
    .eq('id', orderId);

  // Push to POS (best-effort)
  try {
    const posOrder = await buildPOSOrder(orderId);
    if (posOrder) await pushOrderToPOS(order.store_id, orderId, posOrder);
  } catch (e) {
    console.error('POS push failed:', e);
  }

  // Print kitchen ticket (best-effort)
  try {
    await printOrderTicket(order.store_id, orderId);
  } catch (e) {
    console.error('Kitchen print failed:', e);
  }

  // Send confirmation emails (best-effort)
  try {
    const { data: items } = await supabaseAdmin
      .from('order_items')
      .select('product_name, variant_name, quantity, unit_price')
      .eq('order_id', orderId);

    const emailItems = (items || []).map(i => ({
      name: i.product_name,
      variant: i.variant_name,
      quantity: i.quantity,
      price: i.unit_price,
      options: [] as string[],
    }));

    await Promise.all([
      sendOrderConfirmation(order.customer_email, {
        orderNumber: order.order_number,
        customerName: order.customer_name,
        orderType: order.order_type,
        items: emailItems,
        subtotal: order.subtotal,
        deliveryCharge: order.delivery_charge,
        discountAmount: order.discount_amount,
        total: order.total,
        allergyNotes: order.allergy_notes || undefined,
      }),
      sendAdminNotification({
        orderNumber: order.order_number,
        customerName: order.customer_name,
        orderType: order.order_type,
        items: emailItems,
        subtotal: order.subtotal,
        deliveryCharge: order.delivery_charge,
        discountAmount: order.discount_amount,
        total: order.total,
      }),
    ]);
  } catch (e) {
    console.error('Email send failed:', e);
  }
}

async function handlePaymentFailure(paymentIntent: any) {
  const orderId = paymentIntent.metadata?.order_id;
  if (!orderId) return;

  await supabaseAdmin
    .from('orders')
    .update({ payment_status: 'failed' })
    .eq('id', orderId);

  await supabaseAdmin
    .from('payments')
    .update({
      status: 'failed',
      failure_reason: paymentIntent.last_payment_error?.message || 'Payment failed',
    })
    .eq('order_id', orderId);
}
