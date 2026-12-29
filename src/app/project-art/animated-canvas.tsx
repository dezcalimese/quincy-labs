'use client';

import { useEffect, useRef, useState } from 'react';

const FRAME_MS = 30;

/** Runs a time-based Canvas 2D drawing. It stops off screen, in hidden tabs, and for reduced motion. */
export function useCanvasAnimation(draw: (context: CanvasRenderingContext2D, time: number) => void, stageWidth: number) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const time = useRef(2);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const follow = () => setPlaying(!reduced.matches);
    follow();
    reduced.addEventListener('change', follow);
    return () => reduced.removeEventListener('change', follow);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    let frame = 0;
    let last = 0;
    let visible = false;

    const render = () => {
      if (!canvas.width) return;
      // Each drawing uses a stage of stageWidth units with its origin at the centre.
      const scale = canvas.width / stageWidth;
      context.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      draw(context, time.current);
    };
    const tick = (now: number) => {
      if (now - last >= FRAME_MS) {
        time.current += Math.min(0.1, (now - last) / 1000);
        last = now;
        render();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!playing || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * density);
      canvas.height = Math.round(canvas.clientHeight * density);
      render();
      setReady(true);
    });
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(canvas);
    visibility.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [draw, playing, stageWidth]);

  return { canvasRef, ready, playing, toggle: () => setPlaying(value => !value) };
}

export function PlayButton({ name, playing, onToggle }: { name: string; playing: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="art-toggle" onClick={onToggle} aria-label={`${playing ? 'Pause' : 'Play'} ${name} animation`}>
      <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true">
        <path d={playing ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z'} />
      </svg>
    </button>
  );
}
