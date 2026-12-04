export function EventFrameSvg({ frame, variant = 'dark' }) {
  return (
    <svg
      className={`event-frame event-frame--${variant}`}
      viewBox={frame.viewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className="event-frame__shadow" d={frame.shadowPath} />
    </svg>
  );
}

export function SeamSlashSvg({ path, variant = 'dark' }) {
  const width = path.includes('1600') ? 1600 : path.includes('1000') ? 1000 : 750;
  return (
    <svg
      className={`event-seam event-seam--${variant}`}
      viewBox={`0 0 ${width} 18`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="event-seam__line"
        d={path}
        pathLength="100"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function PinkBandSvg() {
  return (
    <svg
      className="gallery-band__svg"
      viewBox="0 0 1879 740"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="gallery-band__fill"
        d="M0 32 L1879 0 L1840 704 L0 738 Z"
      />
      <path
        className="gallery-band__edge"
        d="M0 32 L468 23 L496 27 L1080 14 L1112 18 L1879 0 L1840 704 L1320 714 L1292 710 L620 726 L592 722 L0 738 Z"
        pathLength="100"
        vectorEffect="non-scaling-stroke"
      />
      {/* Ragged outer tape shards anchored strictly in the outer pink margin corners */}
      <path
        className="gallery-band__shard"
        d="M28 52 L92 44 L84 62 L24 66 Z"
      />
      <path
        className="gallery-band__shard"
        d="M1745 642 L1822 628 L1814 650 L1738 660 Z"
      />
    </svg>
  );
}

export function TitleUnderlineSvg() {
  return (
    <svg
      className="gallery-hero__underline"
      viewBox="0 0 420 22"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="gallery-hero__underline-path"
        d="M 2 14 L 118 8 L 136 13 L 290 6 L 312 12 L 418 7"
        pathLength="100"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function HeroBurstSealSvg() {
  return (
    <svg
      className="gallery-hero__burst"
      viewBox="0 0 768 532"
      aria-hidden="true"
    >
      <use className="gallery-hero__burst-shadow" href="#burst-shape" transform="translate(-14 16)" />
      <use className="gallery-hero__burst-stroke" href="#burst-shape" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function RaggedBadgeSvg({ variant = 'pink' }) {
  return (
    <svg
      className={`event-badge__bg event-badge__bg--${variant}`}
      viewBox="0 0 120 48"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        className="event-badge__shadow"
        d="M 10 14 L 116 4 L 109 44 L 4 46 Z"
      />
      <path
        className="event-badge__face"
        d="M 4 8 L 108 1 L 104 17 L 110 21 L 101 38 L 2 41 L 7 25 L 1 20 Z"
      />
    </svg>
  );
}
