// Draws the wires of every .graph and lets nodes be dragged, like in the Blueprint editor.
// Wires come from data-wires="from>to; from>to|class" where the names are data-pin values.
(() => {
  document.documentElement.classList.add('js');
  const wide = matchMedia('(min-width: 1100px)');
  const SVG = 'http://www.w3.org/2000/svg';

  for (const graph of document.querySelectorAll('.graph[data-wires]')) {
    const svg = graph.appendChild(document.createElementNS(SVG, 'svg'));
    svg.setAttribute('aria-hidden', 'true');

    const wires = graph.dataset.wires.split(';').map((wire) => {
      const [ends, name = ''] = wire.trim().split('|');
      const [from, to] = ends.split('>').map((pin) => graph.querySelector(`[data-pin="${pin.trim()}"]`));
      const path = svg.appendChild(document.createElementNS(SVG, 'path'));
      path.setAttribute('class', name);
      path.style.stroke = getComputedStyle(from).getPropertyValue('--pin') || 'var(--exec)';
      return { from, to, path };
    });

    // The pin symbol sits at the outer edge of its row; a reroute knot is its own symbol.
    const point = (pin, isOutput, origin) => {
      const box = pin.getBoundingClientRect();
      const x = pin.matches('.knot') ? box.left + box.width / 2 : isOutput ? box.right - 3 : box.left + 3;
      return [x - origin.left, box.top + box.height / 2 - origin.top];
    };

    const draw = () => {
      if (!wide.matches) return;
      const origin = graph.getBoundingClientRect();
      for (const { from, to, path } of wires) {
        const [x1, y1] = point(from, true, origin);
        const [x2, y2] = point(to, false, origin);
        const bend = Math.max(24, Math.abs(x2 - x1) / 2);
        path.setAttribute('d', `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
      }
    };

    for (const node of graph.querySelectorAll('.node')) {
      node.draggable = false;
      let start = null;
      let moved = false;
      node.addEventListener('pointerdown', (event) => {
        if (!wide.matches || event.button !== 0) return;
        moved = false;
        start = { x: event.clientX, y: event.clientY, left: node.offsetLeft, top: node.offsetTop };
      });
      node.addEventListener('pointermove', (event) => {
        if (!start) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) {
          moved = true;
          node.setPointerCapture(event.pointerId);
          node.classList.add('held');
        }
        const limit = (value, max) => Math.min(Math.max(value, 0), Math.max(max, 0));
        node.style.setProperty('--x', `${limit(start.left + dx, node.offsetParent.clientWidth - node.offsetWidth)}px`);
        node.style.setProperty('--y', `${limit(start.top + dy, node.offsetParent.clientHeight - node.offsetHeight)}px`);
        draw();
      });
      const release = () => { start = null; node.classList.remove('held'); };
      node.addEventListener('pointerup', release);
      node.addEventListener('pointercancel', release);
      // A drag that ends on a link must not open it.
      node.addEventListener('click', (event) => { if (moved) { event.preventDefault(); moved = false; } });
    }

    new ResizeObserver(draw).observe(graph);
    draw();
  }
})();
