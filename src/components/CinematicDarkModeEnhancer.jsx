import React from 'react';
import { useCyberState } from '../context/CyberStateContext';

// ─── Particles (deterministic) ─────────────────────────────────────────────────
const PARTICLES = (() => {
    let s = 0xBEEFC0DE;
    const rand = () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 0xffffffff; };
    return Array.from({ length: 26 }, (_, i) => ({
        id: i, x: (rand() * 100).toFixed(2), y: (rand() * 100).toFixed(2),
        r: 1 + (rand() > 0.65 ? 1 : 0), anim: ['cm-p1', 'cm-p2', 'cm-p3'][i % 3],
        delay: (rand() * 22).toFixed(1), duration: (38 + rand() * 14).toFixed(1),
    }));
})();

// ─── Risk accent palette ───────────────────────────────────────────────────────
const RISK_ACCENT = {
    Low: { edge: 'rgba(0,240,200,0.055)', center: 'rgba(0,210,215,0.060)' },
    Medium: { edge: 'rgba(30,130,255,0.062)', center: 'rgba(0,165,255,0.052)' },
    High: { edge: 'rgba(255,176,32,0.058)', center: 'rgba(240,145,0,0.048)' },
    Critical: { edge: 'rgba(210,20,40,0.055)', center: 'rgba(0,200,220,0.052)' },
};

// ─── CSS injection ─────────────────────────────────────────────────────────────
if (typeof document !== 'undefined' && !document.getElementById('cm-styles')) {
    const el = document.createElement('style');
    el.id = 'cm-styles';
    el.textContent = `
        @keyframes cm-p1 {
            0%,100%{transform:translate3d(0,0,0);opacity:0.040;}
            35%{transform:translate3d(16px,-22px,0);opacity:0.062;}
            70%{transform:translate3d(-8px,12px,0);opacity:0.028;}
        }
        @keyframes cm-p2 {
            0%,100%{transform:translate3d(0,0,0);opacity:0.032;}
            40%{transform:translate3d(-20px,18px,0);opacity:0.058;}
            80%{transform:translate3d(10px,-10px,0);opacity:0.026;}
        }
        @keyframes cm-p3 {
            0%,100%{transform:translate3d(0,0,0);opacity:0.038;}
            30%{transform:translate3d(14px,20px,0);opacity:0.068;}
            65%{transform:translate3d(-16px,-14px,0);opacity:0.022;}
        }
        @keyframes cm-focal {
            0%,100%{transform:translate3d(0,0,0) scale(1.00);}
            33%{transform:translate3d(20px,-14px,0) scale(1.04);}
            66%{transform:translate3d(-12px,16px,0) scale(0.97);}
        }
        @keyframes cm-edge {
            0%,100%{opacity:0.070;}
            50%{opacity:0.110;}
        }

        /* ── DARK MODE glass ── */
        [data-theme="dark"] .glass {
            background: linear-gradient(148deg,
                rgba(255,255,255,0.058) 0%,
                rgba(255,255,255,0.020) 100%
            ) !important;
            border: 1px solid rgba(255,255,255,0.09) !important;
            box-shadow:
                inset 0 1px 0 rgba(255,255,255,0.09),
                0 4px 32px rgba(0,0,0,0.55),
                0 0 60px rgba(0,255,200,0.04) !important;
            backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
        }

        /* ── LIGHT MODE glass — grey glass spec ── */
        [data-theme="light"] .glass {
            background: rgba(230, 235, 242, 0.60) !important;
            border: 1px solid rgba(255, 255, 255, 0.30) !important;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;
            backdrop-filter: blur(16px) !important;
            -webkit-backdrop-filter: blur(16px) !important;
        }

        /* ── LIGHT MODE sidebar — soft grey surface ── */
        [data-theme="light"] aside.glass {
            background: #dde3ea !important;
            border-right: 1px solid rgba(0, 0, 0, 0.06) !important;
            backdrop-filter: none !important;
        }

        /* ── LIGHT MODE text hierarchy ── */

        [data-theme="light"] {
            color: #0f172a;
        }
        [data-theme="light"] .text-slate-100,
        [data-theme="light"] .text-white {
            color: #0f172a !important;
        }
        [data-theme="light"] .text-slate-200,
        [data-theme="light"] .text-slate-300 {
            color: #1e293b !important;
        }
        [data-theme="light"] .text-slate-400,
        [data-theme="light"] .text-slate-500 {
            color: #334155 !important;
        }
        [data-theme="light"] .text-slate-600 {
            color: #1e293b !important;
        }
        /* Remove neon text shadows in light mode */
        [data-theme="light"] [style*="text-shadow"] {
            text-shadow: none !important;
        }
        /* Suppress border-white utilities in light mode */
        [data-theme="light"] .border-white\/10 {
            border-color: rgba(0,0,0,0.10) !important;
        }

        /* ── Smooth transitions ── */
        [data-theme="dark"], [data-theme="light"] {
            transition: background-color 0.5s ease, color 0.3s ease;
        }
    `;
    document.head.appendChild(el);
}

