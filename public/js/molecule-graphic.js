/**
 * Geometric Molecule Diagram Canvas Visual
 * Renders white circles and thin connector lines forming an abstract network diagram
 */
(function () {
  const canvas = document.getElementById('molecule-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;

  const nodes = [
    { x: 0.2, y: 0.3, r: 6, label: 's = ut + ½at²' },
    { x: 0.5, y: 0.2, r: 10, label: 'Motion' },
    { x: 0.8, y: 0.35, r: 7, label: 'v = u + at' },
    { x: 0.35, y: 0.6, r: 8, label: 'Displacement' },
    { x: 0.65, y: 0.65, r: 9, label: 'Inertia (Mass)' },
    { x: 0.85, y: 0.8, r: 6, label: 'F = ma' },
    { x: 0.15, y: 0.8, r: 5, label: 'p = mv' }
  ];

  const connections = [
    [0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 6], [4, 5]
  ];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = canvas.width = rect.width || 340;
    height = canvas.height = rect.height || 340;
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Connections
    ctx.strokeStyle = 'rgba(187, 199, 198, 0.25)';
    ctx.lineWidth = 1;

    connections.forEach(([i, j]) => {
      const n1 = nodes[i];
      const n2 = nodes[j];
      ctx.beginPath();
      ctx.moveTo(n1.x * width, n1.y * height);
      ctx.lineTo(n2.x * width, n2.y * height);
      ctx.stroke();
    });

    // Nodes
    nodes.forEach(node => {
      const nx = node.x * width;
      const ny = node.y * height;

      // Glow halo
      ctx.fillStyle = 'rgba(203, 255, 252, 0.15)';
      ctx.beginPath();
      ctx.arc(nx, ny, node.r + 6, 0, Math.PI * 2);
      ctx.fill();

      // Core circle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(nx, ny, node.r, 0, Math.PI * 2);
      ctx.fill();

      // Label
      ctx.fillStyle = '#edfffe';
      ctx.font = '11px Outfit, sans-serif';
      ctx.fillText(node.label, nx + node.r + 8, ny + 4);
    });
  }

  window.addEventListener('resize', resize);
  resize();
})();
