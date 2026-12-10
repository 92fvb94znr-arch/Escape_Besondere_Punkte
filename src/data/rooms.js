// Räume und interaktive Objekte (Phase 2). Koordinaten: Bühne 1920 × 1080,
// alle interaktiven Flächen im mittleren 4:3-Bereich (x 240 … 1680).
export const ROOMS = {
  wachstube: {
    title: 'Wachstube',
    art: 'wachstube',                // Platzhalter, später H1.webp
    image: 'H1',
    overlays: [
      { id: 'O1', when: s => s.solved.R2, art: s => ['o1', !s.flags.keyTaken] },
      { id: 'O2', when: s => s.flags.doorW8, art: () => ['o2'] },
      { id: 'W1', when: s => !s.flags.strips, art: () => ['strips'] },
      { id: 'W2', when: s => s.flags.strips, art: s => ['lighttable', !s.solved.R1] },
      { id: 'W3', when: s => s.solved.R1, art: s => ['drawer', !s.inventory.includes('W4') && !s.flags.logbook] },
    ],
    objects: [
      { id: 'W1', points: [[430, 862], [720, 862], [720, 925], [430, 925]], when: s => !s.flags.strips },
      { id: 'W2', points: [[600, 590], [800, 590], [800, 650], [600, 650]] },
      { id: 'W3', points: [[415, 700], [660, 700], [660, 790], [415, 790]] },
      { id: 'W6', points: [[920, 470], [1120, 470], [1120, 645], [920, 645]] },
      { id: 'W5', points: [[1205, 225], [1425, 225], [1425, 875], [1205, 875]], when: s => !s.solved.R2 },
      { id: 'W7', points: [[1280, 490], [1350, 490], [1350, 630], [1280, 630]], when: s => s.solved.R2 && !s.flags.keyTaken },
      { id: 'W5', points: [[1125, 225], [1425, 225], [1425, 900], [1125, 900]], when: s => s.solved.R2 && s.flags.keyTaken, label: 'W5' },
      { id: 'W8', points: [[1450, 240], [1670, 240], [1670, 875], [1450, 875]] },
    ],
  },
  instrumentenkammer: {
    title: 'Instrumentenkammer',
    art: 'kammer',
    image: 'H2',
    overlays: [],
    objects: [],
  },
};
