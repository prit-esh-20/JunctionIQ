"use client";

import React from "react";
import type { VehicleCategory } from "@/simulation/types";

const VEHICLE_PAINT_HEX = [
  "#8DB9F0", // Powder Blue
  "#F5B69E", // Warm Sunset Peach
  "#F7F8FC", // Pearl White
  "#B9C2D4", // Cool Silver Slate
  "#6886AD", // Steel Blue
  "#49526E", // Slate Ink
  "#8097AE", // Muted Harbor
];

interface Vehicle2DProps {
  type: VehicleCategory;
  paintIndex: number;
  x: number;
  z: number;
  heading: number;
  braking?: boolean;
}

/**
 * Renders detailed top-down 2D SVG vehicle artwork in local coordinates where +Y points forward
 * (world +Z). World coordinates [-20, 20] map to SVG [0, 400] at 10 px per world unit.
 */
export function Vehicle2D({
  type,
  paintIndex,
  x,
  z,
  heading,
  braking = false,
}: Vehicle2DProps) {
  const cx = 200 + x * 10;
  const cy = 200 + z * 10;
  // Local artwork faces +Y (heading = 0 -> South). Rotating around Z in SVG uses -heading in deg.
  const angleDeg = (-heading * 180) / Math.PI;
  const paint = VEHICLE_PAINT_HEX[paintIndex % VEHICLE_PAINT_HEX.length];
  const tailFill = braking ? "#FF5C67" : "#D85C65";

  return (
    <g transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`}>
      {type === "sedan" && (
        <g>
          {/* 4 Wheels */}
          <rect x="-6.6" y="-9.5" width="2.2" height="4.4" rx="0.8" fill="#1F2233" />
          <rect x="4.4" y="-9.5" width="2.2" height="4.4" rx="0.8" fill="#1F2233" />
          <rect x="-6.6" y="5.1" width="2.2" height="4.4" rx="0.8" fill="#1F2233" />
          <rect x="4.4" y="5.1" width="2.2" height="4.4" rx="0.8" fill="#1F2233" />
          {/* Contoured sedan body */}
          <rect x="-5.6" y="-12.5" width="11.2" height="25" rx="3.4" fill={paint} stroke="#25283A" strokeWidth="0.7" />
          {/* Side mirrors */}
          <rect x="-6.7" y="2.2" width="1.3" height="2.2" rx="0.5" fill={paint} />
          <rect x="5.4" y="2.2" width="1.3" height="2.2" rx="0.5" fill={paint} />
          {/* Rear window & front windshield */}
          <path d="M -4 -8.2 L 4 -8.2 L 3.4 -4.5 L -3.4 -4.5 Z" fill="#2C354D" />
          <path d="M -4.2 1.8 L 4.2 1.8 L 3.5 6.4 L -3.5 6.4 Z" fill="#2C354D" />
          {/* Cabin roof */}
          <rect x="-3.7" y="-4.3" width="7.4" height="5.9" rx="1.4" fill={paint} stroke="#25283A" strokeOpacity="0.22" strokeWidth="0.5" />
          {/* Hood contour */}
          <path d="M -3.5 7.4 L -2.8 11.4 M 3.5 7.4 L 2.8 11.4" stroke="#25283A" strokeOpacity="0.22" strokeWidth="0.6" />
          {/* Headlights (+Y front) & Taillights (-Y rear) */}
          <rect x="-4.4" y="11.5" width="2.4" height="1.2" rx="0.5" fill="#FFF7D6" />
          <rect x="2.0" y="11.5" width="2.4" height="1.2" rx="0.5" fill="#FFF7D6" />
          <rect x="-4.4" y="-12.6" width="2.5" height="1.1" rx="0.4" fill={tailFill} />
          <rect x="1.9" y="-12.6" width="2.5" height="1.1" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "hatchback" && (
        <g>
          <rect x="-6.4" y="-8.2" width="2.1" height="4.1" rx="0.8" fill="#1F2233" />
          <rect x="4.3" y="-8.2" width="2.1" height="4.1" rx="0.8" fill="#1F2233" />
          <rect x="-6.4" y="4.1" width="2.1" height="4.1" rx="0.8" fill="#1F2233" />
          <rect x="4.3" y="4.1" width="2.1" height="4.1" rx="0.8" fill="#1F2233" />
          <rect x="-5.4" y="-11" width="10.8" height="22" rx="3.5" fill={paint} stroke="#25283A" strokeWidth="0.7" />
          <path d="M -3.8 -8.8 L 3.8 -8.8 L 3.4 -5.8 L -3.4 -5.8 Z" fill="#2C354D" />
          <path d="M -4 1.4 L 4 1.4 L 3.3 5.7 L -3.3 5.7 Z" fill="#2C354D" />
          <rect x="-3.6" y="-5.6" width="7.2" height="6.8" rx="1.2" fill={paint} stroke="#25283A" strokeOpacity="0.22" strokeWidth="0.5" />
          <rect x="-4.2" y="10.0" width="2.2" height="1.1" rx="0.4" fill="#FFF7D6" />
          <rect x="2.0" y="10.0" width="2.2" height="1.1" rx="0.4" fill="#FFF7D6" />
          <rect x="-4.2" y="-11.1" width="2.4" height="1.1" rx="0.4" fill={tailFill} />
          <rect x="1.8" y="-11.1" width="2.4" height="1.1" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "suv" && (
        <g>
          <rect x="-7.2" y="-10.2" width="2.4" height="4.8" rx="0.8" fill="#1F2233" />
          <rect x="4.8" y="-10.2" width="2.4" height="4.8" rx="0.8" fill="#1F2233" />
          <rect x="-7.2" y="5.4" width="2.4" height="4.8" rx="0.8" fill="#1F2233" />
          <rect x="4.8" y="5.4" width="2.4" height="4.8" rx="0.8" fill="#1F2233" />
          <rect x="-6.1" y="-13.6" width="12.2" height="27.2" rx="3.2" fill={paint} stroke="#25283A" strokeWidth="0.75" />
          <path d="M -4.5 -10.8 L 4.5 -10.8 L 4.0 -7.5 L -4.0 -7.5 Z" fill="#2C354D" />
          <path d="M -4.6 2.8 L 4.6 2.8 L 4.0 7.2 L -4.0 7.2 Z" fill="#2C354D" />
          <rect x="-4.3" y="-7.3" width="8.6" height="9.8" rx="1.4" fill={paint} stroke="#25283A" strokeOpacity="0.25" strokeWidth="0.5" />
          {/* Roof rails */}
          <line x1="-3.4" y1="-6.8" x2="-3.4" y2="1.6" stroke="#E9E8F8" strokeWidth="0.9" />
          <line x1="3.4" y1="-6.8" x2="3.4" y2="1.6" stroke="#E9E8F8" strokeWidth="0.9" />
          <rect x="-4.9" y="12.4" width="2.5" height="1.3" rx="0.4" fill="#FFF7D6" />
          <rect x="2.4" y="12.4" width="2.5" height="1.3" rx="0.4" fill="#FFF7D6" />
          <rect x="-4.9" y="-13.7" width="2.7" height="1.2" rx="0.4" fill={tailFill} />
          <rect x="2.2" y="-13.7" width="2.7" height="1.2" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "delivery_truck" && (
        <g>
          {/* 4 Heavy wheels */}
          <rect x="-7.4" y="-12.5" width="2.4" height="5.2" rx="0.8" fill="#1F2233" />
          <rect x="5.0" y="-12.5" width="2.4" height="5.2" rx="0.8" fill="#1F2233" />
          <rect x="-7.4" y="8.2" width="2.4" height="5.2" rx="0.8" fill="#1F2233" />
          <rect x="5.0" y="8.2" width="2.4" height="5.2" rx="0.8" fill="#1F2233" />
          {/* Cargo Box (-Y rear) */}
          <rect x="-6.4" y="-16.8" width="12.8" height="20.4" rx="1.6" fill="#F8F9FD" stroke="#25283A" strokeWidth="0.7" />
          <line x1="-6.0" y1="-10" x2="6.0" y2="-10" stroke="#DADBE8" strokeWidth="0.8" />
          <line x1="-6.0" y1="-3" x2="6.0" y2="-3" stroke="#DADBE8" strokeWidth="0.8" />
          {/* Forward Cab (+Y front) */}
          <rect x="-6.0" y="4.2" width="12.0" height="12.4" rx="2.6" fill={paint} stroke="#25283A" strokeWidth="0.7" />
          <path d="M -4.8 9.8 L 4.8 9.8 L 4.2 13.8 L -4.2 13.8 Z" fill="#2C354D" />
          <rect x="-4.8" y="15.5" width="2.4" height="1.2" rx="0.4" fill="#FFF7D6" />
          <rect x="2.4" y="15.5" width="2.4" height="1.2" rx="0.4" fill="#FFF7D6" />
          <rect x="-5.0" y="-16.9" width="2.8" height="1.2" rx="0.4" fill={tailFill} />
          <rect x="2.2" y="-16.9" width="2.8" height="1.2" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "cargo_truck" && (
        <g>
          {/* 6 Wheels (Front + Dual Rear) */}
          <rect x="-7.8" y="-17.5" width="2.4" height="5.0" rx="0.8" fill="#1F2233" />
          <rect x="5.4" y="-17.5" width="2.4" height="5.0" rx="0.8" fill="#1F2233" />
          <rect x="-7.8" y="-11.0" width="2.4" height="5.0" rx="0.8" fill="#1F2233" />
          <rect x="5.4" y="-11.0" width="2.4" height="5.0" rx="0.8" fill="#1F2233" />
          <rect x="-7.8" y="11.5" width="2.4" height="5.0" rx="0.8" fill="#1F2233" />
          <rect x="5.4" y="11.5" width="2.4" height="5.0" rx="0.8" fill="#1F2233" />
          {/* Long Cargo Trailer */}
          <rect x="-6.8" y="-21.0" width="13.6" height="27.2" rx="1.6" fill="#F8F9FD" stroke="#25283A" strokeWidth="0.75" />
          <rect x="-6.8" y="-21.0" width="13.6" height="3.0" rx="1" fill={paint} fillOpacity="0.85" />
          <line x1="-6.4" y1="-12" x2="6.4" y2="-12" stroke="#DADBE8" strokeWidth="0.8" />
          <line x1="-6.4" y1="-3" x2="6.4" y2="-3" stroke="#DADBE8" strokeWidth="0.8" />
          {/* Tractor Cab */}
          <rect x="-6.4" y="7.0" width="12.8" height="13.8" rx="2.6" fill={paint} stroke="#25283A" strokeWidth="0.75" />
          <path d="M -5.0 13.5 L 5.0 13.5 L 4.4 17.8 L -4.4 17.8 Z" fill="#2C354D" />
          <rect x="-5.2" y="19.6" width="2.6" height="1.3" rx="0.4" fill="#FFF7D6" />
          <rect x="2.6" y="19.6" width="2.6" height="1.3" rx="0.4" fill="#FFF7D6" />
          <rect x="-5.4" y="-21.2" width="2.9" height="1.3" rx="0.4" fill={tailFill} />
          <rect x="2.5" y="-21.2" width="2.9" height="1.3" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "bus" && (
        <g>
          {/* 4 Heavy Bus Wheels */}
          <rect x="-7.9" y="-16.0" width="2.3" height="5.4" rx="0.8" fill="#1F2233" />
          <rect x="5.6" y="-16.0" width="2.3" height="5.4" rx="0.8" fill="#1F2233" />
          <rect x="-7.9" y="11.2" width="2.3" height="5.4" rx="0.8" fill="#1F2233" />
          <rect x="5.6" y="11.2" width="2.3" height="5.4" rx="0.8" fill="#1F2233" />
          {/* Bus Body */}
          <rect x="-7.0" y="-23.0" width="14.0" height="46.0" rx="3.0" fill={paint} stroke="#25283A" strokeWidth="0.75" />
          {/* Panoramic front windshield & rear glass */}
          <rect x="-5.6" y="18.2" width="11.2" height="3.6" rx="1.2" fill="#2C354D" />
          <rect x="-5.2" y="-21.8" width="10.4" height="2.6" rx="1" fill="#2C354D" />
          {/* Side passenger window strips */}
          <rect x="-6.6" y="-16.5" width="1.2" height="32" rx="0.5" fill="#2C354D" />
          <rect x="5.4" y="-16.5" width="1.2" height="32" rx="0.5" fill="#2C354D" />
          {/* Roof HVAC unit */}
          <rect x="-3.8" y="-7.5" width="7.6" height="13.5" rx="1.6" fill="#F8F9FD" stroke="#DADBE8" strokeWidth="0.7" />
          <rect x="-5.4" y="21.8" width="2.6" height="1.3" rx="0.4" fill="#FFF7D6" />
          <rect x="2.8" y="21.8" width="2.6" height="1.3" rx="0.4" fill="#FFF7D6" />
          <rect x="-5.4" y="-23.2" width="2.8" height="1.3" rx="0.4" fill={tailFill} />
          <rect x="2.6" y="-23.2" width="2.8" height="1.3" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "motorcycle" && (
        <g>
          {/* Front & rear tires */}
          <rect x="-1.2" y="-7.0" width="2.4" height="4.2" rx="1.1" fill="#1F2233" />
          <rect x="-1.1" y="2.8" width="2.2" height="4.2" rx="1.1" fill="#1F2233" />
          {/* Frame, tank & seat */}
          <rect x="-1.5" y="-4.5" width="3.0" height="8.5" rx="1.4" fill={paint} stroke="#25283A" strokeWidth="0.6" />
          <rect x="-1.2" y="-4.2" width="2.4" height="4.2" rx="1" fill="#25283A" />
          {/* Handlebars */}
          <line x1="-3.4" y1="2.4" x2="3.4" y2="2.4" stroke="#25283A" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="0" cy="5.6" r="1.1" fill="#FFF7D6" />
          <rect x="-1.0" y="-7.0" width="2.0" height="0.9" rx="0.4" fill={tailFill} />
        </g>
      )}

      {type === "scooter" && (
        <g>
          <rect x="-1.1" y="-6.2" width="2.2" height="3.6" rx="1" fill="#1F2233" />
          <rect x="-1.0" y="2.6" width="2.0" height="3.6" rx="1" fill="#1F2233" />
          {/* Step-through body */}
          <rect x="-2.1" y="-4.8" width="4.2" height="9.4" rx="2.0" fill={paint} stroke="#25283A" strokeWidth="0.6" />
          <rect x="-1.5" y="-4.0" width="3.0" height="4.0" rx="1.2" fill="#25283A" />
          {/* Front windshield & handlebars */}
          <line x1="-2.9" y1="2.8" x2="2.9" y2="2.8" stroke="#25283A" strokeWidth="1.1" strokeLinecap="round" />
          <rect x="-1.6" y="3.2" width="3.2" height="1.1" rx="0.5" fill="#2C354D" />
          <circle cx="0" cy="5.2" r="1.0" fill="#FFF7D6" />
          <rect x="-1.1" y="-6.3" width="2.2" height="0.9" rx="0.4" fill={tailFill} />
        </g>
      )}
    </g>
  );
}
