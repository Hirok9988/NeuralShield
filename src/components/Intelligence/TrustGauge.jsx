import React, { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, animate } from 'framer-motion';


// ── Geometry constants ─────────────────────────────────────────────────────────
const W = 260;              // SVG canvas width
const H = 155;              // SVG canvas height (just past the half-circle midline)
const CX = 130;              // Arc center X  (horizontal midpoint)
const CY = 148;              // Arc center Y  (pivot / bottom anchor)
const R = 112;              // Arc radius
const SW = 14;               // Stroke width (arc thickness)

// A half-circle has arc length = π × R
const HALF_CIRC = Math.PI * R;    // ≈ 351.9 px

// Needle height: from pivot up to the inside edge of the arc stroke
const NEEDLE_H = R - SW / 2 - 6; // ≈ 99 px

// Distance from bottom of the SVG canvas to the pivot point CY
// Used to position the CSS needle overlay correctly.
const PIVOT_FROM_BOTTOM = H - CY;   // how many px above the SVG bottom the pivot sits


// ── Helpers ─────────────────────────────────────────────────────────────────────

/**
 * Map trustScore (0–100) → needle rotation in degrees.
 * Half-circle spans left (−90°) to right (+90°) relative to 12-o'clock vertical.
 *   score 0   → −90° (pointing left)
 *   score 50  →   0° (pointing straight up)
 *   score 100 → +90° (pointing right)
 */
const scoreToRotation = (s) => (s / 100) * 180 - 90;

/**
 * Map trustScore (0–100) → strokeDashoffset.
 * offset = HALF_CIRC means no arc drawn (0%), offset = 0 means full arc (100%).
 */
const scoreToOffset = (s) => HALF_CIRC - (s / 100) * HALF_CIRC;

/**
 * 4-tier neon color based on score.
 *   70–100 → Neon Green   #10b981
 *   40–69  → Yellow       #f59e0b
 *   20–39  → Orange       #f97316
 *    0–19  → Red          #ff003c  (Critical)
 */
const getColor = (s) => {
    if (s >= 70) return '#10b981';
    if (s >= 40) return '#f59e0b';
    if (s >= 20) return '#f97316';
    return '#ff003c';
};

/**
 * Half-circle arc path from LEFT end to RIGHT end through the TOP.
 * Drawn in standard (unrotated) SVG coordinates — the arc opens downward
 * and the flat side sits on CY.
 *
 * Left endpoint:  (CX − R,  CY)
 * Right endpoint: (CX + R,  CY)
 * Arc direction:  sweep-flag=0 → counter-clockwise → goes UP through center
 */
const ARC_PATH = (() => {
    const lx = CX - R, ly = CY;
    const rx = CX + R, ry = CY;
    return `M ${lx} ${ly} A ${R} ${R} 0 0 1 ${rx} ${ry}`;
})();

