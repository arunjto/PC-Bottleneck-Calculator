'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';

/**
 * The header stays mounted during client-side navigation, so a native
 * <details> menu would stay open after a link is chosen. Close it on any link
 * click, and on route changes that did not start in the menu (e.g. Back).
 */
export function MobileMenu({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const lastPathname = useRef(pathname);

  useEffect(() => {
    // Skip the first run: the menu may have been opened before hydration.
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    if (detailsRef.current) detailsRef.current.open = false;
  }, [pathname]);

  const handleClick = (event: MouseEvent<HTMLDetailsElement>) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      event.currentTarget.open = false;
    }
  };

  return (
    <details ref={detailsRef} className={className} onClick={handleClick}>
      {children}
    </details>
  );
}
