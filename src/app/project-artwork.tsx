'use client';

import { PlayButton, useCanvasAnimation } from './project-art/animated-canvas';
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

export function ProjectArtwork({ project }: { project: keyof typeof artwork }) {
  const { draw, name, alt, ...image } = artwork[project];
  const { canvasRef, ready, playing, toggle } = useCanvasAnimation(draw, 800);

  return (
    <figure className={`project-artwork project-artwork--${project}`} data-ready={ready}>
      {/* The still image shows until the canvas is ready, and when scripts are off. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...image} alt={alt} loading="lazy" decoding="async" />
      <canvas ref={canvasRef} aria-hidden="true" />
      {ready && <PlayButton name={name} playing={playing} onToggle={toggle} />}
    </figure>
  );
}
