import React from "react";

export const CardingMachine: React.FC = () => {
  return (
    <div
      className="h-full w-full p-6 auth-illustration-bg pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 400"
        className="w-full h-full machine-shadow"
        role="img"
        focusable="false"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id="beltClip">
            <rect x="80" y="240" width="440" height="50" rx="25" />
          </clipPath>
          <linearGradient id="rollGrad" x1="0" x2="1">
            <stop offset="0%" stopColor="hsl(var(--welcome-primary))" />
            <stop offset="100%" stopColor="hsl(var(--welcome-primary-hover))" />
          </linearGradient>
        </defs>

        {/* Base panel */}
        <rect x="40" y="60" width="520" height="280" rx="24" className="machine-accent" />

        {/* Conveyor belt */}
        <g clipPath="url(#beltClip)">
          <rect x="80" y="240" width="440" height="50" rx="25" fill="hsl(var(--welcome-card))" />
          {/* moving stripes */}
          <g>
            {Array.from({ length: 20 }).map((_, i) => (
              <rect
                key={i}
                x={-200 + i * 60}
                y={240}
                width={30}
                height={50}
                fill="hsl(var(--welcome-primary)/0.2)"
              >
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="0 0"
                  to="480 0"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </rect>
            ))}
          </g>
        </g>

        {/* Left roller group */}
        <g transform="translate(170, 180)">
          <circle r="64" fill="url(#rollGrad)" />
          <circle r="64" fill="none" stroke="hsl(var(--welcome-primary)/0.25)" strokeWidth="10" />
          <g>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="-4"
                y="-62"
                width="8"
                height="20"
                fill="hsl(var(--welcome-card))"
                transform={`rotate(${(i * 360) / 12})`}
              />
            ))}
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="3s" repeatCount="indefinite" />
          </g>
        </g>

        {/* Right roller group */}
        <g transform="translate(430, 180)">
          <circle r="64" fill="url(#rollGrad)" />
          <circle r="64" fill="none" stroke="hsl(var(--welcome-primary)/0.25)" strokeWidth="10" />
          <g>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                x="-4"
                y="-62"
                width="8"
                height="20"
                fill="hsl(var(--welcome-card))"
                transform={`rotate(${(i * 360) / 12})`}
              />
            ))}
            <animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="3s" repeatCount="indefinite" />
          </g>
        </g>

        {/* Fiber path between rollers */}
        <path
          d="M230 180 C 260 140, 340 140, 370 180"
          fill="none"
          stroke="hsl(var(--welcome-primary))"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.6"
        >
          <animate attributeName="opacity" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite" />
        </path>

        {/* Small moving indicator */}
        <circle cx="300" cy="180" r="6" fill="hsl(var(--welcome-primary))">
          <animate attributeName="cx" values="260;340;260" dur="2.5s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  );
};
