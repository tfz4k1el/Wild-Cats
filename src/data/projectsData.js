const CANVAS_W = 1000;
const CANVAS_H = 1140;

/**
 * Deterministic pseudo-random helper in [-1, 1] for subtle brushstroke jitter.
 */
function seededJitter(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return (x - Math.floor(x)) * 2 - 1;
}

/**
 * Insets a convex polygon slightly toward its centroid and subdivides its edges
 * with organic micro-jitter so the SVG frame reads as an irregular brushstroke.
 */
function buildBrushPath(localPts, insetPx, seedBase, amplitude) {
  const cx = localPts.reduce((sum, [x]) => sum + x, 0) / localPts.length;
  const cy = localPts.reduce((sum, [, y]) => sum + y, 0) / localPts.length;

  const insetPts = localPts.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return [x - (dx / len) * insetPx, y - (dy / len) * insetPx];
  });

  const segments = [];
  for (let i = 0; i < insetPts.length; i++) {
    const [x1, y1] = insetPts[i];
    const [x2, y2] = insetPts[(i + 1) % insetPts.length];
    const edgeLen = Math.hypot(x2 - x1, y2 - y1);
    const nx = -(y2 - y1) / (edgeLen || 1);
    const ny = (x2 - x1) / (edgeLen || 1);
    const steps = Math.max(4, Math.round(edgeLen / 28));

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      const edgeWeight = Math.sin(t * Math.PI);
      const offset = seededJitter(seedBase * 31 + i * 13 + s) * amplitude * (0.35 + 0.65 * edgeWeight);
      const jx = (px + nx * offset).toFixed(1);
      const jy = (py + ny * offset).toFixed(1);
      segments.push(i === 0 && s === 0 ? `M ${jx} ${jy}` : `L ${jx} ${jy}`);
    }
  }
  segments.push('Z');
  return segments.join(' ');
}

/**
 * Converts absolute [x, y] vertices in 1000x1140 canvas space into
 * bounding-box percentages, a local CSS clip-path polygon, and irregular SVG brush paths.
 */
function createPanelGeometry(vertices, panelIndex) {
  const xs = vertices.map(([x]) => x);
  const ys = vertices.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const w = maxX - minX;
  const h = maxY - minY;

  const pct = (val) => `${val.toFixed(3)}%`;

  const style = {
    left: pct((minX / CANVAS_W) * 100),
    top: pct((minY / CANVAS_H) * 100),
    width: pct((w / CANVAS_W) * 100),
    height: pct((h / CANVAS_H) * 100),
  };

  const localPts = vertices.map(([x, y]) => [x - minX, y - minY]);

  const clipPoints = localPts
    .map(([lx, ly]) => `${((lx / w) * 100).toFixed(2)}% ${((ly / h) * 100).toFixed(2)}%`)
    .join(', ');

  return {
    style,
    clipPath: `polygon(${clipPoints})`,
    viewBox: `0 0 ${w.toFixed(1)} ${h.toFixed(1)}`,
    brushPath: buildBrushPath(localPts, 2.2, panelIndex + 1, 1.35),
    dryBrushPath: buildBrushPath(localPts, 3.4, panelIndex + 17, 1.85),
  };
}

export const MANGA_CANVAS = {
  width: CANVAS_W,
  height: CANVAS_H,
};

