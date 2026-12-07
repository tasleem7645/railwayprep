import { getPalette } from './diagramTheme.js';

const svgCache = new Map();

const CH2_KEYS = new Set([
  'ch2-blueprint-mindmap',
  'org-hierarchy',
  'pioneer-timeline',
  'cell-wall-permeability',
  'prok-euk-venn',
  'plant-animal-venn',
  'nucleus-chromosome-dna',
  'endomembrane-highway',
  'mitochondria-cutaway',
  'plastid-chloroplast-tree',
  'centrosome-division-flow',
  'cell-theory-cancer-pcd',
]);

const CH3_KEYS = new Set([
  'ch3-blueprint-mindmap',
  'meristem-locations-tree',
  'simple-permanent-trio',
  'xylem-phloem-vascular',
  'epithelial-5-types',
  'connective-blood-bone-joint',
  'muscle-3-types',
  'neuron-synapse-diagram',
  'joints-skeleton-totipotency',
]);

const CH4_KEYS = new Set([
  'ch4-blueprint-mindmap',
  'reference-frame-displacement',
  'scalar-vs-vector-trio',
  'position-time-graphs-master',
  'velocity-time-area-slope',
  'kinematic-equations-sheet',
  'circular-motion-tangent',
]);

const CH6_KEYS = new Set([
  'ch6-blueprint-mindmap',
  'balanced-vs-unbalanced-fbd',
  'newton-second-impulse-graphs',
  'newton-third-two-body-system',
]);

const CH7_KEYS = new Set([
  'ch7-blueprint-mindmap',
  'work-signs-f-s-area',
  'mechanical-energy-conservation',
  'simple-machines-pulley-ramp',
  'three-lever-classes',
]);

const CH8_KEYS = new Set([
  'ch8-blueprint-mindmap',
  'atomic-models-timeline',
  'bohr-bury-shells-valency',
  'isotopes-vs-isobars-chart',
]);

async function resolveDiagramMarkup(key, opts) {
  const { lang = 'hi', theme = 'dark' } = opts;

  if (CH2_KEYS.has(key)) {
    const m = await import('./ch2CellDiagrams.js');
    return m.renderCh2CellDiagramSvg(key, { lang, theme });
  }
  if (CH3_KEYS.has(key)) {
    const m = await import('./ch3TissueDiagrams.js');
    const p = getPalette(theme);
    return m.renderCh3TissueDiagramSvg(key, { hi: lang !== 'en', p, a: p.fillAlpha, theme });
  }
  if (CH4_KEYS.has(key)) {
    const m = await import('./ch4MotionDiagrams.js');
    return m.renderCh4MotionDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('ch5-')) {
    const m = await import('./ch5MixturesDiagrams.js');
    return m.renderCh5MixDiagramSvg(key, { lang, theme });
  }
  if (CH6_KEYS.has(key)) {
    const m = await import('./ch6ForcesDiagrams.js');
    return m.renderCh6ForcesDiagramSvg(key, { lang, theme });
  }
  if (CH7_KEYS.has(key)) {
    const m = await import('./ch7WorkDiagrams.js');
    return m.renderCh7WorkDiagramSvg(key, { lang, theme });
  }
  if (CH8_KEYS.has(key)) {
    const m = await import('./ch8AtomDiagrams.js');
    return m.renderCh8AtomDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c9-ch1-')) {
    const m = await import('./c9Ch1ScienceDiagrams.js');
    return m.renderC9Ch1ScienceDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c9-ch9-')) {
    const m = await import('./c9Ch9ParticulateDiagrams.js');
    return m.renderC9Ch9ParticulateDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c9-ch10-')) {
    const m = await import('./c9Ch10SoundDiagrams.js');
    return m.renderC9Ch10SoundDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c9-ch11-')) {
    const m = await import('./c9Ch11ReproductionDiagrams.js');
    return m.renderC9Ch11ReproductionDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c9-ch12-')) {
    const m = await import('./c9Ch12DiversityDiagrams.js');
    return m.renderC9Ch12DiversityDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c9-ch13-')) {
    const m = await import('./c9Ch13EarthSystemDiagrams.js');
    return m.renderC9Ch13EarthSystemDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch1-')) {
    const m = await import('./c10Ch1RxnDiagrams.js');
    return m.renderC10Ch1RxnDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch2-')) {
    const m = await import('./c10Ch2AcidsDiagrams.js');
    return m.renderC10Ch2AcidsDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch3-')) {
    const m = await import('./c10Ch3MetalsDiagrams.js');
    return m.renderC10Ch3MetalsDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch4-')) {
    const m = await import('./c10Ch4CarbonDiagrams.js');
    return m.renderC10Ch4CarbonDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch5-')) {
    const m = await import('./c10Ch5LifeDiagrams.js');
    return m.renderC10Ch5LifeDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch6-')) {
    const m = await import('./c10Ch6ControlDiagrams.js');
    return m.renderC10Ch6ControlDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch7-')) {
    const m = await import('./c10Ch7ReproDiagrams.js');
    return m.renderC10Ch7ReproDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch8-')) {
    const m = await import('./c10Ch8HeredityDiagrams.js');
    return m.renderC10Ch8HeredityDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch9-')) {
    const m = await import('./c10Ch9LightDiagrams.js');
    return m.renderC10Ch9LightDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch10-')) {
    const m = await import('./c10Ch10EyeDiagrams.js');
    return m.renderC10Ch10EyeDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch11-')) {
    const m = await import('./c10Ch11ElecDiagrams.js');
    return m.renderC10Ch11ElecDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch12-')) {
    const m = await import('./c10Ch12MagnetDiagrams.js');
    return m.renderC10Ch12MagnetDiagramSvg(key, { lang, theme });
  }
  if (key.startsWith('c10-ch13-')) {
    const m = await import('./c10Ch13EnvDiagrams.js');
    return m.renderC10Ch13EnvDiagramSvg(key, { lang, theme });
  }
  return '';
}

export async function loadNcertDiagramSvg(key, { lang = 'hi', theme = 'dark' } = {}) {
  if (!key) return '';
  const cacheId = `${key}::${lang}::${theme}`;
  if (svgCache.has(cacheId)) return svgCache.get(cacheId);
  const svg = (await resolveDiagramMarkup(key, { lang, theme })) || '';
  if (svg) svgCache.set(cacheId, svg);
  return svg;
}
