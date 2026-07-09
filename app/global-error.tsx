"use client";
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <h2>Something went wrong!</h2>
        <p>
          An unexpected error occurred. Please try again, or contact support if
          the problem persists.
        </p>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  );
}
