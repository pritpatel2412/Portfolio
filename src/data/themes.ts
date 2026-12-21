import type { InkColor } from './portfolio';
import WORLD_PROPS_RAW from './worldProps.json';

export const WORLD_PROPS = WORLD_PROPS_RAW;

export type WorldTheme =
  | 'notebook'
  | 'blueprint'
  | 'chalkboard'
  | 'dossier'
  | 'thread'
  | 'neon'
  | 'plane'
  | 'lantern';

export interface ThemePoints {
  width: number;
  height: number;
  nibTip: { x: number; y: number };
}

export interface WorldConfig {
  id: WorldTheme;
  label: string;
  shortLabel: string;
  toolSrc: string;
  toolAlt: string;
  toolWidth: { desktop: number; tablet: number; phone: number };
  palette: InkColor[];
  dipLabel: string;
  stampWord: string;
  swatchBg: string;
  swatchDot: string;
  heroHintMouse: string;
  heroHintTouch: string;
  processHeading: string;
  contactHeading: string;
  footerLeft: string;
  footerRight: string;
  sealSrc: string;
  defaultPoints: ThemePoints;
}

export const WORLD_ORDER: WorldTheme[] = [
  'notebook',
  'thread',
  'neon',
  'plane',
  'lantern',
  'blueprint',
  'chalkboard',
  'dossier',
];

