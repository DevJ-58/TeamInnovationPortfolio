// Contour simplifié de l'Afrique (longitude, latitude), pour une carte en points.
const MAINLAND = [
  [-5.9, 35.8], [-1, 35.1], [3, 36.8], [10.2, 37.2], [11.1, 33.2], [15.2, 32.3], [20, 30.9], [25, 31.6], [32.3, 31.3],
  [34.2, 27.8], [37.2, 21], [39.3, 15.8], [43.3, 12.6], [51.2, 11.8], [51, 10.4], [48, 4.5], [42.6, -0.6], [40.5, -2.6],
  [39.3, -6], [40.4, -10.5], [40.6, -15.5], [35.5, -21], [35.5, -24], [32.6, -26.8], [32.4, -28.8], [30, -31.3], [27.5, -33.3],
  [22.5, -34], [20, -34.8], [18.4, -34], [17.9, -31], [15.3, -26.7], [14.5, -22.6], [11.8, -17.3], [13.6, -12], [13.2, -8.7],
  [12.2, -5.9], [9.1, -1], [9.4, 3.6], [8.5, 4.5], [5.9, 4.3], [4.4, 6.4], [1.6, 6.2], [-2, 4.8], [-4.1, 5.2], [-7.5, 4.4],
  [-11.5, 6.9], [-13.3, 8.9], [-15.1, 10.9], [-16.8, 13.2], [-17.5, 14.7], [-16.5, 19.6], [-17.1, 21], [-14.8, 25.5],
  [-13.2, 27.6], [-9.8, 29.9], [-9.7, 32.5], [-6.8, 34.1],
];
const MADAGASCAR = [[49.3, -12], [50.4, -15.6], [47.1, -24.9], [45.2, -25.5], [43.3, -22], [44.4, -16.2], [47.9, -13.6]];

const inside = ([x, y], poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

// Projection simple : 10 unités par degré
export const project = ([lon, lat]) => [(lon + 18) * 10, (38 - lat) * 10];
export const VIEW = '0 0 700 740';

export const DOTS = (() => {
  const out = [];
  for (let lat = 37; lat > -36; lat -= 1.7) {
    for (let lon = -17.5; lon < 52; lon += 1.7) {
      if (inside([lon, lat], MAINLAND) || inside([lon, lat], MADAGASCAR)) out.push(project([lon, lat]));
    }
  }
  return out;
})();

export const ABIDJAN = project([-4.0, 5.35]);

// Des lignes venues de tout le continent convergent vers Abidjan
export const ROUTES = [
  [-17.4, 14.7], [-8, 12.6], [3.4, 6.5], [9.7, 4], [15.3, -4.3], [36.8, -1.3], [38.7, 9], [31.2, 30],
  [-7.6, 33.6], [28, -26.2], [30.1, -1.9], [10.2, 36.8], [13.2, -8.8], [47.5, -18.9],
].map((p) => {
  const [x, y] = project(p);
  const [ax, ay] = ABIDJAN;
  const mx = (x + ax) / 2, my = (y + ay) / 2 - Math.hypot(x - ax, y - ay) * 0.28;
  return { from: [x, y], d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ax.toFixed(1)} ${ay.toFixed(1)}` };
});
