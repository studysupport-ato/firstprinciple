"use client";

import { useEffect, useRef, useState } from "react";

// Put this as the last child of a scrolling area. While there is more content below the fold,
// a "More below" chip sits at the bottom edge; it disappears once the student reaches the end.
export function ScrollMore({ className = "" }: { className?: string }) {
  const anchor = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const box = anchor.current?.parentElement;
    if (!box) return;
    const check = () => setMore(box.scrollHeight - box.clientHeight - box.scrollTop > 28);
    check();
    box.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const ro = new ResizeObserver(check);
    ro.observe(box);
    Array.from(box.children).forEach((child) => ro.observe(child));
    const mo = new MutationObserver(check);
    mo.observe(box, { childList: true, subtree: true });
    return () => {
      box.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div ref={anchor} className={`pointer-events-none sticky bottom-3 z-20 flex h-0 shrink-0 justify-center ${className}`} aria-hidden={!more}>
      <button
        type="button"
        tabIndex={more ? 0 : -1}
        onClick={() => {
          const box = anchor.current?.parentElement;
          box?.scrollBy({ top: box.clientHeight * 0.8, behavior: "smooth" });
        }}
        className={`scroll-more pointer-events-auto -translate-y-full rounded-full border border-[#E9BC3A] bg-[#FFF6D6] px-4 py-2 text-sm font-semibold text-[#1E1C18] shadow-md transition-opacity duration-300 ${
          more ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        More below <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}
