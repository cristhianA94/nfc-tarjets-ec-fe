// Ilustraciones decorativas de la landing, hechas solo con SVG y CSS.

const SIZE = 21;

function finder(x: number, y: number, cx: number, cy: number) {
  const dx = x - cx;
  const dy = y - cy;
  if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
  const edge = dx === 0 || dy === 0 || dx === 6 || dy === 6;
  const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
  return edge || core;
}

// Patrón fijo con aspecto de QR. No codifica ningún enlace.
function cells() {
  const out: [number, number][] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const f =
        finder(x, y, 0, 0) ?? finder(x, y, SIZE - 7, 0) ?? finder(x, y, 0, SIZE - 7);
      if (f === null) {
        if (x === 7 || y === 7 || x === SIZE - 8 || y === SIZE - 8) continue;
        if ((x * 7 + y * 13 + x * y * 3) % 5 < 2) out.push([x, y]);
      } else if (f) out.push([x, y]);
    }
  }
  return out;
}

const QR_CELLS = cells();

export function FakeQr({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={`-1 -1 ${SIZE + 2} ${SIZE + 2}`}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="-1" y="-1" width={SIZE + 2} height={SIZE + 2} fill="#fff" />
      {QR_CELLS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#062b50" />
      ))}
    </svg>
  );
}

export function NfcWaves({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 8.5a5 5 0 0 1 0 7" />
      <path d="M10 6a9 9 0 0 1 0 12" />
      <path d="M14 3.5a13 13 0 0 1 0 17" />
    </svg>
  );
}

export function Stars({ count = 5 }: { count?: number }) {
  return (
    <span className="lp-stars" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width="1em" height="1em">
          <path
            fill="currentColor"
            d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"
          />
        </svg>
      ))}
    </span>
  );
}

export function HeroVisual() {
  return (
    <div className="lp-hero-visual" aria-hidden="true">
      <div className="lp-glow" />
      <div className="lp-stand">
        <div className="lp-stand-face">
          <span className="lp-stand-kicker">¿Te gustó la experiencia?</span>
          <strong>Califícanos en Google</strong>
          <Stars />
          <div className="lp-stand-row">
            <div className="lp-stand-nfc">
              <NfcWaves size={30} />
              <small>Acerca tu celular</small>
            </div>
            <FakeQr className="lp-stand-qr" />
          </div>
          <span className="lp-stand-brand">
            Nex<b>Tap</b>
          </span>
        </div>
        <div className="lp-stand-base" />
      </div>

      <div className="lp-phone">
        <div className="lp-phone-notch" />
        <div className="lp-phone-screen">
          <span className="lp-phone-title">Tu negocio</span>
          <span className="lp-phone-sub">Califica tu experiencia</span>
          <Stars />
          <div className="lp-phone-lines">
            <i />
            <i />
            <i />
          </div>
          <span className="lp-phone-btn">Publicar</span>
        </div>
      </div>

      <div className="lp-toast">
        <Stars />
        <span>¡Nueva reseña!</span>
      </div>
    </div>
  );
}
