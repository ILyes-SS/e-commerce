import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Characters that must be escaped when embedding JSON inside an inline
// <script>: the tag-breaking `<` `>` `&`, and the JS-invalid line separators
// U+2028 / U+2029. Built from char codes to avoid embedding the raw separators.
const JSON_LD_ESCAPE = new RegExp(
  `[<>&${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`,
  "g"
)

/**
 * Serialize a value for safe embedding inside an inline <script> tag (e.g.
 * JSON-LD). Escapes the characters that could otherwise break out of the
 * script context or terminate the tag.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(
    JSON_LD_ESCAPE,
    (char) => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0")
  )
}