// ── Component ──────────────────────────────────────────────────────────────────
const TrustGauge = ({ score }) => {
    const color = getColor(score);
    const isCritical = score < 20;

    // ── Needle rotation — CSS transition (most reliable for pivot math) ────
    // We use a plain ref to drive the div's inline style instead of
    // framer-motion, because motion.g SVG transforms are coordinate-system
    // dependent and behave differently across browsers.
    const needleRef = useRef(null);


    // ── Arc dashoffset — framer-motion spring ───────────────────────────────
    const dashOffset = useSpring(scoreToOffset(score), {
        stiffness: 75,
        damping: 20,
        mass: 1,
    });

    // ── Score counter — plain JS animate to avoid flicker ──────────────────
    const displayVal = useMotionValue(score);
    const roundedVal = useTransform(displayVal, Math.round);

    useEffect(() => {
        // ── Needle: set CSS transform directly on ref ──
        if (needleRef.current) {
            const angle = scoreToRotation(score);
            needleRef.current.style.transform =
                `translateX(-50%) rotate(${angle}deg)`;
        }
        // ── Arc dashoffset ──
        dashOffset.set(scoreToOffset(score));
        // ── Counter ──
        animate(displayVal, score, {
            duration: 0.75,
            ease: [0.42, 0, 0.58, 1],
        });
    }, [score]); // eslint-disable-line react-hooks/exhaustive-deps


    // ── Tick mark positions (0, 25, 50, 75, 100) ───────────────────────────
    const ticks = [0, 25, 50, 75, 100].map((pct) => {
        // angle of 0% = left end = π radians; 100% = right end = 0 radians
        //   Math: angle = π − (pct/100)×π = π(1 − pct/100)
        const ang = Math.PI * (1 - pct / 100);
        return {
            x: CX + R * Math.cos(ang) * -1, // mirror because SVG Y increases downward
            y: CY - R * Math.sin(ang),       // sin is positive upward
        };
    });

    return (
        <div className="relative flex flex-col items-center select-none">
            {/* ── SVG Container ── */}
            <svg
                width={W}
                height={H}
                viewBox={`0 0 ${W} ${H}`}
                style={{ overflow: 'visible' }}
            >
                <defs>
                    {/* Soft glow filter for arc */}
                    <filter id="tg-glow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    {/* Subtle needle glow */}
                    <filter id="tg-needle" x="-200%" y="-50%" width="500%" height="200%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* ── Track — full half-circle background ── */}
                <path
                    d={ARC_PATH}
                    fill="none"
                    stroke="var(--text-primary)"
                    strokeOpacity="0.06"
                    strokeWidth={SW}
                    strokeLinecap="round"
                />

                {/* ── Active arc fill ── */}
                <motion.path
                    d={ARC_PATH}
                    fill="none"
                    stroke={color}
                    strokeWidth={SW}
                    strokeLinecap="round"
                    strokeDasharray={HALF_CIRC}
                    style={{
                        strokeDashoffset: dashOffset,
                        filter: `drop-shadow(0 0 8px ${color}cc)`,
                        transition: 'stroke 0.55s ease, filter 0.55s ease',
                    }}
                />

                {/* ── Critical pulse overlay ── */}
                {isCritical && (
                    <motion.path
                        d={ARC_PATH}
                        fill="none"
                        stroke="#ff003c"
                        strokeWidth={SW + 6}
                        strokeLinecap="round"
                        strokeDasharray={HALF_CIRC}
                        strokeDashoffset={scoreToOffset(score)}
                        animate={{ opacity: [0, 0.3, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                )}

                {/* ── Tick marks ── */}
                {ticks.map(({ x, y }, i) => (
                    <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={2.5}
                        fill="var(--text-primary)"
                        fillOpacity="0.18"
                    />
                ))}

                {/* ── Center pivot dot ── */}
                <motion.circle
                    cx={CX}
                    cy={CY}
                    r={7}
                    fill="var(--bg-surface)"
                    stroke={color}
                    strokeWidth={2.5}
                    style={{
                        filter: `drop-shadow(0 0 6px ${color})`,
                        transition: 'stroke 0.55s ease, filter 0.55s ease',
                    }}
                    animate={isCritical ? { r: [7, 9.5, 7] } : { r: 7 }}
                    transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                />
            </svg>

            {/*
             * ── CSS Needle Overlay ───────────────────────────────────────────
             */}
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: W,
                    height: H,
                    pointerEvents: 'none',
                }}
            >
                {/* Needle */}
                <div
                    ref={needleRef}
                    style={{
                        position: 'absolute',
                        bottom: PIVOT_FROM_BOTTOM,
                        left: '50%',
                        transform: `translateX(-50%) rotate(${scoreToRotation(score)}deg)`,
                        transformOrigin: 'bottom center',
                        transition: 'transform 0.7s cubic-bezier(0.42, 0, 0.58, 1)',
                        width: 3,
                        height: NEEDLE_H,
                        background: 'linear-gradient(to top, var(--text-primary), var(--text-primary))',
                        opacity: 0.8,
                        borderRadius: '3px 3px 0 0',
                        boxShadow: '0 0 6px 1px rgba(255,255,255,0.1)',
                    }}
                />
            </div>

            {/* ── Score label ── */}
            <div
                className="flex flex-col items-center"
                style={{ marginTop: '-8px' }}
            >
                <motion.span
                    className="text-5xl font-black tabular-nums tracking-tighter leading-none"
                    style={{
                        color,
                        transition: 'color 0.55s ease',
                        textShadow: `0 0 20px ${color}66`,
                    }}
                >
                    {roundedVal}
                </motion.span>
                <span className="mt-1.5 text-[9px] font-black uppercase tracking-[0.22em] text-[var(--text-secondary)]">
                    Trust Index
                </span>
            </div>
        </div>
    );
};

export default TrustGauge;
