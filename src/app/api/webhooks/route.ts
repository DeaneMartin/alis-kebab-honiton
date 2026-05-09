import { NextRequest, NextResponse } from 'next/server';
import { constructWebhookEvent } from '@/lib/stripe/client';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { buildPOSOrder, pushOrderToPOS } from '@/lib/pos/pushOrder';
import { printOrderTicket } from '@/lib/printer/print';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature')!;

  try {
    const event = constructWebhookEvent(body, signature);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const orderId = paymentIntent.metadata.order_id;

        if (orderId) {
          await supabaseAdmin
            .from('orders')
            .update({
              payment_status: 'paid',
              status: 'confirmed',
              confirmed_at: new Date().toISOString(),
            })
            .eq('id', orderId);

          await supabaseAdmin
            .from('payments')
            .update({
              status: 'paid',
              stripe_fee: paymentIntent.application_fee_amount
                ? paymentIntent.application_fee_amount / 100
                : null,
              net_amount: paymentIntent.amount / 100,
              metadata: JSON.stringify({
                payment_method: paymentIntent.payment_method,
              }),
            })
            .eq('stripe_payment_intent_id', paymentIntent.id);

          // Push to POS + auto-print kitchen ticket
          try {
            const { data: order } = await supabaseAdmin
              .from('orders')
              .select('store_id')
              .eq('id', orderId)
              .single();
            if (order) {
              const posOrder = await buildPOSOrder(orderId);
              if (posOrder) await pushOrderToPOS(order.store_id, orderId, posOrder);
              await printOrderTicket(order.store_id, orderId);
            }
          } catch (posErr) {
            console.error('POS/print failed (non-fatal):', posErr);
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        const orderId = paymentIntent.metadata.order_id;

        if (orderId) {
          await supabaseAdmin
            .from('orders')
            .update({ payment_status: 'failed' })
            .eq('id', orderId);
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Webhook error' }, { status: 400 });
  }
}
