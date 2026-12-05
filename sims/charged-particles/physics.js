// Pure physics for "Charged particles in electric and magnetic fields".
// No DOM, no canvas: numbers in, numbers out, so Node can test it.
//
// Coordinate system (2-D, SI units throughout):
//   x  to the right, y  up the screen, z  OUT of the screen.
//   E lies in the x–y plane: E = (Ex, Ey) in V/m.
//   B points along z: Bz in T (Bz > 0 = out of screen, Bz < 0 = into screen).
//
// Syllabus links (Cambridge 9702, 2025–2027). NOTE: sub-section numbers
// below are my best understanding and should be checked against the syllabus.
//   Topic 18 Electric fields  – force on a charge F = qE; motion of a charged
//                               particle in a uniform electric field.
//   Topic 20 Magnetic fields  – force on a moving charge F = BQv sinθ;
//                               circular path r = mv/(BQ); crossed fields
//                               (velocity selector) v = E/B.
// Simplifications: gravity ignored, non-relativistic (v << c), no radiation,
// fields are perfectly uniform inside their region and zero outside (no fringing).

export const E_CHARGE = 1.602176634e-19; // C   (exact, SI 2019)

export const PARTICLES = {
  electron: { name: 'electron', q: -E_CHARGE, m: 9.1093837015e-31 },
  proton: { name: 'proton', q: E_CHARGE, m: 1.67262192369e-27 },
  alpha: { name: 'alpha particle', q: 2 * E_CHARGE, m: 6.6446573357e-27 },
};

/**
 * Fields at a position. If params.region = {xMin, xMax} is given, the fields
 * exist only for xMin <= x <= xMax (e.g. between the plates); otherwise everywhere.
 */
export function fieldsAt(x, y, params) {
  const { Ex = 0, Ey = 0, Bz = 0, region } = params;
  if (region && (x < region.xMin || x > region.xMax)) return { Ex: 0, Ey: 0, Bz: 0 };
  return { Ex, Ey, Bz };
}

/**
 * Lorentz force per unit mass: a = (q/m)(E + v × B).
 *   Electric part  F = qE          (topic 18: force on a charge in a uniform field)
 *   Magnetic part  F = q v × B     (topic 20: force on a moving charge, F = BQv sinθ)
 * With B = Bz ẑ:  v × B = (vy·Bz, −vx·Bz).
 * Returns {ax, ay, Fex, Fey, Fbx, Fby} (forces in N) so the UI can draw both parts.
 */
export function lorentz(state, params) {
  const { q, m } = params;
  const { Ex, Ey, Bz } = fieldsAt(state.x, state.y, params);
  const Fex = q * Ex;
  const Fey = q * Ey;
  const Fbx = q * state.vy * Bz;
  const Fby = -q * state.vx * Bz;
  return { ax: (Fex + Fbx) / m, ay: (Fey + Fby) / m, Fex, Fey, Fbx, Fby };
}

// Derivative of the state vector (x, y, vx, vy) -> (vx, vy, ax, ay).
function deriv(s, params) {
  const { ax, ay } = lorentz(s, params);
  return { x: s.vx, y: s.vy, vx: ax, vy: ay };
}

function addScaled(s, k, h) {
  return { x: s.x + h * k.x, y: s.y + h * k.y, vx: s.vx + h * k.vx, vy: s.vy + h * k.vy };
}

/**
 * One step of classical 4th-order Runge–Kutta (RK4).
 * Why RK4: the magnetic force depends on velocity, which velocity Verlet does
 * not handle cleanly; RK4's error per step scales as dt^5, so with ~1000 steps
 * per orbit the energy drift is far below anything visible (checked in tests).
 */
export function rk4Step(s, params, dt) {
  const k1 = deriv(s, params);
  const k2 = deriv(addScaled(s, k1, dt / 2), params);
  const k3 = deriv(addScaled(s, k2, dt / 2), params);
  const k4 = deriv(addScaled(s, k3, dt), params);
  return {
    x: s.x + (dt / 6) * (k1.x + 2 * k2.x + 2 * k3.x + k4.x),
    y: s.y + (dt / 6) * (k1.y + 2 * k2.y + 2 * k3.y + k4.y),
    vx: s.vx + (dt / 6) * (k1.vx + 2 * k2.vx + 2 * k3.vx + k4.vx),
    vy: s.vy + (dt / 6) * (k1.vy + 2 * k2.vy + 2 * k3.vy + k4.vy),
    t: (s.t ?? 0) + dt,
  };
}

/** Run n fixed steps. Returns the array of states (including the start). */
export function simulate(start, params, dt, n) {
  const out = [{ t: 0, ...start }];
  let s = out[0];
  for (let i = 0; i < n; i++) {
    s = rk4Step(s, params, dt);
    out.push(s);
  }
  return out;
}

export const speed = (s) => Math.hypot(s.vx, s.vy);
export const kineticEnergy = (s, m) => 0.5 * m * (s.vx * s.vx + s.vy * s.vy); // Ek = ½mv²

// ---------------- Analytic results (used by tests and for on-screen readouts) ---------

/** Deflection on leaving plates of length L: y = qE L² / (2 m v0²)  (topic 18; like projectile motion). */
export function plateDeflection(q, m, Ey, L, v0) {
  return (q * Ey * L * L) / (2 * m * v0 * v0);
}

/** Radius of circular path: Bqv = mv²/r  ⇒  r = mv / (|q|B)   (topic 20). */
export function cyclotronRadius(m, v, q, B) {
  return (m * v) / Math.abs(q * B);
}

/** Period: T = 2πr/v = 2πm / (|q|B), independent of speed   (topic 20). */
export function cyclotronPeriod(m, q, B) {
  return (2 * Math.PI * m) / Math.abs(q * B);
}

/** Velocity selector: qE = Bqv  ⇒  v = E/B, independent of q and m   (topic 20). */
export function selectorSpeed(E, B) {
  return E / B;
}

/**
 * Exact solution for uniform E (in-plane) and uniform Bz ≠ 0 (beyond the 9702
 * syllabus; used only as a test reference). The motion is a uniform drift at
 * v_d = E×B / B² = (Ey/Bz, −Ex/Bz) plus circular motion at angular frequency
 * ω = qBz/m. With E = 0 this is the plain circle; in crossed fields, a cycloid.
 */
export function exactEB(start, params, t) {
  const { q, m, Ex = 0, Ey = 0, Bz } = params;
  const w = (q * Bz) / m;
  const vdx = Ey / Bz;
  const vdy = -Ex / Bz;
  const ux = start.vx - vdx;
  const uy = start.vy - vdy;
  const c = Math.cos(w * t);
  const sn = Math.sin(w * t);
  return {
    x: start.x + vdx * t + (ux * sn - uy * c + uy) / w,
    y: start.y + vdy * t + (ux * c + uy * sn - ux) / w,
    vx: vdx + ux * c + uy * sn,
    vy: vdy - ux * sn + uy * c,
  };
}
