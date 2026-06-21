'use client';

import {
  Firestore,
  collection,
  doc,
  writeBatch,
} from 'firebase/firestore';
import type { Order, CartItem } from './types';

/**
 * Generates a descriptive and unique order ID.
 * Format: [PRODUCT_SLUG]-[YYYYMMDDHHMMSS]-[RANDOM]
 * @param items - The items in the cart.
 * @returns A newly generated order ID string.
 */
function generateOrderId(items: CartItem[]): string {
  if (!items || items.length === 0) {
    const date = new Date();
    const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORDER-${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}-${randomPart}`;
  }

  const firstProduct = items[0].product;
  const nameSlug = firstProduct.name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '') // Remove non-alphanumeric characters
    .substring(0, 10); // Limit length to 10 chars

  const date = new Date();
  const timestamp =
    `${date.getFullYear()}` +
    `${(date.getMonth() + 1).toString().padStart(2, '0')}` +
    `${date.getDate().toString().padStart(2, '0')}` +
    `${date.getHours().toString().padStart(2, '0')}` +
    `${date.getMinutes().toString().padStart(2, '0')}` +
    `${date.getSeconds().toString().padStart(2, '0')}`;
  
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();

  return `${nameSlug}-${timestamp}-${randomPart}`;
}


/**
 * Creates a new order using the client-side SDK.
 * It saves the order to both the top-level 'orders' collection and the
 * customer-specific 'preOrders' subcollection in a single atomic batch.
 * @param db - The Firestore client instance.
 * @param orderData - The order details.
 * @returns The newly created order object.
 */
export async function createOrder(
  db: Firestore,
  orderData: {
    userId: string;
    customerName: string;
    email: string;
    address: string;
    items: CartItem[];
    total: number;
  }
): Promise<Order> {
  const newOrderId = generateOrderId(orderData.items);

  const ordersCollection = collection(db, 'orders');
  const customerPreOrdersCollection = collection(
    db,
    'customers',
    orderData.userId,
    'preOrders'
  );

  // Use the newly generated ID for the document reference
  const newOrderRef = doc(ordersCollection, newOrderId);

  const newOrder: Order = {
    id: newOrderId,
    ...orderData,
    status: 'Pending Payment',
    orderDate: new Date().toISOString(),
  };

  const batch = writeBatch(db);

  // 1. Set the order in the top-level /orders collection
  batch.set(newOrderRef, newOrder);

  // 2. Set the same order in the /customers/{userId}/preOrders subcollection
  const customerOrderRef = doc(customerPreOrdersCollection, newOrder.id);
  batch.set(customerOrderRef, newOrder);

  // Commit the batch
  await batch.commit();

  return newOrder;
}
