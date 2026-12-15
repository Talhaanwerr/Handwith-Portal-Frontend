"use client";

import { useState, type ReactNode } from "react";

/**
 * An admin-entered picture link that may not be an image (or may be gone).
 * Shows `fallback` instead of a broken-image icon when it fails to load.
 */
export function SafeImage({
  src,
  className,
  fallback = null,
}: {
  src: string | null | undefined;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!src || failedSrc === src) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={className} onError={() => setFailedSrc(src)} />
  );
}
