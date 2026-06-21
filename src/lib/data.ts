
'use server';

import { getAdminDb } from '@/firebase/server-init';
import type { Order, CartItem, Message, ChatSession, Product, Transaction, Currency } from './types';
import { z } from 'zod';
import { sendOrderConfirmation } from './email';


/**
 * Updates an order with shipping cost and moves it to 'Awaiting Shipping Payment' status.
 * @param orderId - The ID of the order to update.
 * @param shippingCost - The calculated shipping cost.
 * @returns An object indicating success or failure.
 */
export async function updateOrderForShipping(orderId: string, shippingCost: number): Promise<{ success: boolean; error?: string }> {
  try {
    const adminDb = await getAdminDb();
    const orderRef = adminDb.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return { success: false, error: 'Order not found.' };
    }

    const orderData = orderDoc.data() as Order;
    const customerOrderRef = adminDb.collection('customers').doc(orderData.userId).collection('preOrders').doc(orderId);

    const updatePayload = {
      shippingCost,
      status: 'Awaiting Shipping Payment',
      shippingPaymentStatus: 'Pending'
    };

    const batch = adminDb.batch();
    batch.update(orderRef, updatePayload);
    batch.update(customerOrderRef, updatePayload);

    await batch.commit();
    return { success: true };
  } catch (error: any) {
    console.error('Error updating order for shipping:', error);
    return { success: false, error: error.message || 'An unknown error occurred.' };
  }
}

/**
 * Processes a successful payment received from the payment provider webhook.
 * Updates order status, creates a transaction record, and sends a confirmation email.
 * @param orderId The ID of the order.
 * @param transactionId The ID from the payment provider.
 * @param amount The amount paid.
 * @param currency The currency of the payment.
 */
export async function processSuccessfulPayment(orderId: string, transactionId: string, amount: number, currency: string): Promise<void> {
  const adminDb = await getAdminDb();
  const orderRef = adminDb.collection('orders').doc(orderId);

  // The transaction will return the Order data if it succeeds and needs an email sent.
  // It will return null otherwise.
  const orderDataForEmail = await adminDb.runTransaction<Order | null>(async (t) => {
    const orderDoc = await t.get(orderRef);
    if (!orderDoc.exists) {
      throw new Error(`Order ${orderId} not found in database.`);
    }
    const data = orderDoc.data() as Order;

    // If the order is already processed, do nothing and don't send an email.
    if (data.status !== 'Pending Payment') {
      console.log(`Order ${orderId} has already been processed. Current status: ${data.status}. Aborting transaction.`);
      return null; // Indicates no email should be sent
    }

    // 1. Update order status in /orders collection
    t.update(orderRef, { status: 'Processing' });

    // 2. Update order status in /customers/{userId}/preOrders subcollection
    const customerOrderRef = adminDb.collection('customers').doc(data.userId).collection('preOrders').doc(orderId);
    t.update(customerOrderRef, { status: 'Processing' });

    // 3. Create a transaction record for accounting
    const transactionRef = adminDb.collection('transactions').doc(transactionId);
    const newTransaction: Transaction = {
      id: transactionId,
      orderId: orderId,
      customerId: data.userId,
      customerName: data.customerName,
      type: 'Credit',
      amount: amount,
      currency: currency as Currency,
      description: `Payment for pre-order ${orderId}`,
      status: 'Completed',
      transactionDate: new Date().toISOString(),
      paymentMethod: 'expressPay',
      referenceId: transactionId,
    };
    t.set(transactionRef, newTransaction);

    return data; // Return the order data, indicating an email should be sent.
  });

  // 4. Send confirmation email (after the database transaction is successful)
  if (orderDataForEmail) {
    await sendOrderConfirmation(orderDataForEmail.id, orderDataForEmail.email, orderDataForEmail.customerName);
  } else {
    console.log(`Confirmation email for order ${orderId} not sent because it was already processed or not found.`);
  }
}


/**
 * Saves a chat message to a session in Firestore.
 * @param sessionId - The ID of the chat session.
 * @param message - The message object to save.
 */
export async function saveChatMessage(sessionId: string, message: Message): Promise<void> {
    try {
        const adminDb = await getAdminDb();
        const sessionRef = adminDb.collection('chatSessions').doc(sessionId);
        const sessionDoc = await sessionRef.get();

        if (!sessionDoc.exists) {
            await sessionRef.set({
                startTime: new Date().toISOString(),
                messages: [message],
            });
        } else {
            const messages = sessionDoc.data()?.messages || [];
            await sessionRef.update({
                messages: [...messages, message],
            });
        }
    } catch (error: any) {
        console.error(`[saveChatMessage] Failed to save chat message for session ${sessionId}. This is likely an issue with server-side authentication (Application Default Credentials).`, error.message);
        // This catch block prevents the server action from crashing due to environmental auth issues.
        // The calling function `getChatResponse` is responsible for returning a friendly error to the user.
    }
}

