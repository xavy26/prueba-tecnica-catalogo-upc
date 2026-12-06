/**
 * Código de barras UPC-A dibujado a partir de los 12 dígitos del UpcCode.
 * Es solo visual: no valida ni cambia el dato. Si el UPC no tiene 12 dígitos no dibuja nada.
 */

// Codificación de los dígitos del lado izquierdo (el derecho es su complemento).
const L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const R = L.map((p) => [...p].map((b) => (b === "1" ? "0" : "1")).join(""));

const QUIET = 9; // módulos de margen a cada lado
const BAR_H = 44;
const GUARD_H = 50;
const WIDTH = QUIET * 2 + 95;
const HEIGHT = GUARD_H + 9;

export function UpcBarcode({ code, className }: { code: string; className?: string }) {
  if (!/^\d{12}$/.test(code)) return null;
  const digits = [...code].map(Number);

  // 101 + 6 dígitos + 01010 + 6 dígitos + 101, y qué módulos son guardas (más largas).
  const left = digits.slice(0, 6).map((d) => L[d]).join("");
  const right = digits.slice(6).map((d) => R[d]).join("");
  const modules = `101${left}01010${right}101`;
  const isGuard = (i: number) => i < 3 || (i >= 45 && i < 50) || i >= 92;

  const bars: { x: number; w: number; guard: boolean }[] = [];
  for (let i = 0; i < modules.length; i++) {
    if (modules[i] !== "1") continue;
    const last = bars[bars.length - 1];
    const guard = isGuard(i);
    if (last && last.x + last.w === QUIET + i && last.guard === guard) last.w += 1;
    else bars.push({ x: QUIET + i, w: 1, guard });
  }

  const textY = GUARD_H + 7;
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Código de barras UPC-A ${code}`}
      className={className}
      shapeRendering="crispEdges"
    >
      <rect width={WIDTH} height={HEIGHT} fill="#fff" />
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={0} width={b.w} height={b.guard ? GUARD_H : BAR_H} fill="currentColor" />
      ))}
      <g
        aria-hidden="true"
        fill="currentColor"
        fontSize="8"
        fontWeight="500"
        textAnchor="middle"
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        <text x={QUIET - 4} y={textY}>{digits[0]}</text>
        <text x={QUIET + 3 + 21} y={textY} letterSpacing="0.2">{digits.slice(1, 6).join("")}</text>
        <text x={QUIET + 50 + 21} y={textY} letterSpacing="0.2">{digits.slice(6, 11).join("")}</text>
        <text x={QUIET + 95 + 4} y={textY}>{digits[11]}</text>
      </g>
    </svg>
  );
}
