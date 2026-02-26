import React from 'react';

// ─── Hex Geometry ──────────────────────────────────────────────────────────────
const R = 68;
const HW = +(R * Math.sqrt(3)).toFixed(4);
const PAT_W = HW;
const PAT_H = R * 3;

const hexPath = (cx, cy) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${(cx + R * Math.cos(a)).toFixed(3)},${(cy + R * Math.sin(a)).toFixed(3)}`;
    });
    return `M${pts[0]}L${pts[1]}L${pts[2]}L${pts[3]}L${pts[4]}L${pts[5]}Z`;
};

const P_TOP = hexPath(HW / 2, R);
const P_LEFT = hexPath(0, R * 2.5);
const P_RIGHT = hexPath(HW, R * 2.5);

const uniqueVerts = (() => {
    const seen = new Set();
    const out = [];
    [[HW / 2, R], [0, R * 2.5], [HW, R * 2.5]].forEach(([cx, cy]) => {
        for (let i = 0; i < 6; i++) {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            const x = +(cx + R * Math.cos(a)).toFixed(2);
            const y = +(cy + R * Math.sin(a)).toFixed(2);
            const k = `${x},${y}`;
            if (!seen.has(k)) { seen.add(k); out.push({ x, y }); }
        }
    });
    return out;
})();

if (typeof document !== 'undefined' && !document.getElementById('pb-kf')) {
    const el = document.createElement('style');
    el.id = 'pb-kf';
    el.textContent = `
        @keyframes pb-drift {
            0%,100% { transform:translate3d( 0px,  0px,0) scale(1.00); }
            33%      { transform:translate3d(22px,-14px,0) scale(1.03); }
            66%      { transform:translate3d(-12px,16px,0) scale(0.97); }
        }
        @keyframes pb-breathe { 0%,100%{opacity:0;} 50%{opacity:0.08;} }
        @keyframes pb-drift-l {
            0%,100% { transform:translate3d(0px,0px,0) scale(1.00); }
            50%      { transform:translate3d(14px,10px,0) scale(1.02); }
        }
    `;
    document.head.appendChild(el);
}

/**
 * PremiumBackground — adapts between:
 *   dark  → deep black + frosted-white/cyan hex
 *   light → soft white/gray + dark blue hex (enterprise)
 */
const PremiumBackground = ({ theme = 'dark' }) => {
    const isLight = theme === 'light';

    const base = { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: -20 };

    // ── DARK mode layers ──────────────────────────────────────────────────
    if (!isLight) {
        const hexStroke = 'rgba(200,230,255,0.068)';
        const dotSmall = 'rgba(160,215,255,0.20)';
        const dotLarge = 'rgba(200,235,255,0.28)';
        const glowCore = 'rgba(0,195,230,0.085)';
        const glowEdge = 'rgba(0,100,180,0.048)';
        const invertedMask = 'radial-gradient(ellipse 72% 64% at 50% 50%, transparent 0%, transparent 40%, rgba(0,0,0,0.35) 58%, rgba(0,0,0,0.72) 75%, black 94%)';

        return (
            <>
                {/* L1 — Deep black radial foundation */}
                <div style={{
                    ...base, zIndex: -3,
                    background: 'radial-gradient(ellipse 80% 70% at 32% 22%, #0f172a 0%, #05070d 45%, #000 100%)',
                    transition: 'background 0.6s ease',
                }} />

                {/* L2 — Frosted-white hex mesh (edge-only, inverted mask) */}
                <div style={{
                    ...base, zIndex: -2,
                    maskImage: invertedMask, WebkitMaskImage: invertedMask,
                }}>
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }} aria-hidden="true">
                        <defs>
                            <pattern id="pb-lines" x="0" y="0" width={PAT_W} height={PAT_H} patternUnits="userSpaceOnUse">
                                <path d={P_TOP} fill="none" stroke={hexStroke} strokeWidth="0.65" />
                                <path d={P_LEFT} fill="none" stroke={hexStroke} strokeWidth="0.65" />
                                <path d={P_RIGHT} fill="none" stroke={hexStroke} strokeWidth="0.65" />
                            </pattern>
                            <pattern id="pb-dots" x="0" y="0" width={PAT_W} height={PAT_H} patternUnits="userSpaceOnUse">
                                {uniqueVerts.map(({ x, y }, i) => (
                                    <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 3.6 : 2.0}
                                        fill={i % 4 === 0 ? dotLarge : dotSmall} />
                                ))}
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#pb-lines)" />
                        <rect width="100%" height="100%" fill="url(#pb-dots)" />
                    </svg>
                </div>

                {/* L3 — Slow teal focal glow */}
                <div style={{
                    position: 'fixed', inset: '-18%', zIndex: -2, pointerEvents: 'none',
                    background: `radial-gradient(ellipse 52% 46% at 50% 44%, ${glowCore} 0%, ${glowEdge} 42%, transparent 68%)`,
                    animation: 'pb-drift 32s ease-in-out infinite', willChange: 'transform',
                }} />

                {/* L4 — Counter-glow bottom-right */}
                <div style={{
                    ...base, zIndex: -2,
                    background: `radial-gradient(ellipse 40% 36% at 74% 76%, ${glowEdge} 0%, transparent 65%)`,
                    animation: 'pb-breathe 24s ease-in-out infinite', willChange: 'opacity',
                }} />
            </>
        );
    }

    // ── LIGHT mode layers ─────────────────────────────────────────────────
    // Bright soft gradients, dark blue hex strokes, NO glows — real shadows.
    const lightHex = 'rgba(0,40,120,0.055)';
    const lightDot = 'rgba(0,60,160,0.14)';
    const lightDotL = 'rgba(0,80,200,0.20)';
    // Inverted mask: edges visible, centre transparent (same concept, lighter fade)
    const lightMask = 'radial-gradient(ellipse 72% 64% at 50% 50%, transparent 0%, transparent 35%, rgba(0,0,0,0.28) 55%, rgba(0,0,0,0.55) 75%, rgba(0,0,0,0.8) 94%)';

    return (
        <>
            {/* L1 — Soft grey radial foundation (Mandatory Spec) */}
            <div style={{
                ...base, zIndex: -3,
                background: 'var(--bg-main)',
                transition: 'background 0.6s ease',
            }} />


            {/* L3 — Dark blue hex mesh (edge-only via inverted mask) */}
            <div style={{
                ...base, zIndex: -2,
                maskImage: lightMask, WebkitMaskImage: lightMask,
            }}>
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }} aria-hidden="true">
                    <defs>
                        <pattern id="pb-lines-l" x="0" y="0" width={PAT_W} height={PAT_H} patternUnits="userSpaceOnUse">
                            <path d={P_TOP} fill="none" stroke={lightHex} strokeWidth="0.7" />
                            <path d={P_LEFT} fill="none" stroke={lightHex} strokeWidth="0.7" />
                            <path d={P_RIGHT} fill="none" stroke={lightHex} strokeWidth="0.7" />
                        </pattern>
                        <pattern id="pb-dots-l" x="0" y="0" width={PAT_W} height={PAT_H} patternUnits="userSpaceOnUse">
                            {uniqueVerts.map(({ x, y }, i) => (
                                <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 3.4 : 1.8}
                                    fill={i % 4 === 0 ? lightDotL : lightDot} />
                            ))}
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#pb-lines-l)" />
                    <rect width="100%" height="100%" fill="url(#pb-dots-l)" />
                </svg>
            </div>

            {/* L4 — Very soft blue tint in top-left (replaces glow) */}
            <div style={{
                ...base, zIndex: -2,
                background: 'radial-gradient(ellipse 55% 45% at 20% 15%, rgba(0,80,200,0.055) 0%, transparent 65%)',
                animation: 'pb-drift-l 35s ease-in-out infinite', willChange: 'transform',
            }} />
        </>
    );
};

export default PremiumBackground;
