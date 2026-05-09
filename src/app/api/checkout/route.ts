import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { createPaymentIntent } from '@/lib/stripe/client';
import { sendOrderConfirmation, sendAdminNotification } from '@/lib/email/templates';
import { validateDiscount, computeDiscountAmount } from '@/lib/discounts';
import { buildPOSOrder, pushOrderToPOS } from '@/lib/pos/pushOrder';
import { printOrderTicket } from '@/lib/printer/print';
import type { BasketItem } from '@/types';

const round2 = (n: number) => Math.round(n * 100) / 100;

interface PricedItem {
  product_id: string;
  product_name: string;
  variant_name: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
  special_instructions: string | null;
  options: Array<{ option_name: string; choice_name: string; price_adjustment: number }>;
  addons: Array<{ addon_name: string; price: number; quantity: number }>;
}

/**
 * Recompute item prices from the DB so the client cannot tamper with totals.
 * Returns priced items + a server-trusted subtotal.
 */
async function priceBasket(items: BasketItem[]): Promise<{ priced: PricedItem[]; subtotal: number; error?: string }> {
  const priced: PricedItem[] = [];
  let subtotal = 0;

  for (const item of items) {
    if (!item?.product?.id || !Number.isFinite(item.quantity) || item.quantity <= 0) {
      return { priced: [], subtotal: 0, error: 'Invalid basket item' };
    }

    const { data: product } = await supabaseAdmin
      .from('products')
      .select('id, name, base_price, is_active')
      .eq('id', item.product.id)
      .single();

    if (!product || !product.is_active) {
      return { priced: [], subtotal: 0, error: `Product unavailable: ${item.product?.name || 'unknown'}` };
    }

    let basePrice = Number(product.base_price);
    let variantName: string | null = null;

    if (item.variant?.id) {
      const { data: variant } = await supabaseAdmin
        .from('product_variants')
        .select('id, name, price_adjustment, is_active')
        .eq('id', item.variant.id)
        .eq('product_id', product.id)
        .single();

      if (!variant || !variant.is_active) {
        return { priced: [], subtotal: 0, error: `Variant unavailable for ${product.name}` };
      }
      basePrice += Number(variant.price_adjustment);
      variantName = variant.name;
    }

    const optionRows: PricedItem['options'] = [];
    let optionsAdjust = 0;
    if (item.selectedOptions) {
      for (const [, choiceIds] of Object.entries(item.selectedOptions)) {
        for (const choiceId of choiceIds || []) {
          const { data: choice } = await supabaseAdmin
            .from('product_option_choices')
            .select('id, name, price_adjustment, option_id, product_options!inner(name, product_id)')
            .eq('id', choiceId)
            .single();

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const choiceData = choice as any;
          if (!choiceData || choiceData.product_options?.product_id !== product.id) {
            return { priced: [], subtotal: 0, error: `Invalid option for ${product.name}` };
          }
          const adjust = Number(choiceData.price_adjustment) || 0;
          optionsAdjust += adjust;
          optionRows.push({
            option_name: choiceData.product_options.name,
            choice_name: choiceData.name,
            price_adjustment: adjust,
          });
        }
      }
    }

    const addonRows: PricedItem['addons'] = [];
    let addonsTotal = 0;
    if (item.selectedAddons) {
      for (const a of item.selectedAddons) {
        const { data: addon } = await supabaseAdmin
          .from('product_addons')
          .select('id, name, price, is_active')
          .eq('id', a.addon.id)
          .eq('product_id', product.id)
          .single();
        if (!addon || !addon.is_active) {
          return { priced: [], subtotal: 0, error: `Addon unavailable for ${product.name}` };
        }
        const qty = Math.max(1, Math.floor(Number(a.quantity) || 1));
        const price = Number(addon.price);
        addonsTotal += price * qty;
        addonRows.push({ addon_name: addon.name, price, quantity: qty });
      }
    }

    const unitPrice = round2(basePrice + optionsAdjust + addonsTotal);
    const lineTotal = round2(unitPrice * item.quantity);

    priced.push({
      product_id: product.id,
      product_name: product.name,
      variant_name: variantName,
      quantity: item.quantity,
      unit_price: unitPrice,
      total_price: lineTotal,
      special_instructions: item.specialInstructions || null,
      options: optionRows,
      addons: addonRows,
    });

    subtotal += lineTotal;
  }

  return { priced, subtotal: round2(subtotal) };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      items,
      orderType,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      discountCode,
      allergyNotes,
      specialInstructions,
      paymentMethod,
      marketingConsent,
    } = body;

    // Validation
    if (!items?.length || !orderType || !customerName || !customerEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (!['collection', 'delivery'].includes(orderType)) {
      return NextResponse.json({ error: 'Invalid order type' }, { status: 400 });
    }
    if (!['card', 'cash'].includes(paymentMethod)) {
      return NextResponse.json({ error: 'Invalid payment method' }, { status: 400 });
    }

    // Get store
    const { data: store } = await supabaseAdmin
      .from('stores')
      .select('*')
      .limit(1)
      .single();

    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 500 });
    }

    if (store.online_status !== 'open') {
      return NextResponse.json(
        { error: store.paused_message || 'Sorry, we’re not taking orders right now.' },
        { status: 400 }
      );
    }
    if (orderType === 'delivery' && !store.delivery_enabled) {
      return NextResponse.json({ error: 'Delivery is currently unavailable.' }, { status: 400 });
    }
    if (orderType === 'collection' && !store.collection_enabled) {
      return NextResponse.json({ error: 'Collection is currently unavailable.' }, { status: 400 });
    }
    if (paymentMethod === 'card' && !store.card_payment_enabled) {
      return NextResponse.json({ error: 'Card payments are currently disabled.' }, { status: 400 });
    }
    if (paymentMethod === 'cash' && !store.cash_payment_enabled) {
      return NextResponse.json({ error: 'Cash payments are currently disabled.' }, { status: 400 });
    }

    // Recompute item prices from DB (NEVER trust client totals)
    const { priced, subtotal, error: priceError } = await priceBasket(items as BasketItem[]);
    if (priceError) {
      return NextResponse.json({ error: priceError }, { status: 400 });
    }

    const deliveryCharge = orderType === 'delivery' ? Number(store.delivery_charge) : 0;

    // Minimum order check
    const minOrder =
      orderType === 'delivery'
        ? Number(store.min_order_delivery)
        : Number(store.min_order_collection || 0);
    if (subtotal < minOrder) {
      return NextResponse.json(
        { error: `Minimum order for ${orderType} is £${minOrder.toFixed(2)}` },
        { status: 400 }
      );
    }

    // Discount (server-side validated)
    let discountAmount = 0;
    let appliedDiscountCode: string | null = null;
    if (discountCode) {
      const valid = await validateDiscount(store.id, discountCode, subtotal);
      if (valid.error) {
        return NextResponse.json({ error: valid.error }, { status: 400 });
      }
      if (valid.discount) {
        discountAmount = computeDiscountAmount(valid.discount, subtotal);
        appliedDiscountCode = valid.discount.code;
      }
    }

    const total = Math.max(0, round2(subtotal + deliveryCharge - discountAmount));

    // Find or create customer
    let customerId: string | null = null;

    const { data: existingCustomer } = await supabaseAdmin
      .from('customers')
      .select('id')
      .eq('store_id', store.id)
      .eq('email', customerEmail)
      .single();

    if (existingCustomer) {
      customerId = existingCustomer.id;
      await supabaseAdmin
        .from('customers')
        .update({ last_order_at: new Date().toISOString() })
        .eq('id', customerId);
    } else {
      const nameParts = customerName.split(' ');
      const { data: newCustomer } = await supabaseAdmin
        .from('customers')
        .insert({
          store_id: store.id,
          first_name: nameParts[0] || customerName,
          last_name: nameParts.slice(1).join(' ') || '',
          email: customerEmail,
          phone: customerPhone || null,
          marketing_consent: !!marketingConsent,
          total_orders: 0,
          total_spent: 0,
        })
        .select('id')
        .single();

      if (newCustomer) customerId = newCustomer.id;

      if (marketingConsent && newCustomer) {
        await supabaseAdmin.from('marketing_consent').insert({
          customer_id: newCustomer.id,
          email_marketing: true,
          consent_source: 'checkout',
        });
      }
    }

    // Save delivery address
    let deliveryAddressId: string | null = null;
    if (orderType === 'delivery' && deliveryAddress && customerId) {
      const { data: addr } = await supabaseAdmin
        .from('addresses')
        .insert({
          customer_id: customerId,
          line1: deliveryAddress.line1,
          line2: deliveryAddress.line2 || null,
          town: deliveryAddress.town,
          county: deliveryAddress.county || null,
          postcode: deliveryAddress.postcode,
          label: 'Delivery',
          is_default: true,
        })
        .select('id')
        .single();

      if (addr) deliveryAddressId = addr.id;
    }

    // Generate order number
    const today = new Date();
    const dateStr = today.toISOString().slice(2, 10).replace(/-/g, '');
    const { count } = await supabaseAdmin
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString().slice(0, 10));
    const orderNumber = `AKH-${dateStr}-${String((count || 0) + 1).padStart(4, '0')}`;

    // Create order
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        store_id: store.id,
        customer_id: customerId,
        order_number: orderNumber,
        order_type: orderType,
        status: 'pending',
        payment_status: 'pending',
        subtotal,
        delivery_charge: deliveryCharge,
        discount_amount: discountAmount,
        discount_code: appliedDiscountCode,
        total,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone || null,
        allergy_notes: allergyNotes || null,
        special_instructions: specialInstructions || null,
        delivery_address_id: deliveryAddressId,
        delivery_address_snapshot: deliveryAddress ? JSON.stringify(deliveryAddress) : null,
        payment_method: paymentMethod,
      })
      .select('*')
      .single();

    if (orderError || !order) {
      console.error('Order creation error:', orderError);
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // Create order items (with server-priced data)
    for (const p of priced) {
      const { data: orderItem } = await supabaseAdmin
        .from('order_items')
        .insert({
          order_id: order.id,
          product_id: p.product_id,
          product_name: p.product_name,
          variant_name: p.variant_name,
          quantity: p.quantity,
          unit_price: p.unit_price,
          total_price: p.total_price,
          special_instructions: p.special_instructions,
        })
        .select('id')
        .single();

      if (!orderItem) continue;

      for (const o of p.options) {
        await supabaseAdmin.from('order_item_options').insert({
          order_item_id: orderItem.id,
          option_name: o.option_name,
          choice_name: o.choice_name,
          price_adjustment: o.price_adjustment,
        });
      }
      for (const a of p.addons) {
        await supabaseAdmin.from('order_item_addons').insert({
          order_item_id: orderItem.id,
          addon_name: a.addon_name,
          price: a.price,
          quantity: a.quantity,
        });
      }
    }

    // Card payment — create PaymentIntent
    if (paymentMethod === 'card') {
      try {
        const paymentIntent = await createPaymentIntent(
          total,
          order.id,
          customerEmail,
          { order_number: orderNumber }
        );

        await supabaseAdmin
          .from('orders')
          .update({ stripe_payment_intent_id: paymentIntent.id })
          .eq('id', order.id);

        await supabaseAdmin.from('payments').insert({
          order_id: order.id,
          stripe_payment_intent_id: paymentIntent.id,
          amount: total,
          currency: 'gbp',
          status: 'pending',
          method: 'card',
        });

        return NextResponse.json({
          orderId: order.id,
          orderNumber,
          clientSecret: paymentIntent.client_secret,
        });
      } catch (stripeError) {
        console.error('Stripe error:', stripeError);
        await supabaseAdmin
          .from('orders')
          .update({ payment_status: 'failed' })
          .eq('id', order.id);
        return NextResponse.json(
          { error: 'Payment setup failed. Check Stripe configuration.' },
          { status: 500 }
        );
      }
    }

    // Cash order — pending until collected/delivered
    await supabaseAdmin.from('payments').insert({
      order_id: order.id,
      amount: total,
      currency: 'gbp',
      status: 'pending',
      method: 'cash',
    });

    // Cash orders are confirmed immediately by the staff workflow
    await supabaseAdmin
      .from('orders')
      .update({ status: 'confirmed', confirmed_at: new Date().toISOString() })
      .eq('id', order.id);

    // Push to POS (cash flow — card flow does this on payment_intent.succeeded)
    try {
      const posOrder = await buildPOSOrder(order.id);
      if (posOrder) await pushOrderToPOS(store.id, order.id, posOrder);
    } catch (posErr) {
      console.error('POS push failed (non-fatal):', posErr);
    }

    // Print kitchen ticket (best-effort)
    try {
      await printOrderTicket(store.id, order.id);
    } catch (printErr) {
      console.error('Kitchen print failed (non-fatal):', printErr);
    }

    // Send confirmation emails (non-fatal)
    try {
      const itemsForEmail = priced.map((p) => ({
        name: p.product_name,
        variant: p.variant_name,
        quantity: p.quantity,
        price: p.unit_price,
        options: p.options.map((o) => `${o.option_name}: ${o.choice_name}`),
      }));

      await Promise.all([
        sendOrderConfirmation(customerEmail, {
          orderNumber,
          customerName,
          orderType,
          items: itemsForEmail,
          subtotal,
          deliveryCharge,
          discountAmount,
          total,
          allergyNotes: allergyNotes || undefined,
        }),
        sendAdminNotification({
          orderNumber,
          customerName,
          orderType,
          items: itemsForEmail,
          subtotal,
          deliveryCharge,
          discountAmount,
          total,
        }),
      ]);
    } catch (emailError) {
      console.error('Email send error (non-fatal):', emailError);
    }

    return NextResponse.json({ orderId: order.id, orderNumber });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
