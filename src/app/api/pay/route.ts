
import { NextResponse } from 'next/server';
import { type Order } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { order, customerInfo } = body;
    const { id: orderId, total: amount } = order as Order;
    
    // --- Environment Variables ---
    const merchantId = process.env.EXPRESSPAY_MERCHANT_ID;
    const apiKey = process.env.EXPRESSPAY_API_KEY;
    const apiUrl = process.env.EXPRESSPAY_API_URL;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!merchantId || !apiKey || !apiUrl || !appUrl) {
      console.error('Missing required environment variables for Expresspay.');
      return NextResponse.json({ error: 'Server configuration error.' }, { status: 500 });
    }

    const { firstName, lastName, email, phone } = customerInfo;

    if (!orderId || amount === undefined || !firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: 'Missing required payment information.' }, { status: 400 });
    }

    // Per Expresspay docs, amount must be in the lowest denomination (pesewas).
    const amountInPesewas = Math.round(amount * 100);
    
    // --- Prepare Payload for ExpressPay ---
    const params = new URLSearchParams();
    params.append('merchant-id', merchantId);
    params.append('order-id', orderId);
    params.append('order-desc', `Payment for Pre-order #${orderId}`);
    params.append('amount', amountInPesewas.toString());
    params.append('currency', 'GHS');
    
    // Customer details
    params.append('first_name', firstName);
    params.append('last_name', lastName);
    params.append('email_address', email);
    params.append('phone_number', phone);

    // Redirect URL after payment
    const redirectUrl = `${appUrl}/checkout/confirmation?orderId=${orderId}`;
    params.append('redirect_url', redirectUrl);

    // --- FOR DEBUGGING: Log the parameters being sent (excluding api-key) ---
    console.log('Parameters being sent to Expresspay:', Object.fromEntries(params.entries()));

    // Add the API key just before sending
    params.append('api-key', apiKey);


    // --- Call ExpressPay API ---
    const expresspayResponse = await fetch(`${apiUrl}/submit.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const responseText = await expresspayResponse.text();

    // --- Handle Response ---
    // ExpressPay might return JSON on success and plain text on error.
    try {
        const result = JSON.parse(responseText);
        if (result.status === 1) {
            // Success, a token was returned
            const token = result.token;
            const redirectUrl = `${apiUrl}/checkout.php?token=${token}`;
            return NextResponse.json({ redirectUrl }, { status: 200 });
        } else {
            // It's JSON, but it's an error message from ExpressPay
            console.error('Expresspay error (JSON response):', result.message);
            return NextResponse.json({ error: result.message || 'Failed to initiate payment with provider.' }, { status: 500 });
        }
    } catch (e) {
        // It's not JSON, so it's likely a plain text error message.
        // This is a more informative error to return to the client.
        console.error('Expresspay error (non-JSON response):', responseText);
        return NextResponse.json({ error: responseText || 'An unknown error occurred with the payment provider.' }, { status: 500 });
    }

  } catch (error) {
    console.error('Payment endpoint error:', error);
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}
