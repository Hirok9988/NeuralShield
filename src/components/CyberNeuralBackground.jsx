import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useCyberState } from '../context/CyberStateContext';

/**
 * CyberNeuralBackground
 *
 * Renders an animated Three.js neural network at z-index -1, behind all UI.
 *
 * Dark mode  → neon cyan glow  (#00f6ff / #00e5ff), higher opacity
 * Light mode → dark graphite   (#111827 / #1f2937), no glow, blueprint style
 *
 * Props:
 *   theme: 'dark' | 'light'  (controlled by Layout)
 */
const CyberNeuralBackground = ({ theme = 'dark' }) => {
    const canvasRef = useRef(null);
    const { riskLevel, trustScore } = useCyberState();

    const NODE_COUNT = 100;
    const CONNECTION_DISTANCE = 150;

    const sceneRef = useRef(null);
    const nodesRef = useRef([]);
    const linesRef = useRef(null);
    const frameRef = useRef(null);

    // ── Color palette based on risk level AND theme ─────────────────────────
    const getPalette = (level, isDark) => {
        if (!isDark) {
            // Light mode: dark graphite lines — blueprint / architectural style
            return {
                node: 0x111827,  // near-black graphite
                line: 0x1f2937,  // slightly lighter graphite
                lineOpacity: 0.35,      // clearly visible, no glow
            };
        }
        // Dark mode: neon glow based on risk
        switch (level) {
            case 'Low': return { node: 0x00f6ff, line: 0x00e5ff, lineOpacity: 0.45 };
            case 'Medium': return { node: 0xf59e0b, line: 0xfbbf24, lineOpacity: 0.40 };
            case 'High': return { node: 0xf97316, line: 0xfb923c, lineOpacity: 0.40 };
            case 'Critical': return { node: 0xff003c, line: 0xff1a52, lineOpacity: 0.50 };
            default: return { node: 0x00f6ff, line: 0x00e5ff, lineOpacity: 0.45 };
        }
    };

    // ── Mount: create scene, renderer, animation loop ───────────────────────
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const width = window.innerWidth;
        const height = window.innerHeight;

        const scene = new THREE.Scene();
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.z = 400;

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x000000, 0); // fully transparent

        const isDark = theme !== 'light';
        const palette = getPalette(riskLevel, isDark);

        // Nodes
        const geometry = new THREE.SphereGeometry(1.5, 8, 8);
        const nodes = [];
        for (let i = 0; i < NODE_COUNT; i++) {
            const mat = new THREE.MeshBasicMaterial({ color: palette.node });
            const mesh = new THREE.Mesh(geometry, mat);
            mesh.position.set(
                (Math.random() - 0.5) * 800,
                (Math.random() - 0.5) * 600,
                (Math.random() - 0.5) * 400
            );
            mesh.userData.velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 0.5
            );
            scene.add(mesh);
            nodes.push(mesh);
        }
        nodesRef.current = nodes;

        // Lines
        const lineMat = new THREE.LineBasicMaterial({
            color: palette.line,
            transparent: true,
            opacity: palette.lineOpacity,
        });
        const lineGeo = new THREE.BufferGeometry();
        const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
        scene.add(lineMesh);
        linesRef.current = lineMesh;

        // Animation loop
        let tick = 0;
        const animate = () => {
            tick += 0.01;
            const speed = 1 + (100 - (trustScore ?? 80)) / 25;

            nodes.forEach(node => {
                node.position.addScaledVector(node.userData.velocity, speed);
                if (Math.abs(node.position.x) > 450) node.userData.velocity.x *= -1;
                if (Math.abs(node.position.y) > 350) node.userData.velocity.y *= -1;
                if (Math.abs(node.position.z) > 250) node.userData.velocity.z *= -1;
            });

            const positions = [];
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    if (nodes[i].position.distanceTo(nodes[j].position) < CONNECTION_DISTANCE) {
                        positions.push(
                            nodes[i].position.x, nodes[i].position.y, nodes[i].position.z,
                            nodes[j].position.x, nodes[j].position.y, nodes[j].position.z
                        );
                    }
                }
            }
            lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            lineGeo.attributes.position.needsUpdate = true;

            // Critical pulse
            if (riskLevel === 'Critical' && isDark) {
                const pulse = Math.sin(tick * 5) * 0.2 + 0.8;
                lineMat.opacity = palette.lineOpacity * pulse;
                nodes.forEach(n => n.scale.setScalar(pulse));
            } else {
                lineMat.opacity = palette.lineOpacity;
                nodes.forEach(n => n.scale.setScalar(1));
            }

            renderer.render(scene, camera);
            frameRef.current = requestAnimationFrame(animate);
        };
        animate();

        const onResize = () => {
            const w = window.innerWidth, h = window.innerHeight;
            renderer.setSize(w, h);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
        };
        window.addEventListener('resize', onResize);

        return () => {
            window.removeEventListener('resize', onResize);
            cancelAnimationFrame(frameRef.current);
            renderer.dispose();
            geometry.dispose();
            lineGeo.dispose();
            lineMat.dispose();
            nodes.forEach(n => n.material.dispose());
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Reactive: update colors when THEME changes ──────────────────────────
    useEffect(() => {
        if (!nodesRef.current.length || !linesRef.current) return;
        const isDark = theme !== 'light';
        const palette = getPalette(riskLevel, isDark);

        nodesRef.current.forEach(n => n.material.color.setHex(palette.node));
        linesRef.current.material.color.setHex(palette.line);
        linesRef.current.material.opacity = palette.lineOpacity;
    }, [theme, riskLevel]);

    const isDark = theme !== 'light';

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: -1,        // behind ALL page content, no wrapper needed
                pointerEvents: 'none',
                opacity: isDark ? 1 : 0.85,
                // Neon glow only in dark mode
                filter: isDark && riskLevel === 'Critical'
                    ? 'drop-shadow(0 0 10px rgba(255,0,60,0.4))'
                    : 'none',
                transition: 'opacity 0.6s ease',
            }}
        />
    );
};

export default CyberNeuralBackground;
