"use client";

import { useEffect, useRef, useState } from "react";
import { STATUS_LABEL, type Prospect, type ProspectStatus } from "@/lib/prospects";

const PIN: Record<ProspectStatus, string> = {
  not_contacted: "#6b7c8d",
  contacted: "#c4a25a",
  onboarded: "#2f6b3f",
  declined: "#6e2a1f",
};

const CX = 320;
const CY = 250;
const MAP_PAD = 28;

function scaleFor(radius: number) {
  return (Math.min(CX, CY) - MAP_PAD) / radius;
}

export function ProspectMap({
  prospects,
  radius,
  selectedId,
  onSelect,
}: {
  prospects: Prospect[];
  radius: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hitRadius, setHitRadius] = useState(24);
  const px = scaleFor(radius);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () => {
      const width = svg.getBoundingClientRect().width || 640;
      setHitRadius(Math.max(24, (24 * 640) / width));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);
  const ring = radius * px;
  const xy = (east: number, north: number) => ({ x: CX + east * px, y: CY - north * px });

  function selectNearestPin(clientX: number, clientY: number) {
    const svg = svgRef.current;
    if (!svg) return;
    let bestId: string | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const prospect of prospects) {
      const pin = svg.querySelector<SVGGraphicsElement>(`[data-prospect-id="${CSS.escape(prospect.id)}"] .a-pmap-hit`);
      if (!pin) continue;
      const rect = pin.getBoundingClientRect();
      const hit = Math.max(rect.width, rect.height) / 2;
      const dist = Math.hypot(clientX - (rect.left + rect.width / 2), clientY - (rect.top + rect.height / 2));
      if (dist <= hit && dist < bestDist) {
        bestDist = dist;
        bestId = prospect.id;
      }
    }
    if (bestId) onSelect(bestId);
  }

  return (
    <div className="a-pmap">
      <svg
        ref={svgRef}
        viewBox="0 0 640 500"
        role="img"
        aria-label={`Fictional Riverside High map, ${radius} mile radius`}
        onClick={(event) => selectNearestPin(event.clientX, event.clientY)}
      >
        <rect width="640" height="500" fill="#e7efe4" />
        <path d="M0 360 C 120 330, 180 390, 280 350 S 460 300, 640 340 L 640 500 L 0 500 Z" fill="#d5e4d8" />
        <path d="M40 80 C 160 40, 240 120, 360 70 S 540 40, 640 90 L 640 0 L 0 0 Z" fill="#dce8d6" />
        <path d="M0 210 C 140 190, 220 250, 340 220 S 520 180, 640 230" fill="none" stroke="#c5d0c0" strokeWidth="18" />
        <path d="M90 0 C 110 140, 80 260, 130 500" fill="none" stroke="#c5d0c0" strokeWidth="14" />
        <path d="M0 300 H 640" fill="none" stroke="#efe8d4" strokeWidth="10" />
        <path d="M320 0 V 500" fill="none" stroke="#efe8d4" strokeWidth="10" />
        <path d="M0 140 H 640" fill="none" stroke="#e4dcc6" strokeWidth="6" />
        <path d="M180 0 V 500" fill="none" stroke="#e4dcc6" strokeWidth="6" />
        <path d="M470 0 V 500" fill="none" stroke="#e4dcc6" strokeWidth="6" />
        <ellipse cx="500" cy="390" rx="70" ry="28" fill="#b9d0de" opacity="0.85" />
        <text className="a-pmap-label" x="500" y="394" textAnchor="middle" fontSize="11" fill="#0B1220">
          Sample creek
        </text>

        {[1, 3, 5, 10]
          .filter((m) => m <= radius)
          .map((m) => (
            <circle
              key={m}
              cx={CX}
              cy={CY}
              r={m * px}
              fill="none"
              stroke={m === radius ? "var(--brand-primary)" : "color-mix(in srgb, var(--brand-primary) 18%, transparent)"}
              strokeWidth={m === radius ? 2.4 : 1}
              strokeDasharray={m === radius ? undefined : "4 5"}
            />
          ))}
        <circle cx={CX} cy={CY} r={ring} fill="color-mix(in srgb, var(--brand-accent) 12%, transparent)" stroke="var(--brand-accent)" strokeWidth="2" />

        <g transform={`translate(${CX} ${CY})`}>
          <circle r="16" fill="var(--brand-primary)" stroke="var(--brand-accent)" strokeWidth="3" />
          <text className="a-pmap-pin-label" y="4" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--on-primary)">
            RH
          </text>
        </g>

        {prospects.map((p) => {
          const { x, y } = xy(p.east, p.north);
          const selected = p.id === selectedId;
          return (
            <g
              key={p.id}
              data-prospect-id={p.id}
              role="button"
              tabIndex={0}
              aria-label={`${p.name}, ${STATUS_LABEL[p.status]}, ${p.distance_miles} miles`}
              aria-pressed={selected}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(p.id);
                }
              }}
            >
              <circle className="a-pmap-hit" cx={x} cy={y} r={hitRadius} fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={selected ? 13 : 10}
                fill={PIN[p.status]}
                stroke={selected ? "#0b1220" : "#fff"}
                strokeWidth={selected ? 3 : 2}
                className="a-pmap-pin"
              />
            </g>
          );
        })}

        <g pointerEvents="none">
          <circle cx={CX} cy={CY} r="16" fill="var(--brand-primary)" stroke="var(--brand-accent)" strokeWidth="3" />
          <text className="a-pmap-pin-label" x={CX} y={CY + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--on-primary)">
            RH
          </text>
          <rect x="14" y="14" width="132" height="26" rx="13" fill="#f6f5ee" stroke="var(--brand-primary)" strokeWidth="1.2" />
          <text className="a-pmap-chip" x="80" y="32" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0B1220">
            Riverside High
          </text>
        </g>
      </svg>
      <ul className="a-pmap-legend">
        {(Object.keys(STATUS_LABEL) as ProspectStatus[]).map((status) => (
          <li key={status}>
            <i style={{ background: PIN[status] }} />
            {STATUS_LABEL[status]}
          </li>
        ))}
        <li>
          <i className="school" />
          School pin
        </li>
      </ul>
    </div>
  );
}
