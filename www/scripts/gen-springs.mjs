// Prints Material 3 Expressive springs as CSS linear() easings for index.css.
// Each spring runs from 0 to 1 with mass 1; the duration is how long it takes
// to settle within 0.2% of the end.
//
//   node scripts/gen-springs.mjs

function spring(stiffness, dampingRatio) {
  const w0 = Math.sqrt(stiffness);
  const z = dampingRatio;
  const position = t => {
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
    }
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  };
  let end = 0;
  for (let t = 0; t < 5; t += 0.001) {
    if (Math.abs(position(t) - 1) > 0.002) end = t;
  }
  const samples = 32;
  const points = [];
  for (let i = 0; i <= samples; i++) {
    points.push(+position((end * i) / samples).toFixed(3));
  }
  points[samples] = 1;
  return { duration: Math.round(end * 1000), easing: `linear(${points.join(", ")})` };
}

const SPRINGS = [
  ["fast-spatial", 800, 0.6],
  ["default-spatial", 380, 0.8],
  ["slow-spatial", 200, 0.8],
  ["fast-effects", 3800, 1],
  ["default-effects", 1600, 1],
  ["slow-effects", 800, 1],
];

for (const [name, stiffness, ratio] of SPRINGS) {
  const { duration, easing } = spring(stiffness, ratio);
  console.log(`/* ${name}: stiffness ${stiffness}, damping ratio ${ratio}, ${duration}ms */`);
  console.log(`--m3-spring-${name}: ${easing};`);
}
