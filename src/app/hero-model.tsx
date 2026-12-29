'use client';

import { PlayButton, useCanvasAnimation } from './project-art/animated-canvas';
import { drawModel } from './project-art/model';

export function HeroModel() {
  const { canvasRef, ready, playing, toggle } = useCanvasAnimation(drawModel, 500);

  return (
    <figure className="hero-art" data-playing={playing}>
      <div className="hero-model">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/silbern.png"
          alt="Quincy Labs architectural model with a central structure and surrounding arches"
          width="500"
          height="500"
          fetchPriority="high"
        />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      {ready && <PlayButton name="Quincy Labs model" playing={playing} onToggle={toggle} />}
    </figure>
  );
}
