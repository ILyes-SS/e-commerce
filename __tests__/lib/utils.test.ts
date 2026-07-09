import { describe, it, expect } from "vitest";
import { cn, safeJsonLd } from "@/lib/utils";

describe("cn utility", () => {
  it("should merge class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("should handle conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("should handle undefined and null values", () => {
    expect(cn("base", undefined, null, "end")).toBe("base end");
  });

  it("should resolve Tailwind conflicts (last wins)", () => {
    const result = cn("p-4", "p-2");
    expect(result).toBe("p-2");
  });

  it("should merge complex Tailwind classes", () => {
    const result = cn("text-red-500 bg-blue-500", "text-green-500");
    expect(result).toContain("text-green-500");
    expect(result).toContain("bg-blue-500");
    expect(result).not.toContain("text-red-500");
  });

  it("should handle empty inputs", () => {
    expect(cn()).toBe("");
  });

  it("should handle array inputs via clsx", () => {
    expect(cn(["a", "b"], "c")).toBe("a b c");
  });
});

describe("safeJsonLd", () => {
  it("produces valid JSON for normal values", () => {
    const out = safeJsonLd({ name: "Shoe", price: 100 });
    expect(JSON.parse(out)).toEqual({ name: "Shoe", price: 100 });
  });

  it("escapes < > & so a payload cannot break out of a <script> tag", () => {
    const out = safeJsonLd({
      name: "</script><script>alert(1)</script>",
    });
    expect(out).not.toContain("</script>");
    expect(out).not.toContain("<script>");
    expect(out).toContain("\\u003c");
    // Still parses back to the original string.
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });

  it("escapes U+2028 and U+2029 line separators", () => {
    const ls = String.fromCharCode(0x2028);
    const ps = String.fromCharCode(0x2029);
    const text = `a${ls}b${ps}c`;
    const out = safeJsonLd({ text });
    expect(out).toContain("\\u2028");
    expect(out).toContain("\\u2029");
    expect(JSON.parse(out).text).toBe(text);
  });
});
