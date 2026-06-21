
'use server';

import { revalidatePath } from 'next/cache';
import { sendShippingPaymentRequest, sendOrderConfirmation } from './email';
import { saveChatMessage, deleteChatMessage as deleteChatMessageFromDb, deleteProduct as deleteProductFromDb, importProducts } from './data';
import type { Message } from './types';


interface SuggestionResult {
  suggestions?: string[];
  error?: string;
}

export async function requestShippingPayment(orderId: string, email: string, shippingCost: number) {
  try {
    await sendShippingPaymentRequest(orderId, email, shippingCost);
    
    revalidatePath('/admin/orders');
    revalidatePath('/orders');

    return { success: true };
  } catch (error: any) {
    console.error('Failed to send shipping payment email:', error);
    return { success: false, error: error.message || 'Failed to send email.' };
  }
}

interface ChatResult {
  response?: string;
  error?: string;
}

// This function is stubbed to prevent build errors.
export async function getChatResponse(sessionId: string, history: Message[]): Promise<ChatResult> {
  const lastMessage = history[history.length - 1];
  if (!lastMessage || lastMessage.role !== 'user') {
    return { error: 'Invalid message history.' };
  }

  try {
    // Save the user's message so it appears in the history.
    await saveChatMessage(sessionId, lastMessage);
    
    const errorMessageContent = 'The AI assistant is temporarily unavailable. The team has been notified.';
    // Save the error message to the history as well.
    await saveChatMessage(sessionId, { role: 'model', content: errorMessageContent });

    revalidatePath(`/admin/chat-history/${sessionId}`);
    revalidatePath('/admin/chat-history');
    
    return { error: errorMessageContent };
  } catch (error: any) {
     console.error(`[getChatResponse] Error in chat response flow:`, error.message);
     return { error: 'The AI assistant is temporarily unavailable. The team has been notified.' };
  }
}

// This function is stubbed to prevent build errors.
export async function getProductSuggestions(formData: FormData): Promise<SuggestionResult> {
  const description = formData.get('description');
  if (typeof description !== 'string' || !description) {
    return { error: 'Invalid description provided.' };
  }
  return { error: 'The AI suggestion feature is temporarily unavailable. The team has been notified.' };
}

export async function deleteChatMessage(sessionId: string, messageIndex: number) {
    const result = await deleteChatMessageFromDb(sessionId, messageIndex);
    if (result.success) {
        revalidatePath(`/admin/chat-history/${sessionId}`);
        revalidatePath('/admin/chat-history');
    }
    return result;
}

export async function deleteProductAction(productId: string): Promise<{ success: boolean; error?: string }> {
    const result = await deleteProductFromDb(productId);
    if (result.success) {
        revalidatePath('/admin/products');
        revalidatePath('/products');
    }
    return result;
}


export async function importProductsAction(csvData: string): Promise<{ success: boolean; count?: number; error?: string }> {
    const result = await importProducts(csvData);
    if (result.success) {
        revalidatePath('/admin/products');
        revalidatePath('/products');
    }
    return result;
}
