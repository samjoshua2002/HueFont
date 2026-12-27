"use client";

/**
 * A script that runs while the browser reads the page, before anything is drawn. It only runs on a
 * full page load, so in the browser it is marked as plain text to stop React warning about it.
 */
export function InlineScript({ code }: { code: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
