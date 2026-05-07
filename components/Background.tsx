"use client";

import { useEffect, useRef } from "react";

export default function Background() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let animId: number;
    let t = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Orbs config
    const orbs = [
      {
        x: 0.15,
        y: 0.2,
        r: 0.38,
        color: "184,255,60",
        speed: 0.00018,
        ox: 0.06,
        oy: 0.05,
      },
      {
        x: 0.8,
        y: 0.15,
        r: 0.32,
        color: "100,80,255",
        speed: 0.00024,
        ox: 0.05,
        oy: 0.07,
      },
      {
        x: 0.5,
        y: 0.75,
        r: 0.3,
        color: "0,200,255",
        speed: 0.0002,
        ox: 0.07,
        oy: 0.04,
      },
      {
        x: 0.85,
        y: 0.7,
        r: 0.25,
        color: "180,60,255",
        speed: 0.00016,
        ox: 0.04,
        oy: 0.06,
      },
      {
        x: 0.3,
        y: 0.6,
        r: 0.22,
        color: "255,180,40",
        speed: 0.00022,
        ox: 0.06,
        oy: 0.05,
      },
    ];

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      t++;

      // Deep base
      ctx.fillStyle = "#06060a";
      ctx.fillRect(0, 0, W, H);

      // Orbs
      orbs.forEach((o) => {
        const px = (o.x + Math.sin(t * o.speed * 1.3 + o.ox * 10) * o.ox) * W;
        const py = (o.y + Math.cos(t * o.speed + o.oy * 10) * o.oy) * H;
        const radius = o.r * Math.max(W, H);

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius);
        grad.addColorStop(0, `rgba(${o.color}, 0.13)`);
        grad.addColorStop(0.4, `rgba(${o.color}, 0.06)`);
        grad.addColorStop(1, `rgba(${o.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
      });

      // Subtle vignette
      const vig = ctx.createRadialGradient(
        W / 2,
        H / 2,
        H * 0.2,
        W / 2,
        H / 2,
        H * 0.9,
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
