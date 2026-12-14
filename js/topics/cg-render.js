// Computación Gráfica · renderizado neuronal y síntesis de vistas nuevas.
// Autor principal, año, título y medio aproximados de papers reales; citas aproximadas. Los textos de las secciones,
// las respuestas de la IA, las conexiones y los conteos son SIMULADOS. La tesis (GS-Web) es un ejemplo ficticio.
const OFF = (t) => ['x', t];
const FPS = { metric: 'PSNR y FPS', metricEn: 'PSNR and FPS' };
const DYN = { taskEn: 'dynamic scene rendering', taskEs: 'el renderizado de escenas dinámicas' };
const REV = { dataset: '—', verbEn: 'reviews', verbEs: 'revisa' };

export default {
  id: 'cg-render',
  area: 'Computación Gráfica',
  name: 'Renderizado neuronal de escenas',
  question: '¿Qué representaciones de renderizado neuronal sintetizan vistas nuevas de una escena en tiempo real?',
  defaults: { taskEn: 'novel view synthesis', taskEs: 'la síntesis de vistas nuevas', metric: 'PSNR' },
  text: {
    introEn: 'Novel view synthesis aims to render a captured scene from viewpoints that were never photographed.',
    introEs: 'La síntesis de vistas nuevas busca renderizar una escena capturada desde puntos de vista que nunca se fotografiaron.',
    bgEn: 'Recent methods optimise a radiance field from posed photos and trade image quality against rendering speed.',
    bgEs: 'Los métodos recientes optimizan un campo de radiancia a partir de fotos con pose conocida y equilibran la calidad de imagen con la velocidad de renderizado.',
    ioEn: 'Inputs are photos with camera poses; outputs are images rendered from new viewpoints.',
    ioEs: 'La entrada son fotos con la pose de la cámara; la salida, imágenes renderizadas desde nuevos puntos de vista.',
    tableEn: 'A table compares PSNR, SSIM, LPIPS and frames per second with previous methods.',
    tableEs: 'Una tabla compara PSNR, SSIM, LPIPS y cuadros por segundo con métodos anteriores.'
  },
  q: {
    resp: 'Responde Sí si propone, evalúa o compara una representación para sintetizar vistas nuevas de escenas estáticas y reporta calidad de imagen y velocidad de renderizado.\nResponde Dudoso si se centra en otro objetivo (geometría de superficies, escenas dinámicas) o no reporta la velocidad.\nResponde No si trata otra tarea (generación 3D desde texto, avatares, reconstrucción sin renderizado) o no sintetiza vistas.',
    cat: { name: 'Representación', what: 'la representación principal de la escena', opts: [
      ['NeRF (MLP implícito)', 'un MLP que codifica densidad y color, con renderizado volumétrico.'],
      ['Rejilla / hash', 'vóxeles, tensores, octrees o codificación hash multirresolución.'],
      ['Gaussian Splatting', 'primitivas gaussianas 2D o 3D rasterizadas.'],
      ['Híbrida / mallas', 'mallas, polígonos texturizados o combinaciones con rasterización.'],
      ['Otra', 'revisiones, conjuntos de datos, pasos previos (poses) u otras.']
    ] },
    datasets: 'Mip-NeRF 360, Tanks and Temples, Deep Blending, Blender sintético, LLFF', metrics: 'PSNR, SSIM, LPIPS y FPS', datosNote: 'Si hay varias escenas, reporta el promedio.',
    calArea: 'computación gráfica o visión por computadora', venues: 'SIGGRAPH, ACM TOG, CVPR, ICCV, ECCV, Eurographics, IEEE TVCG',
    metric: { name: '¿Reporta PSNR?', what: 'la métrica PSNR (y, si existe, SSIM o LPIPS) sobre vistas de prueba', label: 'PSNR' },
    limEx: 'pocas escenas, sin medir la velocidad en el mismo equipo, memoria muy alta'
  },
  out: { 'texto a 3D': 'text-to-3D', avatares: 'human avatar' },
  outOn: ['texto a 3D', 'avatares'],
  outRe: { 'texto a 3D': /\b(sin|excepto|salvo)\s+(la\s+)?generaci[oó]n (3D )?(desde|a partir de) texto|texto a 3D/i },
  rules: [
    { re: /renderizado neuronal|neural rendering/i, c: 0, t: 'neural rendering' },
    { re: /vistas? nuevas?|novel view|s[ií]ntesis de vistas/i, c: 0, t: 'novel view synthesis' },
    { re: /campos? de radiancia|radiance fields?|\bnerf\b/i, c: 0, t: 'radiance field' },
    { re: /gaussian(as)?|splatting/i, c: 1, t: '3D Gaussian Splatting' },
    { re: /tiempo real|real[- ]time/i, c: 1, t: 'real-time rendering' },
    { re: /rejillas?|v[oó]xel\w*|hash/i, c: 1, t: 'voxel grid' }
  ],
  evalTerms: ['PSNR', 'Mip-NeRF 360', 'FPS'],
  keyTerms: [
    [/\b(novel view synthesis|view synthesis|neural rendering|radiance fields?|NeRF|s[ií]ntesis de vistas( nuevas)?|vistas nuevas|campos? de radiancia|renderizado neuronal)\b/gi, 'c1'],
    [/\b(Gaussian Splatting|3D Gaussians|Gaussians?|hash encoding|voxel grids?|octrees?|tensors?|MLP|real-time|rasteri[sz]\w*|gaussianas?|rejillas?|v[oó]xeles|tiempo real)\b/gi, 'c2'],
    [/\b(text-to-3D|avatars?|avatares|desde texto)\b/gi, 'ex']
  ],
  papers: [
    ['nerf', 'Mildenhall', 2020, 'NeRF: Representing Scenes as Neural Radiance Fields for View Synthesis', 'ECCV', 'conf', 12000, 'arXiv', 'NeRF (MLP implícito)',
      { authors: 'Ben Mildenhall, Pratul P. Srinivasan, Matthew Tancik, Jonathan T. Barron, Ravi Ramamoorthi, Ren Ng', archEn: 'an MLP that maps 3D position and view direction to density and colour, rendered by volume rendering', archEs: 'un MLP que asigna densidad y color a cada posición y dirección 3D, con renderizado volumétrico', dataset: 'Blender sintético y LLFF', datasetEn: 'synthetic Blender and LLFF', resp: ['q', 'Fundacional: alta calidad, pero lejos del tiempo real.'], lim: ['Entrenamiento y renderizado lentos (inferencia).', 'Slow training and rendering.'] }],
    ['gs3d', 'Kerbl', 2023, '3D Gaussian Splatting for Real-Time Radiance Field Rendering', 'ACM TOG (SIGGRAPH)', 'journal', 6000, 'arXiv', 'Gaussian Splatting',
      Object.assign({ authors: 'Bernhard Kerbl, Georgios Kopanas, Thomas Leimkühler, George Drettakis', archEn: 'anisotropic 3D Gaussians optimised from SfM points and rasterised tile by tile', archEs: 'gaussianas 3D anisotrópicas optimizadas desde puntos SfM y rasterizadas por mosaicos', dataset: 'Mip-NeRF 360' }, FPS)],
    ['ingp', 'Müller', 2022, 'Instant Neural Graphics Primitives with a Multiresolution Hash Encoding', 'ACM TOG (SIGGRAPH)', 'journal', 4500, 'arXiv', 'Rejilla / hash',
      Object.assign({ authors: 'Thomas Müller, Alex Evans, Christoph Schied, Alexander Keller', archEn: 'a multiresolution hash encoding with a tiny MLP (Instant-NGP)', archEs: 'una codificación hash multirresolución con un MLP pequeño (Instant-NGP)', dataset: 'Blender sintético', datasetEn: 'synthetic Blender' }, FPS)],
    ['mipnerf', 'Barron', 2021, 'Mip-NeRF: A Multiscale Representation for Anti-Aliasing Neural Radiance Fields', 'ICCV', 'conf', 2000, 'arXiv', 'NeRF (MLP implícito)',
      { archEn: 'a NeRF that renders conical frustums with integrated positional encoding', archEs: 'un NeRF que renderiza troncos de cono con codificación posicional integrada', dataset: 'Blender multiescala', datasetEn: 'multiscale Blender', resp: ['ok', 'Mejora la calidad sin aliasing; referencia de calidad, no de velocidad.'] }],
    ['mip360', 'Barron', 2022, 'Mip-NeRF 360: Unbounded Anti-Aliased Neural Radiance Fields', 'CVPR', 'conf', 2000, 'arXiv', 'NeRF (MLP implícito)',
      { archEn: 'a NeRF for unbounded scenes with scene contraction and online distillation', archEs: 'un NeRF para escenas sin límites con contracción de la escena y destilación en línea', dataset: 'Mip-NeRF 360', resp: ['ok', 'Referencia de calidad en escenas sin límites; no es de tiempo real.'] }],
    ['zipnerf', 'Barron', 2023, 'Zip-NeRF: Anti-Aliased Grid-Based Neural Radiance Fields', 'ICCV', 'conf', 550, 'arXiv', 'Rejilla / hash',
      { archEn: 'an anti-aliased NeRF built on a multiresolution hash grid', archEs: 'un NeRF sin aliasing construido sobre una rejilla hash multirresolución', dataset: 'Mip-NeRF 360' }],
    ['plenox', 'Fridovich-Keil', 2022, 'Plenoxels: Radiance Fields without Neural Networks', 'CVPR', 'conf', 1600, 'arXiv', 'Rejilla / hash',
      { archEn: 'a sparse voxel grid with spherical harmonics, optimised without neural networks', archEs: 'una rejilla dispersa de vóxeles con armónicos esféricos, optimizada sin redes neuronales', dataset: 'Blender sintético y LLFF', datasetEn: 'synthetic Blender and LLFF' }],
    ['tensorf', 'Chen', 2022, 'TensoRF: Tensorial Radiance Fields', 'ECCV', 'conf', 1400, 'arXiv', 'Rejilla / hash',
      { archEn: 'a radiance field factorised into compact low-rank tensors', archEs: 'un campo de radiancia factorizado en tensores compactos de bajo rango', dataset: 'Blender sintético', datasetEn: 'synthetic Blender' }],
    ['dvgo', 'Sun', 2022, 'Direct Voxel Grid Optimization: Super-fast Convergence for Radiance Fields Reconstruction', 'CVPR', 'conf', 1000, 'arXiv', 'Rejilla / hash',
      { archEn: 'a directly optimised density and feature voxel grid (DVGO)', archEs: 'una rejilla de vóxeles de densidad y rasgos optimizada directamente (DVGO)', dataset: 'Blender sintético', datasetEn: 'synthetic Blender' }],
    ['plenoct', 'Yu', 2021, 'PlenOctrees for Real-time Rendering of Neural Radiance Fields', 'ICCV', 'conf', 1100, 'arXiv', 'Rejilla / hash',
      Object.assign({ archEn: 'a NeRF baked into an octree of spherical harmonics for real-time rendering', archEs: 'un NeRF horneado en un octree de armónicos esféricos para renderizar en tiempo real', dataset: 'Blender sintético', datasetEn: 'synthetic Blender' }, FPS)],
    ['merf', 'Reiser', 2023, 'MERF: Memory-Efficient Radiance Fields for Real-time View Synthesis in Unbounded Scenes', 'ACM TOG (SIGGRAPH)', 'journal', 280, 'arXiv', 'Rejilla / hash',
      Object.assign({ archEn: 'a sparse feature grid plus high-resolution triplanes that render in the browser', archEs: 'una rejilla dispersa de rasgos más triplanos de alta resolución que se renderiza en el navegador', dataset: 'Mip-NeRF 360' }, FPS)],
    ['mobilenerf', 'Chen', 2023, 'MobileNeRF: Exploiting the Polygon Rasterization Pipeline for Efficient Neural Field Rendering on Mobile Architectures', 'CVPR', 'conf', 380, 'arXiv', 'Híbrida / mallas',
      Object.assign({ archEn: 'textured polygons with a small view-dependent MLP, rendered by standard rasterisation', archEs: 'polígonos texturizados con un MLP pequeño dependiente de la vista, renderizados con rasterización estándar', dataset: 'Blender sintético y Mip-NeRF 360', datasetEn: 'synthetic Blender and Mip-NeRF 360', resp: ['ok', 'Renderiza en teléfonos con el flujo de rasterización estándar.'] }, FPS)],
    ['mipsplat', 'Yu', 2024, 'Mip-Splatting: Alias-free 3D Gaussian Splatting', 'CVPR', 'conf', 450, 'arXiv', 'Gaussian Splatting',
      Object.assign({ archEn: '3D Gaussian Splatting with a 3D smoothing filter and a 2D Mip filter', archEs: 'Gaussian Splatting 3D con un filtro de suavizado 3D y un filtro Mip 2D', dataset: 'Mip-NeRF 360' }, FPS)],
    ['gs2d', 'Huang', 2024, '2D Gaussian Splatting for Geometrically Accurate Radiance Fields', 'SIGGRAPH', 'conf', 450, 'arXiv', 'Gaussian Splatting',
      { archEn: 'oriented 2D Gaussian disks for accurate surfaces', archEs: 'discos gaussianos 2D orientados para superficies precisas', dataset: 'DTU y Mip-NeRF 360', datasetEn: 'DTU and Mip-NeRF 360', metric: 'distancia Chamfer y PSNR', metricEn: 'Chamfer distance and PSNR', resp: ['q', 'Prioriza la geometría de la superficie sobre la velocidad.'] }],
    ['scaffold', 'Lu', 2024, 'Scaffold-GS: Structured 3D Gaussians for View-Adaptive Rendering', 'CVPR', 'conf', 330, 'arXiv', 'Gaussian Splatting',
      Object.assign({ archEn: 'anchor points that spawn neural Gaussians on the fly', archEs: 'puntos ancla que generan gaussianas neuronales al vuelo', dataset: 'Mip-NeRF 360 y Tanks and Temples', datasetEn: 'Mip-NeRF 360 and Tanks and Temples' }, FPS)],
    ['gs4d', 'Wu', 2024, '4D Gaussian Splatting for Real-Time Dynamic Scene Rendering', 'CVPR', 'conf', 550, 'arXiv', 'Gaussian Splatting',
      Object.assign({ archEn: '3D Gaussians deformed over time by a HexPlane network', archEs: 'gaussianas 3D deformadas en el tiempo por una red HexPlane', dataset: 'D-NeRF y HyperNeRF', datasetEn: 'D-NeRF and HyperNeRF', resp: ['q', 'Trata escenas dinámicas; útil si el capítulo incluye video.'] }, FPS, DYN)],
    ['adv', 'Tewari', 2022, 'Advances in Neural Rendering', 'Computer Graphics Forum', 'journal', 650, 'arXiv', 'Otra',
      Object.assign({ archEn: 'a state-of-the-art report on neural rendering', archEs: 'un informe del estado del arte en renderizado neuronal', resp: ['ok', 'Informe del estado del arte; ordena las representaciones anteriores a Gaussian Splatting.'] }, REV)],
    ['gssurvey', 'Chen', 2024, 'A Survey on 3D Gaussian Splatting', 'arXiv', 'preprint', 220, 'arXiv', 'Gaussian Splatting',
      Object.assign({ authors: 'Guikun Chen, Wenguan Wang', archEn: 'a survey of 3D Gaussian Splatting methods and applications', archEs: 'una revisión de métodos y aplicaciones de Gaussian Splatting 3D' }, REV)],
    ['fei', 'Fei', 2024, '3D Gaussian Splatting as New Era: A Survey', 'IEEE TVCG', 'journal', 150, 'locked', 'Gaussian Splatting',
      Object.assign({ archEn: 'a survey of 3D Gaussian Splatting', archEs: 'una revisión de Gaussian Splatting 3D', resp: ['ok', 'Revisión con revisión por pares de los métodos de Gaussian Splatting.'] }, REV)],
    ['colmap', 'Schönberger', 2016, 'Structure-from-Motion Revisited', 'CVPR', 'conf', 6000, 'PDF', 'Otra',
      { authors: 'Johannes L. Schönberger, Jan-Michael Frahm', archEn: 'an incremental Structure-from-Motion pipeline (COLMAP)', archEs: 'un flujo incremental de estructura a partir del movimiento (COLMAP)', dataset: 'colecciones de fotos de internet', datasetEn: 'internet photo collections', metric: 'error de reproyección', metricEn: 'reprojection error', taskEn: 'camera pose estimation', taskEs: 'la estimación de poses de cámara', resp: ['q', 'Paso previo (poses de cámara); no sintetiza vistas.'] }],
    ['tnt', 'Knapitsch', 2017, 'Tanks and Temples: Benchmarking Large-Scale Scene Reconstruction', 'ACM TOG', 'journal', 1100, 'PDF', 'Otra',
      { archEn: 'a benchmark of large-scale real scenes', archEs: 'un conjunto de escenas reales a gran escala', dataset: 'Tanks and Temples', metric: 'F-score', taskEn: '3D reconstruction benchmarking', taskEs: 'la evaluación de la reconstrucción 3D', verbEn: 'presents', verbEs: 'presenta', resp: ['q', 'Presenta un conjunto de evaluación, no un método.'] }],
    ['llff', 'Mildenhall', 2019, 'Local Light Field Fusion: Practical View Synthesis with Prescriptive Sampling Guidelines', 'ACM TOG', 'journal', 1100, 'arXiv', 'Otra',
      { archEn: 'multiplane images blended from nearby views', archEs: 'imágenes multiplano combinadas a partir de vistas cercanas', dataset: 'LLFF' }],
    ['nerfies', 'Park', 2021, 'Nerfies: Deformable Neural Radiance Fields', 'ICCV', 'conf', 1100, 'arXiv', 'NeRF (MLP implícito)',
      Object.assign({ archEn: 'a NeRF with a deformation field for casually captured selfies', archEs: 'un NeRF con un campo de deformación para autorretratos capturados con el teléfono', dataset: 'capturas con teléfono', datasetEn: 'phone captures', resp: ['q', 'Escenas deformables; no busca tiempo real.'] }, DYN)],
    ['dreamfusion', 'Poole', 2023, 'DreamFusion: Text-to-3D using 2D Diffusion', 'ICLR', 'conf', 2200, 'arXiv', 'NeRF (MLP implícito)',
      { archEn: 'a NeRF optimised with score distillation from a 2D diffusion model', archEs: 'un NeRF optimizado con destilación de puntajes de un modelo de difusión 2D', dataset: 'prompts de texto', datasetEn: 'text prompts', metric: 'R-precision CLIP', metricEn: 'CLIP R-precision', taskEn: 'text-to-3D generation', taskEs: 'la generación 3D a partir de texto', resp: OFF('Trata generación 3D desde texto, fuera del alcance.') }],
    ['gavatars', 'Qian', 2024, 'GaussianAvatars: Photorealistic Head Avatars with Rigged 3D Gaussians', 'CVPR', 'conf', 200, 'arXiv', 'Gaussian Splatting',
      { archEn: '3D Gaussians rigged to a parametric head model', archEs: 'gaussianas 3D ancladas a un modelo paramétrico de cabeza', dataset: 'NeRSemble', taskEn: 'head avatar animation', taskEs: 'la animación de avatares de cabeza', resp: OFF('Trata avatares humanos, fuera del alcance.') }],
    ['gsweb', 'GS-Web', 2025, 'A real-time Gaussian Splatting viewer for low-end browsers', 'Repositorio institucional', 'thesis', 0, 'PDF', 'Gaussian Splatting',
      { authors: 'Tesis de maestría (ejemplo ficticio)', archEn: 'a WebGL viewer that sorts and streams Gaussians for low-end devices', archEs: 'un visor WebGL que ordena y transmite gaussianas para equipos modestos', dataset: 'Mip-NeRF 360', metric: 'FPS', resp: ['ok', 'Mide los cuadros por segundo de Gaussian Splatting en navegadores.'], lim: ['Pocas escenas y pocos equipos.', 'Few scenes and devices.'] }]
  ],
  authorLinks: [['mipnerf', 'mip360'], ['mip360', 'zipnerf'], ['mipnerf', 'zipnerf'], ['nerf', 'llff'], ['nerf', 'mipnerf'], ['merf', 'zipnerf'], ['plenoct', 'plenox'], ['mobilenerf', 'merf']],
  notes: {
    nerf: 'Incluir: ◆ fundacional (NeRF); aceptado por el asesor como punto de partida.',
    gs2d: 'Dudoso · Tema: prioriza la geometría de la superficie sobre la velocidad.',
    gs4d: 'Dudoso · Tema: escenas dinámicas; útil si el capítulo incluye video.',
    gsweb: 'Dudoso · Calidad: tesis de maestría; consultar al asesor si se acepta.',
    gssurvey: 'Descartar · Tipo: preprint sin revisión por pares.',
    llff: 'Descartar · Año: 2019 fuera del alcance.',
    nerfies: 'Descartar · Tema: escenas deformables, sin objetivo de tiempo real.'
  },
  rel: {
    gs3d: { ref: ['nerf', 'ingp', 'mip360', 'plenox', 'colmap', 'tnt'], cit: ['mipsplat', 'scaffold', 'gs2d', 'gs4d', 'gssurvey', 'gsweb'], sim: ['merf', 'mobilenerf'], aut: [] },
    mipsplat: { ref: ['gs3d', 'mip360', 'mipnerf', 'zipnerf'], cit: ['gssurvey', 'fei'], sim: ['scaffold'], aut: [] },
    zipnerf: { ref: ['ingp', 'mip360', 'mipnerf'], cit: ['mipsplat'], sim: ['merf'], aut: [] }
  },
  col: {
    gs3d: 'inc', ingp: 'inc', mipsplat: 'inc', scaffold: 'inc', merf: 'inc', mobilenerf: 'inc', zipnerf: 'inc', mip360: 'inc', mipnerf: 'inc', nerf: 'inc', adv: 'inc',
    gs2d: 'dud', gs4d: 'dud', gsweb: 'dud',
    gssurvey: 'des', llff: 'des', nerfies: 'des',
    plenox: 'pre', tensorf: 'pre', dvgo: 'pre'
  },
  base: ['adv', 'llff', 'nerfies', 'tensorf', 'dvgo'],
  seeds: [
    { id: 'gs3d', parent: 'root', date: '21 nov' },
    { id: 'mipsplat', parent: 'gs3d', date: '22 nov' },
    { id: 'zipnerf', parent: 'mipsplat', date: '22 nov' }
  ],
  results: [
    { id: 'gs3d', src: 'SIG' }, { id: 'ingp', src: 'SI' }, { id: 'mipsplat', src: 'SG' },
    { id: 'fei', src: 'I' }, { id: 'plenoct', src: 'SG' }, { id: 'colmap', src: 'G' },
    { id: 'dreamfusion', src: 'S', out: 'texto a 3D' }, { id: 'gavatars', src: 'S', out: 'avatares' }
  ],
  initialResults: { gs3d: 'pre', ingp: 'pre', mipsplat: 'pre', fei: 'sin', plenoct: 'sin', colmap: 'sin', dreamfusion: 'des:Tema', gavatars: 'des:Tema' },
  duplicates: [['SIG', 'gs3d'], ['SI', 'ingp'], ['SG', 'mipsplat']],
  areaTerms: ['radiance field', 'neural rendering', 'view synthesis', 'image-based rendering'],
  termGain: { 'neural rendering': 12, 'view synthesis': 6, 'image-based rendering': 4 },
  keyPapers: ['gs3d', 'ingp', 'nerf', 'mip360'],
  examples: [
    {
      q: '¿Qué representaciones de renderizado neuronal sintetizan vistas nuevas de una escena en tiempo real?',
      concepts: [
        { terms: ['novel view synthesis', 'radiance field'] },
        { terms: ['real-time rendering', '3D Gaussian Splatting', 'hash encoding'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['neural rendering', '0'], ['view synthesis', '0'], ['image-based rendering', '0'],
        ['voxel grid', '1'], ['NeRF', '1'], ['rasterization', '1'], ['mobile', '1'],
        ['text-to-3D', 'not'], ['human avatar', 'not'], ['SLAM', 'not']
      ]
    },
    {
      q: '¿Cómo se comparan NeRF y Gaussian Splatting en calidad y velocidad, sin avatares?',
      concepts: [
        { terms: ['radiance field', 'novel view synthesis'] },
        { terms: ['NeRF', '3D Gaussian Splatting'], op: 'AND' }
      ],
      extraNot: ['dynamic scene'],
      suggest: [
        ['neural rendering', '0'], ['view synthesis', '0'],
        ['Mip-NeRF', '1'], ['Instant-NGP', '1'], ['Zip-NeRF', '1'],
        ['PSNR', 'own'], ['FPS', 'own'],
        ['text-to-3D', 'not']
      ]
    },
    {
      q: '¿Qué variantes de Gaussian Splatting se publicaron en los últimos 2 años?',
      concepts: [
        { terms: ['radiance field', 'novel view synthesis'] },
        { terms: ['3D Gaussian Splatting'], op: 'AND' }
      ],
      extraNot: [],
      suggest: [
        ['neural rendering', '0'], ['view synthesis', '0'],
        ['anti-aliasing', '1'], ['compression', '1'], ['level of detail', '1'],
        ['survey', 'own'],
        ['human avatar', 'not'], ['SLAM', 'not']
      ]
    }
  ],
  state: { locked: 'fei', advDud: 'gsweb', foundational: 'nerf', lecCur: 'plenox' }
};
