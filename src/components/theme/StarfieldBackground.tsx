import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTheme } from "@components/context/ThemeContext";

/**
 * Nền "bầu trời đêm" cho giao diện Xanh đen (navy):
 * - sao lấp lánh, trôi rất chậm (2 lớp xa/gần tạo chiều sâu)
 * - bụi sao mờ li ti
 * - thỉnh thoảng có sao băng
 *
 * Canvas nằm cố định phía sau toàn bộ giao diện (z-index -1, không nhận chuột).
 * Màu nền gradient + vầng tinh vân nằm ở body (global.scss, [data-theme="navy"]).
 * Người dùng bật "giảm chuyển động" (prefers-reduced-motion) thì chỉ vẽ tĩnh 1 lần.
 */

type Star = {
    x: number;
    y: number;
    r: number;
    alpha: number;
    twinkleSpeed: number;
    phase: number;
    vx: number;
    color: string;
};

type ShootingStar = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
};

const STAR_COLORS = ["255,255,255", "220,232,255", "200,220,255", "255,244,220"];

const rand = (min: number, max: number) => Math.random() * (max - min) + min;

const createStars = (w: number, h: number): { stars: Star[]; dust: Star[] } => {
    const area = w * h;
    const starCount = Math.min(420, Math.round(area / 4200));
    const dustCount = Math.min(700, Math.round(area / 2600));

    const stars: Star[] = Array.from({ length: starCount }, () => {
        const near = Math.random() < 0.18; // ~18% sao "gần": to hơn, trôi nhanh hơn
        return {
            x: Math.random() * w,
            y: Math.random() * h,
            r: near ? rand(0.9, 1.6) : rand(0.35, 0.9),
            alpha: near ? rand(0.65, 1) : rand(0.35, 0.8),
            twinkleSpeed: rand(0.6, 2.2),
            phase: Math.random() * Math.PI * 2,
            vx: near ? rand(0.012, 0.03) : rand(0.003, 0.01),
            color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        };
    });

    const dust: Star[] = Array.from({ length: dustCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(0.2, 0.5),
        alpha: rand(0.08, 0.3),
        twinkleSpeed: rand(0.2, 0.8),
        phase: Math.random() * Math.PI * 2,
        vx: rand(0.001, 0.004),
        color: "190,210,255",
    }));

    return { stars, dust };
};

const Starfield = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        let w = 0;
        let h = 0;
        let stars: Star[] = [];
        let dust: Star[] = [];
        const shooting: ShootingStar[] = [];
        let nextShootAt = performance.now() + rand(2500, 6000);
        let raf = 0;
        let last = performance.now();

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ({ stars, dust } = createStars(w, h));
        };

        const drawPoint = (s: Star, t: number) => {
            const twinkle = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.phase);
            const a = s.alpha * twinkle;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${s.color},${a})`;
            ctx.fill();
            // quầng sáng nhẹ cho sao to
            if (s.r > 1.1) {
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${s.color},${a * 0.08})`;
                ctx.fill();
            }
        };

        const spawnShootingStar = () => {
            const angle = rand(Math.PI * 0.12, Math.PI * 0.28); // chéo xuống phải
            const speed = rand(0.7, 1.1); // px / ms
            shooting.push({
                x: rand(w * 0.05, w * 0.7),
                y: rand(0, h * 0.35),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0,
                maxLife: rand(700, 1200),
            });
        };

        const drawShootingStars = (dt: number) => {
            for (let i = shooting.length - 1; i >= 0; i--) {
                const s = shooting[i];
                s.life += dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;
                const p = s.life / s.maxLife;
                if (p >= 1) {
                    shooting.splice(i, 1);
                    continue;
                }
                const fade = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
                const tail = 110;
                const tx = s.x - s.vx * tail;
                const ty = s.y - s.vy * tail;
                const grad = ctx.createLinearGradient(s.x, s.y, tx, ty);
                grad.addColorStop(0, `rgba(255,255,255,${0.9 * fade})`);
                grad.addColorStop(1, "rgba(255,255,255,0)");
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.4;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(tx, ty);
                ctx.stroke();
            }
        };

        const frame = (now: number) => {
            const dt = Math.min(now - last, 50); // tab ẩn lâu quay lại không bị nhảy
            last = now;
            const t = now / 1000;

            ctx.clearRect(0, 0, w, h);

            for (const d of dust) {
                d.x += d.vx * dt;
                if (d.x > w) d.x -= w;
                drawPoint(d, t);
            }
            for (const s of stars) {
                s.x += s.vx * dt;
                if (s.x > w) s.x -= w;
                drawPoint(s, t);
            }

            if (now >= nextShootAt) {
                spawnShootingStar();
                nextShootAt = now + rand(4000, 9000);
            }
            drawShootingStars(dt);

            raf = requestAnimationFrame(frame);
        };

        const drawStatic = () => {
            ctx.clearRect(0, 0, w, h);
            for (const d of dust) drawPoint(d, 0);
            for (const s of stars) drawPoint(s, 0);
        };

        const start = () => {
            cancelAnimationFrame(raf);
            last = performance.now();
            raf = requestAnimationFrame(frame);
        };

        const onResize = () => {
            resize();
            if (reduceMotion) drawStatic();
        };

        // Tạm dừng khi tab bị ẩn cho đỡ tốn CPU
        const onVisibility = () => {
            if (document.hidden) cancelAnimationFrame(raf);
            else if (!reduceMotion) start();
        };

        resize();
        if (reduceMotion) drawStatic();
        else start();

        window.addEventListener("resize", onResize);
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: "fixed",
                inset: 0,
                zIndex: -1,
                pointerEvents: "none",
            }}
        />
    );
};

/** Chỉ hiện ở giao diện Xanh đen */
const StarfieldBackground = () => {
    const { theme } = useTheme();
    if (theme !== "navy") return null;
    return createPortal(<Starfield />, document.body);
};

export default StarfieldBackground;
