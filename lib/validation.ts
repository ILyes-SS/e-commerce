/**
 * Lightweight, dependency-free validation helpers for server actions.
 * Each throws a generic Error on invalid input so callers can reject before
 * touching the database. Messages are safe to surface to clients.
 */

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/** Require a non-empty string id (uuid-shaped values are accepted). */
export function requireId(value: unknown, field = "id"): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError(`Invalid ${field}`);
  }
  return value;
}

/** Require a trimmed, non-empty, length-bounded string. */
export function requireString(
  value: unknown,
  field = "value",
  { min = 1, max = 2000 }: { min?: number; max?: number } = {}
): string {
  if (typeof value !== "string") {
    throw new ValidationError(`Invalid ${field}`);
  }
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) {
    throw new ValidationError(`Invalid ${field}`);
  }
  return trimmed;
}

/** Require a finite, non-negative integer within an optional upper bound. */
export function requireNonNegativeInt(
  value: unknown,
  field = "value",
  { max = 1_000_000 }: { max?: number } = {}
): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > max
  ) {
    throw new ValidationError(`Invalid ${field}`);
  }
  return value;
}

/** Require a positive integer (>= 1) within an optional upper bound. */
export function requirePositiveInt(
  value: unknown,
  field = "value",
  { max = 1_000_000 }: { max?: number } = {}
): number {
  const n = requireNonNegativeInt(value, field, { max });
  if (n < 1) throw new ValidationError(`Invalid ${field}`);
  return n;
}

/** Require a finite, non-negative number (price/money) within a bound. */
export function requireNonNegativeNumber(
  value: unknown,
  field = "value",
  { max = 100_000_000 }: { max?: number } = {}
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > max
  ) {
    throw new ValidationError(`Invalid ${field}`);
  }
  return value;
}

/** Basic email shape check (defensive; Supabase is the real source of truth). */
export function requireEmail(value: unknown, field = "email"): string {
  const email = requireString(value, field, { min: 3, max: 320 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ValidationError(`Invalid ${field}`);
  }
  return email;
}

/** Phone: digits, spaces, and +()- separators, 5–20 chars. */
export function requirePhone(value: unknown, field = "phone"): string {
  const phone = requireString(value, field, { min: 5, max: 20 });
  if (!/^[0-9+()\-\s]{5,20}$/.test(phone)) {
    throw new ValidationError(`Invalid ${field}`);
  }
  return phone;
}
