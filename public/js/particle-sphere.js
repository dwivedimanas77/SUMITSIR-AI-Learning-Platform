/**
 * Interactive 3D Bioluminescent Particle Sphere
 * Renders a rotating data orb using HTML5 2D Canvas with 3D projection
 */
(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, numParticles = 350;
  let particles = [];
  let angleX = 0.003;
  let angleY = 0.005;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = canvas.width = rect.width || 400;
    height = canvas.height = rect.height || 400;
  }

  function initParticles() {
    particles = [];
    const radius = Math.min(width, height) * 0.38;
    for (let i = 0; i < numParticles; i++) {
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = 2 * Math.PI * Math.random();

      const x = radius * Math.sin(theta) * Math.cos(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(theta);

      // Color variation: teal-cyan, white, lavender pink
      const rand = Math.random();
      let color;
      if (rand > 0.85) color = 'rgba(253, 233, 255, '; // lavender pink accent
      else if (rand > 0.4) color = 'rgba(203, 255, 252, '; // pale aqua
      else color = 'rgba(0, 130, 124, '; // teal cyan

      particles.push({ x, y, z, baseRadius: Math.random() * 2 + 1, color });
    }
  }

  function rotateX(p, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const y = p.y * cos - p.z * sin;
    const z = p.y * sin + p.z * cos;
    p.y = y;
    p.z = z;
  }

  function rotateY(p, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const x = p.x * cos + p.z * sin;
    const z = -p.x * sin + p.z * cos;
    p.x = x;
    p.z = z;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    const fov = 300;
    const cx = width / 2;
    const cy = height / 2;

    // Draw glowing center orb aura
    const gradient = ctx.createRadialGradient(cx, cy, 10, cx, cy, width * 0.4);
    gradient.addColorStop(0, 'rgba(0, 130, 124, 0.25)');
    gradient.addColorStop(0.6, 'rgba(1, 38, 36, 0.1)');
    gradient.addColorStop(1, 'rgba(1, 38, 36, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(cx, cy, width * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Sort particles by z depth for proper rendering
    particles.sort((a, b) => b.z - a.z);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      rotateX(p, angleX);
      rotateY(p, angleY);

      const scale = fov / (fov + p.z + 200);
      const x2d = p.x * scale + cx;
      const y2d = p.y * scale + cy;

      const alpha = Math.max(0.1, Math.min(1, (p.z + 150) / 300));
      const size = Math.max(0.8, p.baseRadius * scale);

      ctx.fillStyle = p.color + alpha + ')';
      ctx.beginPath();
      ctx.arc(x2d, y2d, size, 0, Math.PI * 2);
      ctx.fill();

      // Connect nearby particles with thin bioluminescent lines
      for (let j = i + 1; j < particles.length; j += 12) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dz = p.z - p2.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 45) {
          const scale2 = fov / (fov + p2.z + 200);
          const x2d_2 = p2.x * scale2 + cx;
          const y2d_2 = p2.y * scale2 + cy;
          ctx.strokeStyle = `rgba(0, 130, 124, ${0.15 * alpha})`;
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(x2d, y2d);
          ctx.lineTo(x2d_2, y2d_2);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    initParticles();
  });

  resize();
  initParticles();
  draw();
})();
