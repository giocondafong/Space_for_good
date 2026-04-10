import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe   = new Stripe(process.env.STRIPE_SECRET_KEY);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Exchange rates (update via cron in production)
const RATES = {
  USD: 1, MXN: 17.2, ARS: 850, BRL: 4.97,
  EUR: 0.92, GBP: 0.79, CLP: 950, COP: 4000,
  PEN: 3.7, JPY: 149, CNY: 7.24, INR: 83.1,
};

// ─── Create escrow payment ─────────────────────────────────
export async function createEscrowPayment({
  amount, currency = 'MXN',
  companyId, professionalId, projectId,
  description,
}) {
  const amountInUSD = amount / (RATES[currency] || 1);
  const amountInCents = Math.round(amountInUSD * 100);
  const viokoCut = Math.round(amountInCents * 0.02); // 2% commission

  // Create Stripe Payment Intent (funds held in escrow)
  const paymentIntent = await stripe.paymentIntents.create({
    amount:   amountInCents,
    currency: 'usd',
    capture_method: 'manual', // Manual capture = escrow
    metadata: {
      platform:        'vioko',
      company_id:      companyId,
      professional_id: professionalId,
      project_id:      projectId,
      original_currency: currency,
      original_amount: amount.toString(),
      vioko_commission: viokoCut.toString(),
    },
    description,
  });

  // Save to DB
  const { data, error } = await supabase
    .from('payments')
    .insert({
      stripe_payment_intent_id: paymentIntent.id,
      amount,
      currency,
      amount_usd:        amountInUSD,
      company_id:        companyId,
      professional_id:   professionalId,
      project_id:        projectId,
      status:            'escrow',
      vioko_commission:  viokoCut / 100,
      description,
      created_at:        new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw new Error(`Payment save error: ${error.message}`);

  return {
    paymentId:     data.id,
    clientSecret:  paymentIntent.client_secret,
    status:        'escrow',
    amountUSD:     amountInUSD,
    viokoCommission: viokoCut / 100,
  };
}

// ─── Release escrow (project completed) ───────────────────
export async function releaseEscrow(paymentId) {
  const { data: payment } = await supabase
    .from('payments')
    .select('stripe_payment_intent_id')
    .eq('id', paymentId)
    .single();

  // Capture the payment (release from escrow)
  await stripe.paymentIntents.capture(payment.stripe_payment_intent_id);

  await supabase
    .from('payments')
    .update({ status: 'released', released_at: new Date().toISOString() })
    .eq('id', paymentId);

  return { ok: true, status: 'released' };
}

// ─── Convert currency ──────────────────────────────────────
export function convertCurrency(amount, fromCurrency, toCurrency) {
  const inUSD = amount / (RATES[fromCurrency] || 1);
  const result = inUSD * (RATES[toCurrency] || 1);
  return { amount: Math.round(result * 100) / 100, currency: toCurrency };
}

// ─── Get payment by project ────────────────────────────────
export async function getProjectPayments(projectId) {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}
