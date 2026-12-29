'use client';

import { useEffect, useRef, useState } from 'react';
import { drawMonmouth } from './project-art/monmouth';
import { drawRedCell } from './project-art/red-cell';

const artwork = {
  monmouth: {
    draw: drawMonmouth,
    name: 'Monmouth',
    src: '/img/monmouth-jellyfish.png',
    alt: 'Five jellyfish drawn in ink, with one large jellyfish surrounded by four smaller ones',
    width: 1448,
    height: 1086,
  },
  'red-cell': {
    draw: drawRedCell,
    name: 'Red Cell Systems',
    src: '/img/red-cell-systems.png',
    alt: 'Red Cell Systems mark: two round cells and two crescent cells drawn in ink',
    width: 1254,
    height: 1254,
  },
};

const FRAME_MS = 30;

export function ProjectArtwork({ project }: { project: keyof typeof artwork }) {
  const { draw, name, alt, ...image } = artwork[project];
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
      // Both drawings use an 800 x 600 stage with its origin at the centre.
      const scale = canvas.width / 800;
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
  }, [draw, playing]);

  return (
    <figure className={`project-artwork project-artwork--${project}`} data-ready={ready}>
      {/* The still image shows until the canvas is ready, and when scripts are off. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...image} alt={alt} loading="lazy" decoding="async" />
      <canvas ref={canvasRef} aria-hidden="true" />
      {ready && (
        <button type="button" onClick={() => setPlaying(value => !value)} aria-label={`${playing ? 'Pause' : 'Play'} ${name} animation`}>
          <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M2 1h3v10H2zM7 1h3v10H7z' : 'M2 1l9 5-9 5z'} />
          </svg>
        </button>
      )}
    </figure>
  );
}
