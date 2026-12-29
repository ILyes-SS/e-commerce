"use client";
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui", padding: "4rem 2rem" }}>
        <h2>Something went wrong</h2>
        <p>The page could not load. Try again in a moment.</p>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  );
}
