// =================================================================
// UPDATE EXCHANGE RATE HERE
// =================================================================
// To update the exchange rate, change the value of the
// constants below.
//
// In a real application, you would fetch this from an API.
// For this demo, we are using fixed rates.
const USD_TO_GHS_RATE = 12.50;
const GBP_TO_GHS_RATE = 15.50;
// =================================================================

import type { Currency } from './types';


/**
 * Converts a given amount from a source currency to GHS.
 * @param amount - The amount in the source currency.
 * @param from - The source currency.
 * @returns The equivalent amount in GHS.
 */
export function convertToGhs(amount: number, from: Currency): number {
    switch (from) {
        case 'USD':
            return amount * USD_TO_GHS_RATE;
        case 'GBP':
            return amount * GBP_TO_GHS_RATE;
        case 'GHS':
        default:
            return amount;
    }
}


/**
 * Formats a number as GHS currency.
 * It first converts the amount from its source currency to GHS.
 * @param amount - The amount in its original currency.
 * @param currency - The original currency of the amount.
 * @returns A formatted currency string (e.g., "GHS 1,234.56").
 */
export function formatGHS(amount: number, currency: Currency = 'USD'): string {
    const ghsAmount = convertToGhs(amount, currency);
    // Manually prepend "GHS " to avoid server/client mismatch with currency symbols.
    const formattedNumber = new Intl.NumberFormat('en-GH', {
        style: 'decimal',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(ghsAmount);
    return `GHS ${formattedNumber}`;
}
