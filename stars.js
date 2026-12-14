function createStarTile(width, height, count, minRadius, maxRadius, color) {
  const tile = document.createElement("canvas");
  tile.width = width;
  tile.height = height;

  const context = tile.getContext("2d");
  context.fillStyle = color;

  for (let index = 0; index < count; index += 1) {
    const radius = minRadius + Math.random() * (maxRadius - minRadius);
    const x = radius + Math.random() * (width - 2 * radius);
    const y = radius + Math.random() * (height - 2 * radius);
    context.globalAlpha = 0.35 + Math.random() * 0.65;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  return `url("${tile.toDataURL()}")`;
}

const sky = document.documentElement;
const panels = Array.from(document.querySelectorAll(".overlay"));
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

sky.style.setProperty("--stars-near", createStarTile(521, 617, 24, 0.8, 1.4, "#9faec7"));
sky.style.setProperty("--stars-far", createStarTile(397, 463, 33, 0.45, 0.85, "#7786a2"));

let frame = null;

function updateStarPositions() {
  frame = null;
  const travel = reducedMotion.matches ? 0 : window.scrollY;
  const near = -travel * 0.32;
  const far = -travel * 0.14;
  const panelTops = panels.map((panel) => panel.getBoundingClientRect().top);

  sky.style.setProperty("--stars-near-y", `${near}px`);
  sky.style.setProperty("--stars-far-y", `${far}px`);

  // Sticky panels paint over one another. Keep their star tiles aligned with the viewport.
  panels.forEach((panel, index) => {
    panel.style.setProperty("--stars-near-y", `${near - panelTops[index]}px`);
    panel.style.setProperty("--stars-far-y", `${far - panelTops[index]}px`);
  });
}

function scheduleStarUpdate() {
  if (frame === null) {
    frame = window.requestAnimationFrame(updateStarPositions);
  }
}

updateStarPositions();
window.addEventListener("scroll", scheduleStarUpdate, { passive: true });
window.addEventListener("resize", scheduleStarUpdate);
reducedMotion.addEventListener("change", scheduleStarUpdate);
new ResizeObserver(scheduleStarUpdate).observe(document.body);
