
import { NextResponse } from 'next/server';
import { processSuccessfulPayment } from '@/lib/data';
import { revalidatePath } from 'next/cache';
import * as crypto from 'crypto';

/**
 * Verifies the signature of the incoming webhook request from Expresspay.
 * @param request - The incoming Request object.
 * @param body - The raw request body as a string.
 * @returns A boolean indicating if the signature is valid.
 */
async function verifySignature(request: Request, bodyText: string): Promise<boolean> {
  const expresspaySignature = request.headers.get('expresspay-signature');
  const apiKey = process.env.EXPRESSPAY_API_KEY;

  if (!expresspaySignature || !apiKey) {
    console.warn('Webhook verification failed: Missing signature or API key in environment.');
    return false;
  }
  
  // As per Expresspay docs, the signature is an HMAC-SHA256 hash of the raw request body
  // using the merchant's API key.
  const hash = crypto.createHmac('sha256', apiKey)
                   .update(bodyText)
                   .digest('hex');

  // Use a timing-safe comparison to prevent timing attacks
  const areSignaturesEqual = crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(expresspaySignature));

  if (!areSignaturesEqual) {
    console.warn('Webhook verification failed: Signature mismatch.');
    return false;
  }

  return true;
}


export async function POST(request: Request) {
  let bodyText;
  try {
    bodyText = await request.text();

    // Verify the signature using the raw text body BEFORE parsing it as JSON.
    // NOTE: This is disabled for initial sandbox testing but CRITICAL for production.
    // const isVerified = await verifySignature(request, bodyText);
    // if (!isVerified) {
    //   console.error('[Webhook] Invalid signature received.');
    //   return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
    // }
    
    const payload = JSON.parse(bodyText);

    const { 'transaction-id': transactionId, status, 'order-id': orderId, amount, currency } = payload;
    console.log(`[Webhook] Received update for Order ID: ${orderId}, Status: ${status}`);

    if (status === '000') { // '000' means success for Expresspay
      // The amount from the webhook is in pesewas, convert it back to cedis.
      const amountInCedis = parseFloat(amount) / 100;
      await processSuccessfulPayment(orderId, transactionId, amountInCedis, currency);
      
      // Revalidate paths to show updated data to users and admins
      revalidatePath(`/orders/${orderId}`);
      revalidatePath('/admin/orders');
      revalidatePath('/admin/accounting');

      console.log(`[Webhook] Successfully processed payment for order ${orderId}.`);
    } else {
      // Log other statuses for debugging (e.g., failed, pending)
      console.log(`[Webhook] Payment for order ${orderId} was not successful (status: ${status}). No action taken.`);
    }

    // Acknowledge receipt of the webhook to Expresspay
    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error: any) {
    console.error('Webhook processing error:', error.message);
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON payload received.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}
