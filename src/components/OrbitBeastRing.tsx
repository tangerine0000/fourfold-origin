import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Suit } from "../engine";
import { OrbitBeastGlyph } from "./OrbitBeastGlyphs";

interface OrbitBeastRingProps {
  readonly activeSuit: Suit;
  readonly direction: 1 | -1;
}

const ORBIT_TOP_PATH = "M 200 20 A 168 110 0 1 1 200 240 A 168 110 0 1 1 200 20 Z";
const ORBIT_BOTTOM_PATH = "M 200 240 A 168 110 0 1 1 200 20 A 168 110 0 1 1 200 240 Z";

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export function OrbitBeastRing({ activeSuit, direction }: OrbitBeastRingProps) {
  const uid = useId().replace(/:/g, "");
  const orbitTopId = `tl-orbit-top-${uid}`;
  const orbitBottomId = `tl-orbit-bot-${uid}`;
  const reducedMotion = usePrefersReducedMotion();

  const beastOverlay = (
    <AnimatePresence mode="wait">
      <motion.g
        key={activeSuit}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <OrbitBeastGlyph suit={activeSuit} />
      </motion.g>
    </AnimatePresence>
  );

  return (
    <motion.div
      className="tl-orbit-arrows"
      data-suit={activeSuit}
      data-direction={direction === 1 ? "cw" : "ccw"}
      animate={{ scaleX: direction === 1 ? 1 : -1 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 400 260" className="tl-orbit-svg">
        <defs>
          <path id={orbitTopId} d={ORBIT_TOP_PATH} />
          <path id={orbitBottomId} d={ORBIT_BOTTOM_PATH} />
        </defs>

        <ellipse
          cx="200"
          cy="130"
          rx="168"
          ry="110"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeDasharray="2 10"
          opacity="0.22"
        />

        {/* 3-layer tapered glowing qi-wake trails synchronized with twin beasts */}
        <path
          d={ORBIT_TOP_PATH}
          pathLength="1000"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.24"
          strokeDasharray="200 300"
          strokeDashoffset="224"
        >
          {!reducedMotion ? (
            <animate
              attributeName="stroke-dashoffset"
              from="224"
              to="-776"
              dur="20s"
              begin="0s"
              repeatCount="indefinite"
            />
          ) : null}
        </path>

        <path
          d={ORBIT_TOP_PATH}
          pathLength="1000"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.8"
          strokeLinecap="round"
          opacity="0.46"
          strokeDasharray="115 385"
          strokeDashoffset="139"
        >
          {!reducedMotion ? (
            <animate
              attributeName="stroke-dashoffset"
              from="139"
              to="-861"
              dur="20s"
              begin="0s"
              repeatCount="indefinite"
            />
          ) : null}
        </path>

        <path
          d={ORBIT_TOP_PATH}
          pathLength="1000"
          fill="none"
          stroke="var(--suit-tint)"
          strokeWidth="1.9"
          strokeLinecap="round"
          opacity="0.72"
          strokeDasharray="55 445"
          strokeDashoffset="79"
        >
          {!reducedMotion ? (
            <animate
              attributeName="stroke-dashoffset"
              from="79"
              to="-921"
              dur="20s"
              begin="0s"
              repeatCount="indefinite"
            />
          ) : null}
        </path>

        {reducedMotion ? (
          <>
            <g transform="translate(200 20)">{beastOverlay}</g>
            <g transform="translate(200 240) rotate(180)">{beastOverlay}</g>
          </>
        ) : (
          <>
            <g>
              <animateMotion dur="20s" begin="0s" repeatCount="indefinite" rotate="auto">
                <mpath href={`#${orbitTopId}`} />
              </animateMotion>
              {beastOverlay}
            </g>
            <g>
              <animateMotion dur="20s" begin="0s" repeatCount="indefinite" rotate="auto">
                <mpath href={`#${orbitBottomId}`} />
              </animateMotion>
              {beastOverlay}
            </g>
          </>
        )}
      </svg>
    </motion.div>
  );
}
