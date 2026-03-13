// ── Config ──
const radius = 3;
const greyColor = '#1e1e28';

// ── Tooltip ──
const tooltip = d3.select('#tooltip');

// ── Load data & render ──
d3.json('waffle-data.json').then(metric => {
  const cols = metric.cols || 25;
  const totalCells = metric.totalCells || (cols * cols);
  const cellSize = Math.min(20, Math.floor(540 / cols));
  const gap = Math.max(2, Math.floor(cellSize * 0.1));
  const width = cols * (cellSize + gap) - gap;
  const rows = Math.ceil(totalCells / cols);
  const height = rows * (cellSize + gap) - gap;

  // ── Stick figure shape (row, col pairs on 25×25 grid) ──
  const figure = [];
  const add = (r, ...cs) => cs.forEach(c => figure.push(r * 25 + c));

  // Head (rows 1–5)
  add(1, 11, 12, 13);
  add(2, 10, 11, 12, 13, 14);
  add(3, 10, 11, 12, 13, 14);
  add(4, 10, 11, 12, 13, 14);
  add(5, 11, 12, 13);

  // Neck (row 6)
  add(6, 12);

  // Body (rows 7–14)
  for (let r = 7; r <= 14; r++) add(r, 11, 12, 13);

  // Arms (rows 9–10)
  add(9, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 18, 19);
  add(10, 4, 5, 19, 20);

  // Legs (rows 15–20)
  add(15, 10, 11, 13, 14);
  add(16, 9, 10, 14, 15);
  add(17, 8, 9, 15, 16);
  add(18, 7, 8, 16, 17);
  add(19, 6, 7, 17, 18);
  add(20, 5, 6, 18, 19);

  // Feet (row 21)
  add(21, 4, 5, 19, 20);

  const figureSet = new Set(figure);

  const cells = d3.range(totalCells).map(i => ({
    index: i,
    active: figureSet.has(i),
  }));

  // ── SVG ──
  const svg = d3.select('#waffle')
    .attr('width', width)
    .attr('height', height);

  // ── Title ──
  d3.select('#metric-label').text(metric.label);
  d3.select('#metric-value').text(`${metric.value}/${totalCells}`);

  // ── Draw cells ──
  const rects = svg.selectAll('rect')
    .data(cells)
    .join('rect')
      .attr('x', d => (d.index % cols) * (cellSize + gap))
      .attr('y', d => Math.floor(d.index / cols) * (cellSize + gap))
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('rx', radius)
      .attr('ry', radius)
      .attr('fill', d => d.active ? metric.color : greyColor)
      .attr('cursor', 'pointer')
      .style('transition', 'opacity 0.2s ease')
      .on('mouseover', function (event, d) {
        const cx = (d.index % cols) * (cellSize + gap) + cellSize / 2;
        const cy = Math.floor(d.index / cols) * (cellSize + gap) + cellSize / 2;
        d3.select(this)
          .transition().duration(120)
          .attr('transform', `translate(${cx},${cy}) scale(1.2) translate(${-cx},${-cy})`);

        const pct = d.active
          ? ((metric.value / totalCells) * 100).toFixed(1)
          : (((totalCells - metric.value) / totalCells) * 100).toFixed(1);
        tooltip.classed('visible', true)
          .html(d.active
            ? `<div><span class="tt-color" style="background:${metric.color}"></span>
               <span class="tt-category">${metric.label}</span></div>
               <div class="tt-value">${metric.value} of ${totalCells} (${pct}%)</div>`
            : `<div><span class="tt-color" style="background:${greyColor}"></span>
               <span class="tt-category">Other</span></div>
               <div class="tt-value">${totalCells - metric.value} of ${totalCells} (${pct}%)</div>`);
      })
      .on('mousemove', function (event) {
        tooltip
          .style('left', (event.clientX + 14) + 'px')
          .style('top', (event.clientY - 40) + 'px');
      })
      .on('mouseout', function () {
        d3.select(this)
          .transition().duration(120)
          .attr('transform', null);
        tooltip.classed('visible', false);
      });
});
