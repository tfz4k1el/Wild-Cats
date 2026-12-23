export function BurstDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <path
          id="burst-shape"
          pathLength="100"
          d="M598.177 521.237C527.677 416.737 335.645 380.237 248.177 531.737C269.177 397.237 188.177 374.736 23.6768 388.237C87.1768 354.237 171.377 270.036 0.176758 205.236C72.3434 223.57 210.977 208.236 188.177 0.236328C300.677 209.236 457.177 192.236 613.677 35.2363C579.677 155.236 540.677 240.236 767.677 192.236C626.177 264.236 613.677 334.737 754.677 388.237C691.677 367.737 587.677 381.737 598.177 521.237Z"
        />
        <clipPath id="burst-clip">
          <use href="#burst-shape" />
        </clipPath>
      </defs>
    </svg>
  );
}

// Hand-drawn close "X" strokes shared by the navigation toggle and sub-page close buttons (viewBox 0 0 48 44)
export function InkCloseStrokes({ strokeClass }) {
  return (
    <>
      <path className={`${strokeClass} ${strokeClass}--main`} d="M 9 9 Q 23 22.5 39 35" pathLength="100" />
      <path className={`${strokeClass} ${strokeClass}--dry`} d="M 12 7.5 Q 25 20 36.5 33" pathLength="100" />
      <path className={`${strokeClass} ${strokeClass}--main`} d="M 39 8 Q 23 22 8 36" pathLength="100" />
      <path className={`${strokeClass} ${strokeClass}--dry`} d="M 41 10.5 Q 26 23.5 11 34.5" pathLength="100" />
    </>
  );
}

export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <g id="i-facebook">
          <path
            fill="currentColor"
            d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"
          />
        </g>
        <g id="i-instagram" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r=".6" fill="currentColor" />
        </g>
        <g
          id="i-pinterest"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11.5 8.5 8 21.5" />
          <path d="M7.2 14.2A6.3 6.3 0 0 1 5.5 10c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5c0 3.3-2 6-4.8 6-1.8 0-3-1.1-3.4-2.5" />
        </g>
      </defs>
    </svg>
  );
}
