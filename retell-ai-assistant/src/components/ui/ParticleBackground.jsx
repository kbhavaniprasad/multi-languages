/**
 * ParticleBackground.jsx
 * Floating glowing particle canvas rendered behind the app.
 */

import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 55;

class Particle {
  constructor(canvas) {
    this.reset(canvas);
  }

  reset(canvas) {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.radius = Math.random() * 1.8 + 0.4;
    this.speedX = (Math.random() - 0.5) * 0.25;
    this.speedY = (Math.random() - 0.5) * 0.25;
    this.opacity = Math.random() * 0.5 + 0.1;
    this.opacityDelta = (Math.random() * 0.004 + 0.001) * (Math.random() > 0.5 ? 1 : -1);
    // Color: random between neon violet and cyan
    this.hue = Math.random() > 0.5 ? 265 : 188; // 265 = violet, 188 = cyan
    this.saturation = 80 + Math.random() * 20;
  }

  update(canvas) {
    this.x += this.speedX;
    this.y += this.speedY;
    this.opacity += this.opacityDelta;

    if (this.opacity <= 0.05 || this.opacity >= 0.6) this.opacityDelta *= -1;
    if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
    if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
  }

  draw(ctx) {
    ctx.beginPath();
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, this.radius * 4
    );
    const color = `hsla(${this.hue}, ${this.saturation}%, 70%,`;
    gradient.addColorStop(0, `${color}${this.opacity})`);
    gradient.addColorStop(1, `${color}0)`);
    ctx.fillStyle = gradient;
    ctx.arc(this.x, this.y, this.radius * 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

const ParticleBackground = () => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    // Initialize particles
    particlesRef.current = Array.from(
      { length: PARTICLE_COUNT },
      () => new Particle(canvas)
    );

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current.forEach((p) => {
        p.update(canvas);
        p.draw(ctx);
      });
      animRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      resize();
      particlesRef.current.forEach((p) => p.reset(canvas));
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="particle-canvas"
      aria-hidden="true"
    />
  );
};

export default ParticleBackground;
