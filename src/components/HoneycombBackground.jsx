import React from 'react';

// ── Hex geometry (pointy-top hexagons) ────────────────────────────────────────
const R = 22;                       // circumradius
const HW = R * Math.sqrt(3);         // ≈ 38.1 — horizontal center-to-center
const PAT_W = HW;
const PAT_H = R * 3;                    // = 66 — tile height for offset rows

/** SVG path for a pointy-top hexagon centred at (cx, cy) */
const hex = (cx, cy) => {
    const p = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${(cx + R * Math.cos(a)).toFixed(2)},${(cy + R * Math.sin(a)).toFixed(2)}`;
    });
    return `M${p[0]}L${p[1]}L${p[2]}L${p[3]}L${p[4]}L${p[5]}Z`;
};

// Three paths that form the seamlessly tiling offset hex grid
const P_TOP = hex(HW / 2, R);           // complete hex at top of tile
const P_LEFT = hex(0, R * 2.5);     // split hex — left edge
const P_RIGHT = hex(HW, R * 2.5);     // split hex — right edge (completes P_LEFT across tiles)

// Inject keyframes once (no external CSS dependency)
if (typeof document !== 'undefined' && !document.getElementById('hc-kf')) {
    const s = document.createElement('style');
    s.id = 'hc-kf';
    s.textContent = `
        @keyframes hc-drift {
            0%   { transform: translate(0px,   0px)   scale(1.00); }
            33%  { transform: translate(22px, -14px)  scale(1.02); }
            66%  { transform: translate(-12px, 18px)  scale(0.99); }
            100% { transform: translate(0px,   0px)   scale(1.00); }
        }
        @keyframes hc-breathe {
            0%, 100% { opacity: 0.055; }
            50%       { opacity: 0.110; }
        }
    `;
    document.head.appendChild(s);
}

/**
 * HoneycombBackground — premium 4-layer neural mesh background.
 *
 * Mount order in Layout.jsx:
 *   <HoneycombBackground theme={theme} />   ← rendered first (fixed, no z-index)
 *   <div className="relative z-10">          ← all app content on top
 *     ...
 *   </div>
 *
 * Props
 *   theme: 'dark' | 'red'
 */
const HoneycombBackground = ({ theme = 'dark' }) => {
    const isAlert = theme === 'red';

    // ── Color palette ──
    const baseBg = isAlert ? '#110505' : '#080c17';       // deep base fill
    const hexStroke = isAlert ? '#ff2244' : '#00f5ff';       // hex line color
    const hexAlpha = 0.12;                                    // stroke opacity (visible!)
    const glowA = isAlert ? 'rgba(255,20,50,0.10)' : 'rgba(0,220,255,0.10)';
    const glowB = isAlert ? 'rgba(180,0,30,0.04)' : 'rgba(0,100,200,0.05)';

    const sharedFixed = {
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
    };

    return (
        <>
            {/* ── Layer 1 — Opaque base fill (replaces Layout's bg-[#0b0f1a]) ── */}
            <div style={{ ...sharedFixed, background: baseBg, zIndex: 0 }} />

            {/* ── Layer 2 — Centre radial glow (soft depth cue) ── */}
            <div
                style={{
                    ...sharedFixed,
                    zIndex: 1,
                    background: `radial-gradient(ellipse 75% 65% at 50% 42%,
                        ${isAlert ? 'rgba(140,10,20,0.18)' : 'rgba(0,80,140,0.18)'} 0%,
                        transparent 70%)`,
                    transition: 'background 0.9s ease',
                }}
            />

            {/* ── Layer 3 — Honeycomb SVG mesh with radial edge fade ── */}
            <div
                style={{
                    ...sharedFixed,
                    zIndex: 2,
                    // Radial mask: full opacity centre → transparent edges → no tiling seams
                    maskImage: 'radial-gradient(ellipse 90% 80% at 50% 48%, black 40%, rgba(0,0,0,0.55) 65%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 48%, black 40%, rgba(0,0,0,0.55) 65%, transparent 100%)',
                }}
            >
                <svg
                    width="100%"
                    height="100%"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ display: 'block' }}
                    aria-hidden="true"
                >
                    <defs>
                        {/* Hex line pattern */}
                        <pattern
                            id="hc-mesh"
                            x="0" y="0"
                            width={PAT_W} height={PAT_H}
                            patternUnits="userSpaceOnUse"
                        >
                            <path d={P_TOP} fill="none" stroke={hexStroke} strokeWidth="0.85" opacity={hexAlpha} />
                            <path d={P_LEFT} fill="none" stroke={hexStroke} strokeWidth="0.85" opacity={hexAlpha} />
                            <path d={P_RIGHT} fill="none" stroke={hexStroke} strokeWidth="0.85" opacity={hexAlpha} />
                        </pattern>

                        {/* Vertex node dots */}
                        <pattern
                            id="hc-dots"
                            x="0" y="0"
                            width={PAT_W} height={PAT_H}
                            patternUnits="userSpaceOnUse"
                        >
                            {/* Top-vertex of top hex, and shared vertices */}
                            <circle cx={(HW / 2).toFixed(2)} cy="0" r="1.3" fill={hexStroke} opacity={hexAlpha * 1.8} />
                            <circle cx={(HW / 2).toFixed(2)} cy={(R * 2).toFixed(2)} r="1.3" fill={hexStroke} opacity={hexAlpha * 1.8} />
                            <circle cx="0" cy={(R * 1.5).toFixed(2)} r="1.3" fill={hexStroke} opacity={hexAlpha * 1.8} />
                            <circle cx={HW.toFixed(2)} cy={(R * 1.5).toFixed(2)} r="1.3" fill={hexStroke} opacity={hexAlpha * 1.8} />
                        </pattern>
                    </defs>

                    <rect width="100%" height="100%" fill="url(#hc-mesh)" />
                    <rect width="100%" height="100%" fill="url(#hc-dots)" />
                </svg>
            </div>

            {/* ── Layer 4a — Slow drift glow blob (top-left) ── */}
            <div
                style={{
                    ...sharedFixed,
                    zIndex: 3,
                    inset: '-12%',          // oversized → drift never exposes an edge
                    background: `radial-gradient(ellipse 55% 45% at 38% 38%, ${glowA} 0%, ${glowB} 45%, transparent 70%)`,
                    animation: 'hc-drift 26s ease-in-out infinite',
                    willChange: 'transform',
                    transition: 'background 0.9s ease',
                }}
            />

            {/* ── Layer 4b — Counter-drift glow (bottom-right) ── */}
            <div
                style={{
                    ...sharedFixed,
                    zIndex: 3,
                    inset: '-12%',
                    background: `radial-gradient(ellipse 45% 35% at 70% 72%, ${glowB} 0%, transparent 65%)`,
                    animation: 'hc-breathe 22s ease-in-out infinite',
                    willChange: 'opacity',
                }}
            />
        </>
    );
};

export default HoneycombBackground;
