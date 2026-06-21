
'use server';

// NOTE: This is a mock email service. In a real application, you would
// integrate with a service like SendGrid, Mailgun, or AWS SES.
// You would typically store API keys in environment variables.

interface EmailOptions {
  to: string;
  subject:string;
  html: string;
}

/**
 * Mocks sending an email. In a real app, this would use an email service provider.
 * @param options - The email options.
 */
async function sendEmail(options: EmailOptions): Promise<void> {
  console.log('--- MOCK EMAIL SENT ---');
  console.log(`To: ${options.to}`);
  console.log(`Subject: ${options.subject}`);
  console.log(`Body: ${options.html}`);
  console.log('-----------------------');
  // This is where you'd add your actual email sending logic, e.g.:
  // const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
  //   method: 'POST',
  //   headers: {
  //     'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({ /* ... payload ... */ }),
  // });
  // if (!response.ok) throw new Error('Failed to send email.');

  // For this demo, we'll just simulate a successful send.
  return Promise.resolve();
}

/**
 * Mocks sending a shipping payment request email. This would be triggered
 * from an admin panel when an order is ready to ship.
 * @param orderId - The ID of the order.
 * @param email - The customer's email address.
 * @param shippingCost - The cost of shipping.
 */
export async function sendShippingPaymentRequest(orderId: string, email: string, shippingCost: number): Promise<void> {
  const subject = `Action Required: Complete Shipping Payment for Your Pre-orders N More Preorder #${orderId}`;
  const html = `
    <h1>Your Pre-order is Ready for Delivery!</h1>
    <p>Great news! Your item for order <strong>${orderId}</strong> has arrived and is ready to be shipped to you.</p>
    <p>The shipping cost is <strong>GHS ${shippingCost.toFixed(2)}</strong>.</p>
    <p>Please log in to your account and go to the "My Orders" page to complete the final payment. Once payment is received, we will dispatch your item.</p>
    <p>Thank you for choosing Pre-orders N More!</p>
  `;

  await sendEmail({ to: email, subject, html });
}

/**
 * Mocks sending a pre-order confirmation receipt.
 * @param orderId - The ID of the order.
 * @param email - The customer's email address.
 * @param name - The customer's name.
 */
export async function sendOrderConfirmation(orderId: string, email: string, name: string): Promise<void> {
    const subject = `Your Pre-orders N More Confirmation (Order #${orderId})`;
    const html = `
      <h1>Thank You For Your Pre-Order, ${name}!</h1>
      <p>We've received your pre-order <strong>${orderId}</strong>. We're excited to get this new product to you!</p>
      <p>You'll receive another email notification when your item arrives and is ready for shipping, at which point shipping costs will be calculated and billed.</p>
      <p>You can track your order status here: <a href="/orders/${orderId}">Track Order</a></p>
      <p>Thanks for being an early adopter!</p>
      <p>The Pre-orders N More Team</p>
    `;

    await sendEmail({to: email, subject, html});
}
