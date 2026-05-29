/**
 * Mesero brand logo.
 *
 * Two variants:
 *   - "full"  → wordmark MESER + QR-O (default, 4.6:1 aspect)
 *   - "mark"  → the QR-O alone (1:1, for favicons, app icons, compact spots)
 *
 * Renders inline SVG with `currentColor` fill, so the surrounding `text-*`
 * Tailwind class controls the logo color.
 *
 * <MeseroLogo size={32} />              full wordmark, 32px tall
 * <MeseroLogo size={48} variant="mark"/> just the QR-O, 48×48
 * <MeseroLogo className="text-white" /> inverted on dark surface
 */

import type { SVGProps } from 'react';

interface MeseroLogoProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'width' | 'height'> {
  size?: number;
  variant?: 'full' | 'mark';
}

// (col, row) coordinates of every filled cell in the 11×11 QR-O pattern.
// Three finder patterns at top-left, top-right, bottom-left + a small
// data area in the bottom-right corner.
const QR_FILLED: ReadonlyArray<readonly [number, number]> = [
  // row 0 — top edges of two finders
  [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [6, 0], [7, 0], [8, 0], [9, 0], [10, 0],
  // row 1
  [0, 1], [4, 1], [6, 1], [10, 1],
  // row 2 — center pixels of finders
  [0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2],
  // row 3
  [0, 3], [4, 3], [6, 3], [10, 3],
  // row 4 — bottom edges of two finders
  [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4],
  // row 5 — separator/timing
  [4, 5],
  // row 6 — top of bottom-left finder + data area
  [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [6, 6], [8, 6], [10, 6],
  // row 7 — data
  [0, 7], [4, 7], [7, 7], [9, 7],
  // row 8 — center of bottom-left finder + data
  [0, 8], [2, 8], [4, 8], [6, 8], [8, 8], [10, 8],
  // row 9 — data
  [0, 9], [4, 9], [7, 9], [9, 9], [10, 9],
  // row 10 — bottom edge of bottom-left finder + data
  [0, 10], [1, 10], [2, 10], [3, 10], [4, 10], [6, 10], [8, 10], [9, 10],
];

function QRGrid({ cell }: { cell: number }) {
  return (
    <>
      {QR_FILLED.map(([col, row]) => (
        <rect key={`${col}-${row}`} x={col * cell} y={row * cell} width={cell} height={cell} />
      ))}
    </>
  );
}

export function MeseroLogo({ size = 32, variant = 'full', ...props }: MeseroLogoProps) {
  if (variant === 'mark') {
    // 11 cells × 7px → 77×77 viewBox
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 77 77"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Mesero"
        {...props}
      >
        <QRGrid cell={7} />
      </svg>
    );
  }

  // Full wordmark: "MESER" + QR-O. Viewbox 367×80, aspect ~4.59:1
  const width = size * (367 / 80);
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 367 80"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mesero"
      {...props}
    >
      <text
        x="0"
        y="68"
        textLength="282"
        lengthAdjust="spacingAndGlyphs"
        fontSize="86"
        fontWeight="900"
        fontFamily="-apple-system, 'SF Pro Display', 'Helvetica Neue', Inter, system-ui, sans-serif"
        letterSpacing="-0.05em"
      >
        MESER
      </text>
      <g transform="translate(287, 4)">
        <g transform="scale(1.04)">
          <QRGrid cell={7} />
        </g>
      </g>
    </svg>
  );
}
