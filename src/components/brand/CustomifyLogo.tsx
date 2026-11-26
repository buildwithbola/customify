"use client";

import React from "react";

interface CustomifyLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

export function CustomifyLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: CustomifyLogoProps) {
  const iconDim = size === "sm" ? 30 : size === "lg" ? 44 : 36;
  const textSize =
    size === "sm"
      ? "text-[1.125rem]"
      : size === "lg"
      ? "text-[1.75rem]"
      : "text-[1.35rem]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap ${className}`}>
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Back swatch card (Obsidian in light mode / White in dark mode) */}
        <rect
          x="11"
          y="7"
          width="19"
          height="33"
          rx="3"
          className="fill-[#111827] dark:fill-[#F9FAFB]"
        />
        {/* Middle tilted Studio Cobalt swatch */}
        <rect
          x="19"
          y="8"
          width="19"
          height="33"
          rx="3"
          transform="rotate(14 19 8)"
          className="fill-[#2563EB] stroke-[#F9FAFB] dark:stroke-[#111827]"
          strokeWidth="1.75"
        />
        {/* Front Craft Amber fanned swatch + folded lower prism */}
        <path d="M28 11L46 21L29 45L15 36Z" fill="#F59E0B" />
        <path d="M18 42L45 37L31 54Z" fill="#F59E0B" opacity="0.95" />
        {/* Circular cursor emblem */}
        <circle
          cx="32"
          cy="27"
          r="10.5"
          fill="#FFFFFF"
          stroke="rgba(17, 24, 39, 0.08)"
          strokeWidth="1"
        />
        {/* Two-tone precision cursor */}
        <path
          d="M28.5 21L37.5 28.2L33.1 28.9L34.7 33.6L32.1 34.5L30.5 29.8L27.5 32.1Z"
          fill="#111827"
        />
        <path d="M28.5 21L37.5 28.2L33.1 28.9L30.5 29.8Z" fill="#F59E0B" />
      </svg>

      {showWordmark && (
        <span
          className={`${textSize} font-bold tracking-[-0.03em] leading-none`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          <span className="text-[var(--cf-ink)]">Custom</span>
          <span className="text-[var(--cf-cobalt)]">ify</span>
        </span>
      )}
    </span>
  );
}
