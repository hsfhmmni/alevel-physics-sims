// Predict → Observe → Explain content, one set per mode.
// Plain data: teachers can edit wording here without touching any code.
// All questions are original (not taken from Cambridge past papers).
//
// `setup` puts the simulation into the situation the question describes
// (particle, field directions). Speed, E and B come from the particle's presets.

export const CONTENT = {
  E: {
    title: 'Electric field between parallel plates',
    setup: { particle: 'electron', Edir: 1 },
    predict: {
      question:
        'An electron enters the gap between two parallel plates, moving parallel to them. ' +
        'The LOWER plate is positive. Which path does the electron follow between the plates?',
      options: [
        { text: 'A straight line: the field is at right angles to its motion, so it has no effect' },
        { text: 'A parabola curving downwards, towards the positive plate', correct: true },
        { text: 'A circular arc curving downwards' },
        { text: 'A parabola curving upwards, along the field direction' },
      ],
    },
    observe:
      'Press Play. Watch the path shape and the electric force arrow (amber). Does the force change in size or ' +
      'direction? Then switch to a proton and compare.',
    explain: {
      question:
        'Explain why the path is a parabola, and why the electron curves the opposite way to the field. ' +
        'Hint: compare with a ball thrown horizontally.',
      answer:
        'The force F = qE is constant in size and direction, so the acceleration is constant and ' +
        'perpendicular to the initial velocity. The horizontal velocity stays the same while the vertical ' +
        'velocity increases uniformly, exactly like projectile motion, giving a parabola. E points from ' +
        'the positive plate to the negative plate (upwards here); the electron’s charge is negative, so its ' +
        'force is opposite to E, towards the positive plate.',
    },
    misconception:
      'Common misconception: “a charge moves along the field lines” or “it moves in a circle”. ' +
      'In a uniform electric field the force is constant, so the path is a parabola, like a projectile.',
  },

  B: {
    title: 'Uniform magnetic field',
    setup: { particle: 'proton', Bdir: -1 },
    predict: {
      question:
        'A proton enters a uniform magnetic field (into the screen) at right angles to the field. ' +
        'While it is inside the field, what happens to its SPEED?',
      options: [
        { text: 'It increases, because there is a force on it' },
        { text: 'It decreases, because the field resists its motion' },
        { text: 'It stays the same', correct: true },
        { text: 'It increases and then decreases' },
      ],
    },
    observe:
      'Press Play. Watch the speed–time graph and the angle between the velocity arrow and the magnetic force arrow (green). ' +
      'Then double B (or halve it) and play again: what changes, and what does not?',
    explain: {
      question:
        'Use W = Fs cos θ to explain why the proton’s kinetic energy does not change. ' +
        'Then explain why doubling B halves the radius of the path.',
      answer:
        'The magnetic force F = Bqv is always perpendicular to the velocity, so θ = 90° and cos θ = 0: ' +
        'the force does no work, so kinetic energy and speed stay constant. The force only changes the ' +
        'direction of motion, providing the centripetal force: Bqv = mv²/r, so r = mv/(Bq). ' +
        'With m, v and q fixed, doubling B halves r.',
    },
    misconception:
      'Common misconception: “a magnetic force speeds the particle up (or slows it down)”. ' +
      'The magnetic force on a moving charge is always perpendicular to its velocity, so it changes ' +
      'direction only, never speed.',
  },

  EB: {
    title: 'Crossed fields: velocity selector',
    setup: { particle: 'proton', Edir: 1, Bdir: 1, balance: true },
    predict: {
      question:
        'This velocity selector lets protons travelling at v = E/B pass straight through. ' +
        'If ELECTRONS are sent in at the same speed, what will they do?',
      options: [
        { text: 'Be deflected upwards, because their charge is negative' },
        { text: 'Be deflected downwards, because their mass is much smaller' },
        { text: 'Pass straight through, undeflected', correct: true },
        { text: 'Move in a small circle' },
      ],
    },
    observe:
      'Press Play with protons, then switch the particle to an electron and an alpha particle ' +
      '(keep v, E and B the same). Watch the two force arrows. Finally, change the speed a little.',
    explain: {
      question:
        'Show that the condition for no deflection does not depend on the charge or the mass of the particle. ' +
        'What happens to a particle that is slightly too fast?',
      answer:
        'For no deflection the electric and magnetic forces must be equal and opposite: qE = Bqv, so v = E/B. ' +
        'q cancels and m never appears, so any particle at this speed passes straight through. Reversing the ' +
        'sign of q reverses BOTH forces, so they still cancel. If v > E/B the magnetic force Bqv is larger than ' +
        'qE, so the particle is deflected in the direction of the magnetic force.',
    },
    misconception:
      'Common misconception: “a velocity selector only works for one type of particle”. ' +
      'It selects by speed only: v = E/B for every charged particle.',
  },
};