export const PROJECTS_LIST = [
  {
    id: 'kinetics-apparel',
    indexLabel: '01',
    category: 'APPAREL',
    title: 'HEAVYWEIGHT DROP 04',
    oneLiner: 'Oversized cut-and-sew hoodies screen-printed with custom puff-ink studio graphics.',
    floatSide: 'left',
    caption: { side: 'left', bottom: '20%' },
    client: 'KINETICS COLLECTIVE',
    year: '2026',
    location: 'BANDRA WEST, MUMBAI',
    medium: 'PUFF PLASTISOL & HAND-PULLED SILKSCREEN',
    scale: '250 NUMBERED PIECES',
    overview:
      'Designed as a wearable extension of Wild Catz wall graphics, Drop 04 pairs 480gsm brushed fleece silhouettes with multi-layer back hits pulled directly on our studio tables.',
    details:
      'Every graphic started as raw brush-ink calligraphy on kraft paper before being burned onto coarse mesh screens. The puff-ink layers sit proud off the fabric so the typography catches street light like wet enamel on masonry.',
    image: 'https://images.pexels.com/photos/7479825/pexels-photo-7479825.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Models wearing oversized streetwear hoodies viewed from behind',
    imagePosition: 'center 25%',
    ...createPanelGeometry(
      [
        [0, 0],
        [549.5, 0],
        [449.5, 209.5],
        [0, 179.5],
      ],
      0,
    ),
  },
  {
    id: 'underpass-chrome',
    indexLabel: '02',
    category: 'PUBLIC MURAL',
    title: 'UNDERPASS CHROME',
    oneLiner: 'Large-scale spray-enamel mural turning a grey concrete overpass into a neighborhood landmark.',
    floatSide: 'right',
    caption: { side: 'right', bottom: '15%' },
    client: 'THANE CIVIC ART INITIATIVE',
    year: '2025',
    location: 'EASTERN EXPRESS UNDERPASS, THANE',
    medium: 'HIGH-SOLID SPRAY ENAMEL & MASONRY PRIMER',
    scale: '92 FT × 18 FT CONCRETE SPAN',
    overview:
      'Commissioned to reclaim a dim commuter cut-through, Underpass Chrome wraps twin load-bearing piers and retaining concrete in high-visibility cadmium yellow and black.',
    details:
      'Painted across four consecutive nights using scissor lifts and wide-fan caps, the composition follows the diagonal traffic flow so pedestrians and cyclists experience the lettering in motion.',
    image: 'https://images.pexels.com/photos/7149623/pexels-photo-7149623.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Street artist spray painting a vibrant yellow graffiti mural under a concrete bridge',
    imagePosition: 'center 40%',
    ...createPanelGeometry(
      [
        [554.5, 0],
        [1000, 0],
        [1000, 266.5],
        [454.5, 209.5],
      ],
      1,
    ),
  },
  {
    id: 'alley-lookbook',
    indexLabel: '03',
    category: 'BRANDING',
    title: 'RAW ALLEY LOOKBOOK',
    oneLiner: 'On-location editorial art direction and hand-painted backdrop walls for an indie street label.',
    floatSide: 'left',
    caption: { side: 'left', bottom: '9%' },
    client: 'NOIR DISTRICT CLOTHING',
    year: '2026',
    location: 'KALA GHODA LANES, MUMBAI',
    medium: 'EXTERIOR LATEX, AEROSOL & EDITORIAL DIRECTION',
    scale: '3 SITE-SPECIFIC BACKDROP WALLS',
    overview:
      'Rather than shooting against studio paper, we painted three alley walls in saturated wildstyle tags and brutalist stencil grids to serve as the physical stage for the seasonal lookbook.',
    details:
      'Our art directors coordinated garment styling, natural overcast lighting windows, and wall texture density so the clothing and painted walls read as one unified visual language.',
    image: 'https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Streetwear model posing beside a vivid urban graffiti wall',
    imagePosition: 'center 20%',
    ...createPanelGeometry(
      [
        [0, 184.5],
        [449.5, 214.5],
        [427.5, 487.3],
        [0, 521.5],
      ],
      2,
    ),
  },
  {
    id: 'espresso-wall',
    indexLabel: '04',
    category: 'INTERIOR MURAL',
    title: 'ROASTERY WALL STORY',
    oneLiner: 'Floor-to-ceiling illustrated wall art anchoring a minimalist specialty coffee bar.',
    floatSide: 'right',
    caption: { side: 'right', bottom: '21%' },
    client: 'THIRD WAVE ROASTERS',
    year: '2025',
    location: 'VERSOVA, MUMBAI',
    medium: 'ACRYLIC GOUACHE & HAND-BRUSHED LINEWORK',
    scale: '24 FT × 12 FT FEATURE WALL',
    overview:
      'Created for a timber-and-concrete neighbourhood espresso bar, this interior mural softens the raw acoustic plaster with warm figurative storytelling and bold color blocking.',
    details:
      'Low-odor matte mineral paints keep the surface velvety under warm pendant spots without glare, turning the main seating bench into the room’s centerpiece.',
    image: 'https://images.pexels.com/photos/11696469/pexels-photo-11696469.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Modern cafe interior featuring a vibrant custom wall mural and wooden seating',
    imagePosition: 'center center',
    ...createPanelGeometry(
      [
        [454.5, 214.5],
        [1000, 271.5],
        [1000, 441.5],
        [432.5, 486.9],
      ],
      3,
    ),
  },
  {
    id: 'neon-roller-club',
    indexLabel: '05',
    category: 'EXPERIENTIAL',
    title: 'NEON ROLLER POP-UP',
    oneLiner: 'Immersive lighting, custom signage, and graphic floor decals for a late-night skate showcase.',
    floatSide: 'left',
    caption: { side: 'left', bottom: '13%' },
    client: 'ROLLIN CLUB INDIA',
    year: '2026',
    location: 'LOWER PAREL MILL COMPOUND',
    medium: 'UV-REACTIVE ENAMEL, NEON & VINYL',
    scale: '6,400 SQ FT WAREHOUSE FLOOR',
    overview:
      'A one-weekend warehouse takeover blending retro skate culture, custom hand-painted directional signage, and UV-reactive perimeter panels lit by pink and cyan tubes.',
    details:
      'Wild Catz handled spatial graphics end-to-end: entrance stencil banners, DJ booth panels, custom skate-deck art editions, and scuffed concrete floor striping.',
    image: 'https://images.pexels.com/photos/7846504/pexels-photo-7846504.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Model styled in retro streetwear under glowing neon indoor lights',
    imagePosition: 'center 25%',
    ...createPanelGeometry(
      [
        [0, 526.5],
        [346.5, 498.8],
        [235.5, 896.4],
        [0, 943.5],
      ],
      4,
    ),
  },
  {
    id: 'brickyard-geisha',
    indexLabel: '06',
    category: 'FACADE ART',
    title: 'BRICKYARD CHARACTER WRAP',
    oneLiner: 'Bold comic-ink portraiture painted directly onto weathered brick for a flagship studio storefront.',
    floatSide: 'right',
    caption: { side: 'right', bottom: '38%' },
    client: 'BRICKYARD CONCEPT STORE',
    year: '2026',
    location: 'CHAPEL ROAD, BANDRA',
    medium: 'WEATHERPROOF MASONRY INK & SPRAY SHADING',
    scale: '36 FT CORNER FACADE',
    overview:
      'Working directly over unplastered heritage brick, our illustration unit scaled a graphic manga-inspired portrait across two street-facing elevations.',
    details:
      'Deep mortar joints break up the brush contours naturally, while matte UV topcoat protects the saturated reds, teals, and crisp black ink outlines against monsoon rain.',
    image: 'https://images.pexels.com/photos/8466681/pexels-photo-8466681.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Vibrant large-scale illustrated street mural painted across a red brick facade',
    imagePosition: 'center center',
    ...createPanelGeometry(
      [
        [351.5, 498.4],
        [1000, 446.5],
        [1000, 743.5],
        [240.5, 895.4],
      ],
      5,
    ),
  },
  {
    id: 'concrete-sessions',
    indexLabel: '07',
    category: 'LIVE COMMISSION',
    title: 'CONCRETE SESSIONS',
    oneLiner: 'Raw aerosol layering and custom typographic stencils built live in an industrial showroom.',
    floatSide: 'bottom-right',
    caption: { side: 'left', bottom: '9%' },
    client: 'ATELIER RAW STUDIO',
    year: '2026',
    location: 'KISSEN NAGAR, THANE WEST',
    medium: 'SPRAY CAN, PAINT MARKER & HAND-CUT STENCIL',
    scale: '40 FT SHOWROOM BAY',
    overview:
      'Painted live in front of studio guests during an open-house launch, Concrete Sessions layers raw spray-can fades with sharp geometric lettering across poured concrete slabs.',
    details:
      'Overspray, drips, and raw masking lines were intentionally preserved as part of the wall’s surface record rather than cleaned back.',
    image: 'https://images.pexels.com/photos/5560221/pexels-photo-5560221.jpeg?auto=compress&cs=tinysrgb&w=1200',
    alt: 'Muralist spray painting layered graffiti lettering on a raw concrete wall',
    imagePosition: 'center 38%',
    ...createPanelGeometry(
      [
        [0, 948.5],
        [1000, 748.5],
        [1000, 1140],
        [0, 1140],
      ],
      6,
    ),
  },
];
