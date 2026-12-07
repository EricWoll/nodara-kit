"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Progress } from "@/components/ui/progress/progress.components";

/** How far down the page you are, as a hairline on the header's lower edge. */
export function ReadingProgress() {
  const pathname = usePathname();
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setPercent(max > 0 ? Math.min(100, Math.round((el.scrollTop / max) * 100)) : 0);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return (
    <Progress
      value={percent}
      aria-label="Reading progress"
      aria-valuetext={`${percent}% of the page`}
      className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 bg-transparent"
      indicatorClassName="bg-signal duration-100"
    />
  );
}
