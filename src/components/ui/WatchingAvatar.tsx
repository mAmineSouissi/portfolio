"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/gsap";

// lens centres on the 288px avatar; the X eyes are covered and pupils drawn on top
const EYES = [
  { cx: 106, cy: 148 },
  { cx: 171, cy: 148 },
];
const REACH = 8; // how far a pupil can travel from the lens centre, in avatar px

/** The avatar's X eyes wake up into pupils that follow the cursor (or a finger). */
export default function WatchingAvatar({ size, alt, className = "" }: { size: number; alt: string; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const pupils = useRef<(SVGGElement | null)[]>([]);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return setAwake(true);
    const wake = setTimeout(() => setAwake(true), 1500); // touch screens may never send a pointer move
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      setAwake(true);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const box = svg.current?.getBoundingClientRect();
        if (!box || !box.width) return;
        const k = box.width / 288;
        EYES.forEach((eye, i) => {
          const dx = e.clientX - (box.left + eye.cx * k);
          const dy = e.clientY - (box.top + eye.cy * k);
          const d = Math.hypot(dx, dy) || 1;
          const r = Math.min(REACH, d / (12 * k)); // ease off near the face so the eyes don't cross hard
          pupils.current[i]?.setAttribute("transform", `translate(${((dx / d) * r).toFixed(2)} ${((dy / d) * r).toFixed(2)})`);
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      clearTimeout(wake);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      <Image src={profile.avatar} alt={alt} width={size} height={size} priority className="h-full w-full rounded-full object-cover" />
      <svg ref={svg} viewBox="0 0 288 288" aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${awake ? "opacity-100" : "opacity-0"}`}>
        {EYES.map((eye, i) => (
          <g key={i}>
            <circle cx={eye.cx} cy={eye.cy} r={16} fill="#fcfcfc" />
            <g ref={(el) => void (pupils.current[i] = el)}>
              <g className="avatar-blink" style={{ transformOrigin: `${eye.cx}px ${eye.cy}px` }}>
                <circle cx={eye.cx} cy={eye.cy} r={6.5} fill="#000" />
                <circle cx={eye.cx + 2.2} cy={eye.cy - 2.2} r={1.8} fill="#fcfcfc" />
              </g>
            </g>
          </g>
        ))}
      </svg>
    </span>
  );
}