export const WORLDS: Record<WorldTheme, WorldConfig> = {
  notebook: {
    id: 'notebook',
    label: 'Fountain Pen Notebook',
    shortLabel: 'notebook',
    toolSrc: '/assets/props/pen.png',
    toolAlt: 'Fountain pen',
    toolWidth: { desktop: 175, tablet: 138, phone: 108 },
    palette: [
      { name: 'blue-black', hex: '#1b2560' },
      { name: 'cobalt', hex: '#2343c4' },
      { name: 'tomato', hex: '#ff5a36' },
      { name: 'emerald', hex: '#1f6f54' },
    ],
    dipLabel: 'dip me',
    stampWord: 'SIGNED',
    swatchBg: '#f6f2e9',
    swatchDot: '#1b2560',
    heroHintMouse: 'psst… draw anywhere up here, then scroll. the pen keeps going ✎',
    heroHintTouch: 'scroll down. the pen keeps writing ✎',
    processHeading: 'Talk, sketch, build, launch.',
    contactHeading: "Let's make something people want to touch.",
    footerLeft: 'written by hand, built with React & TypeScript',
    footerRight: 'scroll back up, the pen rewinds ↑',
    sealSrc: '/assets/props/seal.png',
    defaultPoints: { width: 384, height: 388, nibTip: { x: 4.8, y: 381.6 } },
  },
  thread: {
    id: 'thread',
    label: 'The Thread · Linen',
    shortLabel: 'thread',
    toolSrc: '/assets/props/needle.png',
    toolAlt: 'Steel embroidery needle',
    toolWidth: { desktop: 168, tablet: 134, phone: 104 },
    palette: [
      { name: 'madder red', hex: '#b8322f' },
      { name: 'indigo', hex: '#2b3a6b' },
      { name: 'mustard', hex: '#d8a21a' },
      { name: 'sage', hex: '#5f8a5b' },
    ],
    dipLabel: 'pick a thread',
    stampWord: 'SEWN',
    swatchBg: '#ece3d0',
    swatchDot: '#b8322f',
    heroHintMouse: 'psst… drag anywhere up here to stitch, then scroll. the needle keeps going ✎',
    heroHintTouch: 'scroll down. the needle keeps stitching ✎',
    processHeading: 'Measure, pattern, stitch, finish.',
    contactHeading: "Let's make something you can feel.",
    footerLeft: 'stitched by hand on woven linen',
    footerRight: 'scroll back up, the needle unpicks it ↑',
    sealSrc: '/assets/props/threadbutton.png',
    defaultPoints: {
      width: WORLD_PROPS_RAW.thread.needle.width,
      height: WORLD_PROPS_RAW.thread.needle.height,
      nibTip: WORLD_PROPS_RAW.thread.needle.nibTip,
    },
  },
  neon: {
    id: 'neon',
    label: 'The Neon Tube · Night',
    shortLabel: 'neon',
    toolSrc: '/assets/props/torch.png',
    toolAlt: 'Brass glassblower torch',
    toolWidth: { desktop: 184, tablet: 146, phone: 112 },
    palette: [
      { name: 'hot pink', hex: '#ff2d95' },
      { name: 'cyan', hex: '#28e0ff' },
      { name: 'amber', hex: '#ffae1a' },
      { name: 'acid green', hex: '#7dff4f' },
    ],
    dipLabel: 'turn the gas',
    stampWord: 'LIT',
    swatchBg: '#1a1316',
    swatchDot: '#ff2d95',
    heroHintMouse: 'psst… draw anywhere up here, then scroll. the torch keeps going',
    heroHintTouch: 'scroll down. the torch keeps lighting',
    processHeading: 'Plan, bend, light, launch.',
    contactHeading: "Let's make something that glows.",
    footerLeft: 'bent by hand, lit in real glass',
    footerRight: 'scroll back up, the tubes go dark ↑',
    sealSrc: '/assets/props/neonbutton.png',
    defaultPoints: {
      width: WORLD_PROPS_RAW.neon.torch.width,
      height: WORLD_PROPS_RAW.neon.torch.height,
      nibTip: WORLD_PROPS_RAW.neon.torch.nibTip,
    },
  },
  plane: {
    id: 'plane',
    label: 'The Paper Plane · Sky',
    shortLabel: 'plane',
    toolSrc: '/assets/props/plane.png',
    toolAlt: 'Folded dart paper airplane',
    toolWidth: { desktop: 108, tablet: 88, phone: 72 },
    palette: [
      { name: 'tomato', hex: '#e8553d' },
      { name: 'teal', hex: '#1e7f84' },
      { name: 'mustard', hex: '#f2b134' },
      { name: 'cream', hex: '#1f2a44' },
    ],
    dipLabel: 'pick a sheet',
    stampWord: 'AIRMAIL',
    swatchBg: '#3a7ca5',
    swatchDot: '#e8553d',
    heroHintMouse: 'psst… drag anywhere up here to skywrite, then scroll. the plane keeps flying ✎',
    heroHintTouch: 'scroll down. the plane keeps flying ✎',
    processHeading: 'Map, fold, fly, land.',
    contactHeading: "Let's make something that flies.",
    footerLeft: 'folded by hand in layered cut paper',
    footerRight: 'scroll back up, the plane flies home ↑',
    sealSrc: '/assets/props/stamp.png',
    defaultPoints: {
      width: WORLD_PROPS_RAW.plane.plane.width,
      height: WORLD_PROPS_RAW.plane.plane.height,
      nibTip: WORLD_PROPS_RAW.plane.plane.tail,
    },
  },
  lantern: {
    id: 'lantern',
    label: 'The Lantern · Midnight',
    shortLabel: 'lantern',
    toolSrc: '/assets/props/lantern.png',
    toolAlt: 'Antique brass storm lantern',
    toolWidth: { desktop: 78, tablet: 66, phone: 54 },
    palette: [
      { name: 'amber', hex: '#ffc46b' },
      { name: 'moonlight', hex: '#9fd0ff' },
      { name: 'emerald', hex: '#5de0a2' },
      { name: 'rose', hex: '#ff8fb1' },
    ],
    dipLabel: 'change the light',
    stampWord: 'LIT',
    swatchBg: '#0b1424',
    swatchDot: '#ffc46b',
    heroHintMouse: 'psst… move through the fireflies, drag to leave a trail, then scroll. the lantern keeps going ✎',
    heroHintTouch: 'scroll down. the lantern keeps lighting ✎',
    processHeading: 'Listen, spark, build, glow.',
    contactHeading: "Let's make something that glows.",
    footerLeft: 'lit by hand under midnight pines',
    footerRight: 'scroll back up, the lantern goes home ↑',
    sealSrc: '/assets/props/key.png',
    defaultPoints: {
      width: WORLD_PROPS_RAW.lantern.lantern.width,
      height: WORLD_PROPS_RAW.lantern.lantern.height,
      nibTip: WORLD_PROPS_RAW.lantern.lantern.ring,
    },
  },
  blueprint: {
    id: 'blueprint',
    label: 'CAD Blueprint · Drafting',
    shortLabel: 'blueprint',
    toolSrc: '/assets/props/stylus.png',
    toolAlt: 'Silver drafting stylus',
    toolWidth: { desktop: 178, tablet: 140, phone: 110 },
    palette: [
      { name: 'chalk-white', hex: '#f4f8ff' },
      { name: 'draft-gold', hex: '#f4c95d' },
      { name: 'cad-cyan', hex: '#5ce1e6' },
      { name: 'callout-red', hex: '#ff6b57' },
    ],
    dipLabel: 'lead',
    stampWord: 'REV. B',
    swatchBg: '#0b2545',
    swatchDot: '#5ce1e6',
    heroHintMouse: 'psst… draw anywhere up here, then scroll. the stylus keeps drafting',
    heroHintTouch: 'scroll down. the stylus keeps drafting',
    processHeading: 'Talk, sketch, build, launch.',
    contactHeading: "Let's make something people want to touch.",
    footerLeft: 'drafted to scale, built with React & TypeScript',
    footerRight: 'scroll back up, the sheet rewinds ↑',
    sealSrc: '/assets/props/seal.png',
    defaultPoints: { width: 387, height: 397, nibTip: { x: 4.4, y: 386.2 } },
  },
  chalkboard: {
    id: 'chalkboard',
    label: 'Slate Chalkboard',
    shortLabel: 'chalk',
    toolSrc: '/assets/props/chalk.png',
    toolAlt: 'White blackboard chalk',
    toolWidth: { desktop: 146, tablet: 116, phone: 92 },
    palette: [
      { name: 'chalk-white', hex: '#f3f1e7' },
      { name: 'butter', hex: '#f7df85' },
      { name: 'coral', hex: '#f59b84' },
      { name: 'mint', hex: '#9de0b6' },
    ],
    dipLabel: 'chalk',
    stampWord: 'A+',
    swatchBg: '#16261f',
    swatchDot: '#f7df85',
    heroHintMouse: 'psst… chalk anywhere up here, then scroll. the lesson keeps going ✎',
    heroHintTouch: 'scroll down. the chalk keeps writing ✎',
    processHeading: 'Talk, sketch, build, launch.',
    contactHeading: "Let's make something people want to touch.",
    footerLeft: 'chalked on slate, built with React & TypeScript',
    footerRight: 'scroll back up, the board clears ↑',
    sealSrc: '/assets/props/seal.png',
    defaultPoints: { width: 337, height: 337, nibTip: { x: 15.6, y: 329.8 } },
  },
  dossier: {
    id: 'dossier',
    label: 'Typewriter Case File',
    shortLabel: 'dossier',
    toolSrc: '/assets/props/redpencil.png',
    toolAlt: 'Red editor pencil',
    toolWidth: { desktop: 176, tablet: 138, phone: 108 },
    palette: [
      { name: 'crimson', hex: '#b82820' },
      { name: 'carbon', hex: '#1d1c1a' },
      { name: 'archival', hex: '#28406b' },
      { name: 'stamp-green', hex: '#24583b' },
    ],
    dipLabel: 'stamp',
    stampWord: 'VERIFIED',
    swatchBg: '#ece1c6',
    swatchDot: '#b82820',
    heroHintMouse: 'psst… mark anywhere up here, then scroll. the red pencil keeps editing',
    heroHintTouch: 'scroll down. the case file keeps unfolding',
    processHeading: 'Talk, sketch, build, launch.',
    contactHeading: "Let's make something people want to touch.",
    footerLeft: 'red-lined by hand, built with React & TypeScript',
    footerRight: 'scroll back up, the file closes ↑',
    sealSrc: '/assets/props/seal.png',
    defaultPoints: { width: 376, height: 377, nibTip: { x: 5.9, y: 370.8 } },
  },
};
