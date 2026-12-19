import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Shared USD formatter: always renders $x,xxx.xx (2 decimals). */
export function formatUSD(amount: number): string {
  return usdFormatter.format(Number(amount) || 0);
}
