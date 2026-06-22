export const DEFAULT_CURRENCY = "UZS";
export const STATUS_PROMISE_TO_PAY = "PTP";
// utils/formatCurrency.ts
// export function formatUZS(amount: any, fractionDigits: number = 2): string {
//   const num = parseFloat(
//     typeof amount === "string" ? amount.replace(/,/g, "") : amount
//   );

//   if (isNaN(num)) return "0.0000";

//   return num.toLocaleString("en-US", {
//     minimumFractionDigits: fractionDigits,
//     maximumFractionDigits: fractionDigits,
//   });
// }
export function getAmountTextSize(amount: number): string {

  
if (amount>= 10000000.00) return "text-base"; // >10M → small
  if (amount >= 100000.00) return "text-xl";         // millions → medium
  return "text-2xl";                                 // normal → big
}