/**
 * Deletes a message from a chat session.
 * @param sessionId The ID of the chat session.
 * @param messageIndex The index of the message to delete.
 */
export async function deleteChatMessage(sessionId: string, messageIndex: number): Promise<{success: boolean, error?: string}> {
    try {
        const adminDb = await getAdminDb();
        const sessionRef = adminDb.collection('chatSessions').doc(sessionId);
        const sessionDoc = await sessionRef.get();

        if (!sessionDoc.exists) {
            return { success: false, error: 'Session not found.' };
        }

        const session = sessionDoc.data() as ChatSession;
        const updatedMessages = session.messages.filter((_, index) => index !== messageIndex);

        await sessionRef.update({ messages: updatedMessages });
        
        return { success: true };
    } catch (error: any) {
        console.error('Error deleting chat message:', error);
        return { success: false, error: error.message || 'An unknown error occurred.' };
    }
}

/**
 * Deletes a product from the Firestore 'products' collection.
 * @param productId The ID of the product to delete.
 */
export async function deleteProduct(productId: string): Promise<{ success: boolean; error?: string }> {
    try {
        const adminDb = await getAdminDb();
        const productRef = adminDb.collection('products').doc(productId);
        
        const doc = await productRef.get();
        if (!doc.exists) {
            return { success: false, error: 'Product not found.' };
        }

        await productRef.delete();
        
        return { success: true };
    } catch (error: any) {
        console.error('Error deleting product:', error);
        return { success: false, error: error.message || 'An unknown server error occurred while deleting the product.' };
    }
}

/**
 * Fetches all products from the database.
 * @returns A promise that resolves to an array of products.
 */
export async function getAllProducts(): Promise<Product[]> {
    const adminDb = await getAdminDb();
    const productsSnapshot = await adminDb.collection('products').get();
    const products: Product[] = [];
    productsSnapshot.forEach(doc => {
        products.push({ id: doc.id, ...doc.data() } as Product);
    });
    return products;
}

/**
 * Fetches all products for a specific brand from the database.
 * @param brand The brand name to filter by.
 * @returns A promise that resolves to an array of products.
 */
export async function getProductsByBrand(brand: string): Promise<Product[]> {
    const adminDb = await getAdminDb();
    const snapshot = await adminDb.collection('products').where('brand', '==', brand).get();
    if (snapshot.empty) {
        return [];
    }
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
}


const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  model: z.string().min(1),
  description: z.string().min(1),
  longDescription: z.string().min(1),
  price: z.coerce.number(),
  priceBulk: z.coerce.number(),
  currency: z.enum(['GHS', 'USD', 'GBP']),
  bulkQuantityThreshold: z.coerce.number().int(),
  images: z.string().transform((val) => val.split(',').map(s => s.trim())),
  brand: z.string().min(1),
  category: z.enum(['Electronics', 'Gadgets', 'Home Appliances', 'Fitness Equipment', 'Home Improvement', 'Fashion', 'Building Materials', 'Cosmetics', 'Jewellery', 'Apparel']),
  subCategory: z.string().min(1),
  tier: z.enum(['High End', 'Premium', 'Economy']),
  availability: z.enum(['Pre-order', 'Available', 'Out of Stock']),
});


function parseCSV(csv: string): any[] {
  const lines = csv.trim().split('\n');
  const header = lines[0].split(',').map(h => h.trim());
  
  return lines.slice(1).map(line => {
    const values = line.split(',');
    return header.reduce((obj, nextKey, index) => {
      obj[nextKey] = values[index]?.trim();
      return obj;
    }, {} as any);
  });
}

/**
 * Imports products from a CSV string into Firestore.
 * It will update existing products or create new ones based on the 'id'.
 */
export async function importProducts(csvData: string): Promise<{ success: boolean; count?: number; error?: string }> {
  try {
    const adminDb = await getAdminDb();
    const records = parseCSV(csvData);

    if (records.length === 0) {
      return { success: false, error: 'No data records found in the CSV.' };
    }
    
    const batch = adminDb.batch();
    let count = 0;

    for (const record of records) {
      const validation = productSchema.safeParse(record);

      if (!validation.success) {
        console.error('Invalid product record:', validation.error.flatten().fieldErrors);
        // We can choose to either fail the whole batch or skip this record
        continue;
      }
      
      const productData = validation.data as unknown as Product;
      const productRef = adminDb.collection('products').doc(productData.id);
      
      batch.set(productRef, productData, { merge: true });
      count++;
    }

    if (count === 0) {
        return { success: false, error: 'No valid product records to import.' };
    }

    await batch.commit();

    return { success: true, count };
  } catch (error: any) {
    console.error('Error importing products:', error);
    return { success: false, error: error.message || 'An unknown server error occurred.' };
  }
}
