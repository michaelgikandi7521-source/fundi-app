import React from "react";

interface IconProps {
  size?: number;
  className?: string;
}

/**
 * Plumber — plunger (dome + stick) crossed with pipe pliers (C-jaw + pivot + handle)
 */
export function PlumberIcon({ size = 44, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className={className}>
      {/* Plunger stick — diagonal lower-left → upper-right */}
      <path d="M20,66 L76,14 L82,20 L26,72Z"/>
      {/* Plunger suction dome */}
      <path d="M8,74 Q3,60 20,56 L26,60 Q22,72 28,78 Q18,84 10,80 Q4,78 8,74Z"/>
      <ellipse cx="18" cy="83" rx="14" ry="5"/>
      {/* Pipe pliers — upper jaw (C opening, upper-left area) */}
      <path d="M22,28 Q14,16 22,8 L30,10 Q24,18 30,26Z"/>
      {/* Lower jaw */}
      <path d="M10,40 Q4,26 14,16 L20,22 Q14,32 22,38Z"/>
      {/* Adjustment pivot knob */}
      <circle cx="32" cy="44" r="8"/>
      {/* Pliers handle — goes lower-right */}
      <path d="M37,50 Q58,66 82,92 Q86,98 80,100 Q72,100 68,94 Q46,70 30,56Z"/>
    </svg>
  );
}

/**
 * Electrician — wide diagonal lightning bolt through a circle ring
 */
export function ElectricianIcon({ size = 44, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className={className}>
      {/* Ring — two concentric circles with evenodd cut-out */}
      <path
        fillRule="evenodd"
        d="M3,50 A47,47 0 0,1 97,50 A47,47 0 0,1 3,50Z
           M18,50 A32,32 0 0,1 82,50 A32,32 0 0,1 18,50Z"
      />
      {/* Diagonal lightning bolt — upper-right to lower-left, wide Z-shape */}
      <path d="M80,3 L52,46 L68,46 L20,97 L48,54 L32,54Z"/>
    </svg>
  );
}

/**
 * Carpenter — claw hammer (upper-right head, lower-left handle) crossed with nail (upper-left head, lower-right tip)
 */
export function CarpenterIcon({ size = 44, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className={className}>
      {/* Nail — round head at upper-left, tapered point at lower-right */}
      <ellipse cx="13" cy="13" rx="12" ry="7" transform="rotate(-45 13 13)"/>
      <path d="M18,5 L95,82 L91,87 L13,9Z"/>
      <polygon points="91,87 100,96 93,100"/>
      {/* Hammer handle — from lower-left to upper-right where head sits */}
      <path d="M4,96 L66,34 L72,40 L10,100Z"/>
      {/* Claw hammer head — face on right, two-prong claw on left */}
      <path d="M56,10 L98,10 L98,34 L82,34 L82,24 L72,32 L62,22 L72,14 L56,14Z"/>
    </svg>
  );
}

/**
 * Painter — spatula (left) + large bristle brush (centre) + small brushes (right) + roller (far right) + ribbon banner (bottom)
 */
export function PainterIcon({ size = 44, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className={className}>
      {/* Spatula / palette knife — left */}
      <path d="M10,2 L22,2 L28,8 L18,26 L14,26 L4,8Z"/>
      <path d="M14,26 L18,26 L20,54 L12,54Z"/>

      {/* Large paintbrush — centre: wide bristle fan → ferrule band → handle */}
      <path d="M50,2 Q34,4 31,20 L39,24 Q42,10 50,10 Q58,10 61,24 L69,20 Q66,4 50,2Z"/>
      <rect x="39" y="24" width="22" height="9" rx="2"/>
      <rect x="43" y="33" width="14" height="30" rx="3"/>

      {/* Small detail brushes — right cluster */}
      <path d="M70,8 Q68,2 72,2 Q76,2 74,8 L74,40 L70,40Z"/>
      <path d="M78,12 Q76,4 80,4 Q84,4 82,12 L82,44 L78,44Z"/>

      {/* Paint roller — far right: cylindrical body + L-frame */}
      <rect x="84" y="4" width="14" height="28" rx="6"/>
      <rect x="90" y="32" width="4" height="18" rx="2"/>
      <rect x="84" y="48" width="16" height="5" rx="2"/>

      {/* Ribbon banner — full-width at bottom with V-fold ends */}
      <path d="M0,62 L100,62 L94,74 L100,86 L0,86 L6,74Z"/>
    </svg>
  );
}

/**
 * Mason — masonic square-and-compass: circle ring at top, two thick compass legs with diamond tips, bold V-square in front
 */
export function MasonIcon({ size = 44, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="currentColor" className={className}>
      {/* Circle ring at top — evenodd gives the white inner circle */}
      <path
        fillRule="evenodd"
        d="M38,14 A12,12 0 0,1 62,14 A12,12 0 0,1 38,14Z
           M44,14 A6,6 0 0,1 56,14 A6,6 0 0,1 44,14Z"
      />

      {/* Left compass leg — thick tapered from circle to lower-left */}
      <path d="M46,24 L8,82 L18,88 L50,30Z"/>
      {/* Left diamond tip */}
      <polygon points="4,78 16,68 24,82 12,92"/>

      {/* Right compass leg */}
      <path d="M54,24 L92,82 L82,88 L50,30Z"/>
      {/* Right diamond tip */}
      <polygon points="96,78 84,68 76,82 88,92"/>

      {/* Mason's square — bold V/chevron shape in the lower centre */}
      <path d="M18,54 L32,54 L50,82 L68,54 L82,54 L82,64 L50,98 L18,64Z"/>
    </svg>
  );
}
