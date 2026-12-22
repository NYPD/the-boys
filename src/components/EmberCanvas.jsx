import React, { useEffect, useRef } from 'react';

export default function EmberCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const colors = [
      'rgba(255, 166, 77, ',   // warm campfire amber
      'rgba(255, 118, 56, ',   // bright ember orange
      'rgba(168, 85, 247, ',   // iconic purple campfire flame
      'rgba(192, 132, 252, ',  // soft violet spark
      'rgba(251, 211, 141, ',  // golden spark
    ];

    const count = Math.min(48, Math.floor(width / 32));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 2.2,
      vy: 0.25 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.35,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.01 + Math.random() * 0.02,
      alpha: 0.2 + Math.random() * 0.55,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.wobble += p.wobbleSpeed;
        p.y -= p.vy;
        p.x += p.vx + Math.sin(p.wobble) * 0.28;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const flicker = 0.72 + Math.sin(p.wobble * 2.3) * 0.28;
        const a = p.alpha * flicker;

        ctx.beginPath();
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.4);
        grad.addColorStop(0, `${p.color}${a})`);
        grad.addColorStop(0.5, `${p.color}${a * 0.45})`);
        grad.addColorStop(1, `${p.color}0)`);
        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="ember-canvas" aria-hidden="true" />;
}