/**
 * CinematicDarkModeEnhancer
 *
 * Dark: glow-based directional lighting + particles + focal glow
 * Light: soft vignette edges + very subtle blue tint + NO glow particles
 */
const CinematicDarkModeEnhancer = ({ theme = 'dark' }) => {
    const { riskLevel } = useCyberState();
    const isLight = theme === 'light';
    const riskKey = riskLevel || 'Low';
    const accent = RISK_ACCENT[riskKey] || RISK_ACCENT.Low;

    const T = 'background 0.6s ease, opacity 0.6s ease';
    const base = { position: 'fixed', inset: 0, pointerEvents: 'none' };

    if (isLight) {
        // ── LIGHT MODE: minimal atmospheric layers — clean, no fog ─────────
        return (
            <>
                {/* Very faint bottom shadow band for depth separation */}
                <div style={{
                    ...base, zIndex: 4,
                    background: 'linear-gradient(to top, rgba(203,213,225,0.15) 0%, transparent 18%)',
                }} />

                {/* Risk edge tint — almost invisible */}
                <div style={{
                    ...base, zIndex: 5,
                    background: `radial-gradient(ellipse 100% 100% at 50% 50%, transparent 60%, ${accent.edge} 88%, ${accent.edge} 100%)`,
                    opacity: 0.5,
                    transition: T,
                }} />
                {/* No particles, no glow blobs, no fog in light mode */}
            </>
        );
    }

    // ── DARK MODE atmospheric layers ──────────────────────────────────────
    return (
        <>
            {/* A — Left-edge cyan breathing light */}
            <div style={{
                ...base, zIndex: 4,
                background: 'linear-gradient(to right, rgba(0,215,255,0.075) 0%, transparent 26%)',
                animation: 'cm-edge 18s ease-in-out infinite', transition: T,
            }} />

            {/* B — Top soft blue reflection */}
            <div style={{
                ...base, zIndex: 4,
                background: 'linear-gradient(to bottom, rgba(0,70,180,0.052) 0%, transparent 20%)',
            }} />

            {/* C — Bottom depth vignette */}
            <div style={{
                ...base, zIndex: 4,
                background: 'linear-gradient(to top, rgba(0,0,0,0.32) 0%, rgba(0,0,0,0.08) 18%, transparent 38%)',
            }} />

            {/* D — Vertical hex depth enhancer */}
            <div style={{
                ...base, zIndex: 5,
                background: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.12) 48%, rgba(0,0,0,0.32) 100%)',
                mixBlendMode: 'multiply',
            }} />

            {/* E — Risk-adaptive edge vignette */}
            <div style={{
                ...base, zIndex: 5,
                background: `radial-gradient(ellipse 100% 100% at 50% 50%, transparent 54%, ${accent.edge} 83%, ${accent.edge} 100%)`,
                transition: T,
            }} />

            {/* F — Focal drift glow */}
            <div style={{
                position: 'fixed', inset: '-20%', zIndex: 6, pointerEvents: 'none',
                background: `radial-gradient(ellipse 46% 40% at 52% 44%, ${accent.center} 0%, transparent 62%)`,
                animation: 'cm-focal 28s ease-in-out infinite', willChange: 'transform', transition: T,
            }} />

            {/* G — Micro-particles */}
            <div style={{ ...base, zIndex: 7, overflow: 'hidden' }}>
                {PARTICLES.map(p => (
                    <div key={p.id} style={{
                        position: 'absolute', left: `${p.x}%`, top: `${p.y}%`,
                        width: p.r * 2, height: p.r * 2, borderRadius: '50%',
                        background: 'rgba(0,225,255,0.50)',
                        animation: `${p.anim} ${p.duration}s ${p.delay}s ease-in-out infinite`,
                        willChange: 'transform, opacity', opacity: 0,
                    }} />
                ))}
            </div>
        </>
    );
};

export default CinematicDarkModeEnhancer;
