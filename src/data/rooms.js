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
    objects: [
      { id: 'I1', points: [[1180, 470], [1670, 500], [1670, 660], [1180, 630]] },
      { id: 'I2', points: [[1320, 690], [1530, 705], [1510, 830], [1320, 815]] },
      { id: 'I8', points: [[290, 320], [610, 320], [610, 530], [290, 530]] },
      { id: 'I5', points: [[330, 530], [495, 530], [495, 660], [330, 660]] },
      { id: 'I4', points: [[495, 610], [630, 610], [630, 670], [495, 670]] },
      { id: 'I6', points: [[635, 510], [775, 510], [775, 660], [635, 660]] },
      { id: 'I7', points: [[880, 380], [1040, 380], [1040, 705], [880, 705]] },
    ],
  },
  funkraum: {
    title: 'Funkraum',
    art: 'funkraum',
    image: 'H3',
    overlays: [],
    objects: [
      { id: 'F6', points: [[295, 235], [625, 235], [625, 765], [295, 765]] },
      { id: 'F4', points: [[315, 770], [605, 770], [605, 860], [315, 860]] },
      { id: 'F5', points: [[755, 315], [1180, 315], [1180, 655], [755, 655]] },
      { id: 'F1', points: [[1225, 215], [1505, 215], [1505, 305], [1225, 305]] },
      { id: 'F2', points: [[1230, 325], [1500, 325], [1500, 595], [1230, 595]] },
      { id: 'F3', points: [[1280, 620], [1450, 620], [1450, 740], [1280, 740]] },
      { id: 'F7', points: [[1535, 290], [1680, 290], [1680, 765], [1535, 765]] },
    ],
  },
  plattform: {
    title: 'Messplattform',
    art: 'plattform',
    image: 'H4',
    snow: true,
    overlays: [],
    objects: [
      { id: 'M1', points: [[1490, 320], [1690, 320], [1690, 780], [1490, 780]] },
      { id: 'M2', points: [[300, 350], [640, 350], [640, 790], [300, 790]] },
      { id: 'M3', points: [[645, 540], [730, 540], [730, 660], [645, 660]] },
      { id: 'M5', points: [[1240, 230], [1420, 230], [1420, 670], [1000, 790], [1000, 740], [1240, 650]] },
    ],
  },
};
