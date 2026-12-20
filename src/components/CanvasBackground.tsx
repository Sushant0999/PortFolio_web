import { useEffect, useRef } from 'react';

interface TelemetryPulse {
  x: number;
  y: number;
  phase: number;
  speed: number;
}

const ACCENT = '#d8f53e';
const GRID_SIZE = 48;

export default function CanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pulses: TelemetryPulse[] = [];
    const buildPulses = () => {
      pulses.length = 0;
      const cols = Math.max(1, Math.floor(width / GRID_SIZE));
      const rows = Math.max(1, Math.floor(height / GRID_SIZE));
      const count = Math.min(14, Math.max(6, Math.floor((cols * rows) / 34)));
      for (let i = 0; i < count; i++) {
        const col = Math.floor(Math.random() * cols);
        const row = Math.floor(Math.random() * rows);
        pulses.push({
          x: col * GRID_SIZE,
          y: row * GRID_SIZE,
          phase: Math.random() * Math.PI * 2,
          speed: 0.014 + Math.random() * 0.014,
        });
      }
    };

    buildPulses();

    const drawStaticGrid = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
      for (let x = 0; x < width; x += GRID_SIZE) {
        for (let y = 0; y < height; y += GRID_SIZE) {
          ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
        }
      }
    };

    let animFrameId = 0;
    const render = () => {
      drawStaticGrid();

      for (const p of pulses) {
        if (!prefersReducedMotion) {
          p.phase += p.speed;
        }
        const alpha = prefersReducedMotion ? 0.2 : (Math.sin(p.phase) + 1) * 0.16 + 0.04;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.globalAlpha = alpha;
        ctx.fill();

        ctx.strokeStyle = ACCENT;
        ctx.globalAlpha = alpha * 0.35;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(p.x - 5, p.y);
        ctx.lineTo(p.x + 5, p.y);
        ctx.moveTo(p.x, p.y - 5);
        ctx.lineTo(p.x, p.y + 5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && !document.hidden) {
        animFrameId = requestAnimationFrame(render);
      }
    };

    render();

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      buildPulses();
      if (prefersReducedMotion || document.hidden) {
        render();
      }
    };

    const handleVisibility = () => {
      if (!document.hidden && !prefersReducedMotion) {
        cancelAnimationFrame(animFrameId);
        animFrameId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(animFrameId);
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-65"
    />
  );
}
