"use client";

import { loadBasic } from "@tsparticles/basic";
import type { Engine, ISourceOptions } from "@tsparticles/engine";
import { Particles, ParticlesProvider } from "@tsparticles/react";
import { loadSquareShape } from "@tsparticles/shape-square";
import { loadRotateUpdater } from "@tsparticles/updater-rotate";

async function initEngine(engine: Engine) {
  await loadBasic(engine);
  await Promise.all([loadSquareShape(engine), loadRotateUpdater(engine)]);
}

const options: ISourceOptions = {
  fullScreen: { enable: false },
  background: { color: "transparent" },
  fpsLimit: 60,
  detectRetina: true,
  particles: {
    number: { value: 40, density: { enable: true } },
    shape: { type: "square" },
    paint: { fill: { enable: true, color: { value: "#737373" } } },
    opacity: { value: { min: 0.08, max: 0.3 } },
    size: { value: { min: 8, max: 28 } },
    rotate: {
      value: { min: 0, max: 360 },
      direction: "random",
      animation: { enable: true, speed: 4 },
    },
    move: {
      enable: true,
      direction: "none",
      random: true,
      straight: false,
      speed: { min: 0.3, max: 1.2 },
      outModes: { default: "out" },
    },
  },
};

export function ParticlesBackground({ className }: { className?: string }) {
  return (
    <ParticlesProvider init={initEngine}>
      <Particles id="auth-particles" className={className} options={options} />
    </ParticlesProvider>
  );
}
