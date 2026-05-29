/**
 * Mesero brand logo (dashboard copy).
 *
 * Identical to apps/customer/components/MeseroLogo.tsx — kept duplicated for
 * now to avoid a cross-app shared-component package. When the rebrand task
 * (tasks/00-rebrand-mesero-to-mesero.md) consolidates the design system,
 * this should move to a shared @mesero/ui package.
 */

import type { SVGProps } from 'react';

interface MeseroLogoProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'width' | 'height'> {
  size?: number;
  variant?: 'full' | 'mark';
}

const QR_FILLED: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [6, 0], [7, 0], [8, 0], [9, 0], [10, 0],
  [0, 1], [4, 1], [6, 1], [10, 1],
  [0, 2], [2, 2], [4, 2], [6, 2], [8, 2], [10, 2],
  [0, 3], [4, 3], [6, 3], [10, 3],
  [0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4],
  [4, 5],
  [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [6, 6], [8, 6], [10, 6],
  [0, 7], [4, 7], [7, 7], [9, 7],
  [0, 8], [2, 8], [4, 8], [6, 8], [8, 8], [10, 8],
  [0, 9], [4, 9], [7, 9], [9, 9], [10, 9],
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
