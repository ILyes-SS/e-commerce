import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const priceFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })

export const formatPrice = (amount: number) => `${priceFormat.format(amount)} DA`
