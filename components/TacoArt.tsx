// A little hand-drawn SVG taco whose filling colors derive from the
// taco's hue, so every menu item gets its own look without image assets.

export function TacoArt({ hue, seed }: { hue: number; seed: string }) {
  const n = seed.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const blobs = [0, 1, 2, 3, 4, 5].map((i) => {
    const x = 34 + i * 26 + ((n >> i) % 7) - 3;
    const y = 58 + ((n >> (i + 3)) % 10) - 5;
    const r = 11 + ((n >> (i + 1)) % 6);
    const fill =
      i % 3 === 0
        ? `hsl(${hue} 65% 42%)`
        : i % 3 === 1
          ? `hsl(${(hue + 130) % 360} 38% 42%)`
          : `hsl(${(hue + 40) % 360} 85% 55%)`;
    return <circle key={i} cx={x} cy={y} r={r} fill={fill} />;
  });

  return (
    <svg viewBox="0 0 200 130" role="img" aria-label="Taco illustration">
      <ellipse cx="100" cy="112" rx="76" ry="10" fill="rgba(43,26,18,0.12)" />
      {blobs}
      <path
        d="M22 108 A78 66 0 0 1 178 108 Z"
        fill="#eec25e"
        stroke="#2b1a12"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M22 108 A78 66 0 0 1 178 108" fill="none" stroke="#d99a26" strokeWidth="7" strokeDasharray="1 14" strokeLinecap="round" opacity="0.7" />
      <circle cx="66" cy="86" r="3.2" fill="#c47f17" />
      <circle cx="104" cy="66" r="3.2" fill="#c47f17" />
      <circle cx="136" cy="88" r="3.2" fill="#c47f17" />
      <circle cx="88" cy="98" r="2.6" fill="#c47f17" />
      <circle cx="122" cy="76" r="2.6" fill="#c47f17" />
    </svg>
  );
}

export function ChiliIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M16.5 3.5c.6 1.8.2 3.4-1 4.6 2.9.8 4.7 3 4.4 5.7-.3 3.4-3.4 6-8.1 6.6C7.6 21 4 19.4 3.6 16.6c-.3-2.2 1.6-3.6 3.9-4.6 2.7-1.2 5.4-3 6.7-5.4.6-1.1 1.3-2.6 2.3-3.1Z"
        fill={filled ? "#d9481c" : "rgba(43,26,18,0.15)"}
        stroke="#2b1a12"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M16.5 3.5c-.9-.4-2 .1-2.6 1" fill="none" stroke="#5c8a4d" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TacoMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 200 130" aria-hidden="true">
      <path d="M22 108 A78 66 0 0 1 178 108 Z" fill="#fff3dc" stroke="#2b1a12" strokeWidth="10" strokeLinejoin="round" />
      <circle cx="70" cy="52" r="14" fill="#d9481c" />
      <circle cx="105" cy="44" r="14" fill="#5c8a4d" />
      <circle cx="138" cy="54" r="14" fill="#d9481c" />
    </svg>
  );
}
