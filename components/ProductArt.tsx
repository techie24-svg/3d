"use client";

import { useId, type ReactNode } from "react";
import { colorHex, type ColorName } from "@/lib/colors";
import { fontVar, type FontKey } from "@/lib/fonts";
import type { Shape, Zone } from "@/lib/types";

type ProductArtProps = {
  shape: Shape;
  text: string;
  font: FontKey;
  baseColor: ColorName;
  textColor: ColorName;
  textZone: Zone;
  imageZone: Zone | null;
  imageUrl?: string;
  className?: string;
};

type ShapeDef = {
  body: ReactNode;
  hole?: { cx: number; cy: number; r: number };
};

// All shapes are drawn in a 100 x 100 box. Zones use the same units.
function shapeDef(shape: Shape): ShapeDef {
  switch (shape) {
    case "keychain":
      return {
        body: (
          <>
            <rect x="9" y="30" width="82" height="56" rx="14" />
            <circle cx="50" cy="27" r="11" />
          </>
        ),
        hole: { cx: 50, cy: 26, r: 3.8 },
      };
    case "heart":
      return {
        body: <path d="M50 90 C 10 62, 4 30, 26 18 C 38 11, 47 18, 50 27 C 53 18, 62 11, 74 18 C 96 30, 90 62, 50 90 Z" />,
      };
    case "round":
      return {
        body: (
          <>
            <circle cx="50" cy="55" r="38" />
            <circle cx="50" cy="15" r="9" />
          </>
        ),
        hole: { cx: 50, cy: 15, r: 3.4 },
      };
    case "plate":
      return {
        body: (
          <>
            <rect x="6" y="28" width="88" height="46" rx="8" />
            <rect x="14" y="72" width="72" height="9" rx="3" />
          </>
        ),
      };
    case "frame":
      return {
        body: (
          <>
            <rect x="14" y="10" width="72" height="78" rx="10" />
            <rect x="26" y="86" width="48" height="6" rx="3" />
          </>
        ),
      };
    case "bookmark":
      return {
        body: (
          <>
            <rect x="6" y="14" width="88" height="34" rx="8" />
            <rect x="42" y="44" width="16" height="46" rx="4" />
          </>
        ),
      };
    default: {
      const unreachable: never = shape;
      throw new Error(`Unknown shape: ${String(unreachable)}`);
    }
  }
}

function fitFontSize(text: string, zone: Zone): number {
  const byWidth = zone.w / (Math.max(text.length, 1) * 0.58);
  const byHeight = zone.h * 0.85;
  return Math.min(byWidth, byHeight);
}

export function ProductArt({
  shape,
  text,
  font,
  baseColor,
  textColor,
  textZone,
  imageZone,
  imageUrl,
  className,
}: ProductArtProps) {
  const uid = useId().replace(/:/g, "");
  const def = shapeDef(shape);
  const base = colorHex(baseColor);
  const ink = colorHex(textColor);
  const bodyId = `${uid}-body`;
  const maskId = `${uid}-mask`;
  const sheenId = `${uid}-sheen`;
  const glowId = `${uid}-glow`;
  const clipId = `${uid}-clip`;

  return (
    <svg viewBox="0 0 100 100" className={className ?? "h-full w-full"} role="img" aria-label="Product preview">
      <defs>
        <g id={bodyId}>{def.body}</g>
        {def.hole && (
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <use href={`#${bodyId}`} fill="white" />
            <circle cx={def.hole.cx} cy={def.hole.cy} r={def.hole.r} fill="black" />
          </mask>
        )}
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={glowId} cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#fffdf0" />
          <stop offset="1" stopColor="#ffe2a0" />
        </radialGradient>
        {imageZone && (
          <clipPath id={clipId}>
            <rect x={imageZone.x} y={imageZone.y} width={imageZone.w} height={imageZone.h} rx="3" />
          </clipPath>
        )}
      </defs>

      <ellipse cx="50" cy="94.5" rx="33" ry="3" fill="#1e1b3a" opacity="0.14" />

      {/* Thickness: the same shape, shifted down and darkened. */}
      <g transform="translate(0 2.6)" fill={base} style={{ filter: "brightness(0.66)" }}>
        <use href={`#${bodyId}`} />
      </g>

      {/* Top face with a soft sheen. */}
      <g mask={def.hole ? `url(#${maskId})` : undefined}>
        <use href={`#${bodyId}`} fill={base} />
        <use href={`#${bodyId}`} fill={`url(#${sheenId})`} />
      </g>

      {def.hole && (
        <circle
          cx={def.hole.cx}
          cy={def.hole.cy}
          r={def.hole.r + 3.4}
          fill="none"
          stroke="#aeb4bc"
          strokeWidth="1.6"
        />
      )}

      {shape === "frame" && imageZone && (
        <rect
          x={imageZone.x - 2}
          y={imageZone.y - 2}
          width={imageZone.w + 4}
          height={imageZone.h + 4}
          rx="4"
          fill={`url(#${glowId})`}
        />
      )}
      {shape === "frame" && !imageZone && (
        <rect x="22" y="18" width="56" height="62" rx="6" fill={`url(#${glowId})`} />
      )}

      {imageZone &&
        (imageUrl ? (
          <image
            href={imageUrl}
            x={imageZone.x}
            y={imageZone.y}
            width={imageZone.w}
            height={imageZone.h}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <g>
            <rect
              x={imageZone.x}
              y={imageZone.y}
              width={imageZone.w}
              height={imageZone.h}
              rx="3"
              fill="#ffffff"
              opacity="0.6"
            />
            <circle cx={imageZone.x + imageZone.w * 0.72} cy={imageZone.y + imageZone.h * 0.3} r={imageZone.h * 0.1} fill="#1e1b3a" opacity="0.22" />
            <path
              d={`M${imageZone.x + imageZone.w * 0.08} ${imageZone.y + imageZone.h * 0.9} L${imageZone.x + imageZone.w * 0.38} ${imageZone.y + imageZone.h * 0.45} L${imageZone.x + imageZone.w * 0.6} ${imageZone.y + imageZone.h * 0.75} L${imageZone.x + imageZone.w * 0.78} ${imageZone.y + imageZone.h * 0.58} L${imageZone.x + imageZone.w * 0.94} ${imageZone.y + imageZone.h * 0.9} Z`}
              fill="#1e1b3a"
              opacity="0.2"
            />
          </g>
        ))}

      {text && (
        <text
          x={textZone.x + textZone.w / 2}
          y={textZone.y + textZone.h / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fill={ink}
          fontSize={fitFontSize(text, textZone)}
          style={{ fontFamily: fontVar(font), filter: "drop-shadow(0 0.6px 0.3px rgba(0,0,0,0.35))" }}
        >
          {text}
        </text>
      )}
    </svg>
  );
}
