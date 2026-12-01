import React from 'react';
import { motion } from 'framer-motion';

export const RedThreadHeroArt: React.FC = () => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle parchment & pale sage atmospheric wash */}
      <div className="absolute -top-32 right-[-8%] h-[460px] w-[460px] rounded-full bg-[#DCE4D8]/55 blur-3xl" />
      <div className="absolute bottom-[-140px] left-[-6%] h-[380px] w-[380px] rounded-full bg-[#EDE4D5]/80 blur-3xl" />

      {/* Organic curved terracotta thread spanning the hero */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-80"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="terracottaThreadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B68B53" stopOpacity="0.2" />
            <stop offset="30%" stopColor="#C66B58" stopOpacity="0.82" />
            <stop offset="70%" stopColor="#C66B58" stopOpacity="0.75" />
            <stop offset="100%" stopColor="#B68B53" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Faint cartographic contour line */}
        <motion.path
          d="M -60 510 C 240 310, 480 610, 780 370 C 1060 150, 1230 480, 1500 260"
          fill="none"
          stroke="#D9CBB7"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ duration: 1.6 }}
        />

        {/* Aged terracotta thread */}
        <motion.path
          d="M -40 270 C 220 490, 490 160, 760 390 C 980 560, 1220 210, 1500 410"
          fill="none"
          stroke="url(#terracottaThreadGrad)"
          strokeWidth="2.2"
          pathLength={1}
          strokeDasharray="1"
          initial={{ strokeDashoffset: 1, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 2.5, ease: 'easeOut' }}
        />
      </svg>
    </div>
  );
};

/**
 * Vintage cartography & travel-journal map plate for the split hero composition.
 */
export const VintageMapHeroPlate: React.FC = () => {
  const waypoints = [
    { x: 22, y: 66, city: 'New Delhi', year: '2019', note: 'North Campus · 28.68°N' },
    { x: 50, y: 36, city: 'Jaipur', year: '2021', note: 'C-Scheme · 26.91°N', crossing: true },
    { x: 74, y: 54, city: 'Chandigarh', year: '2022', note: 'Sector 17 · 30.73°N' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.15 }}
      className="relative overflow-hidden rounded-3xl border border-[#D9CBB7] bg-[#EDE4D5] p-5 sm:p-6 shadow-editorial"
    >
      {/* Journal paper frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#D9CBB7] bg-[#F5F0E6]">
        {/* Cartographic latitude/longitude grid */}
        <svg viewBox="0 0 480 360" className="h-full w-full">
          {/* Fine graticule lines */}
          {[60, 120, 180, 240, 300].map((y) => (
            <line
              key={`h-${y}`}
              x1="0"
              y1={y}
              x2="480"
              y2={y}
              stroke="#D9CBB7"
              strokeWidth="0.7"
              strokeDasharray="3 4"
            />
          ))}
          {[80, 160, 240, 320, 400].map((x) => (
            <line
              key={`v-${x}`}
              x1={x}
              y1="0"
              x2={x}
              y2="360"
              stroke="#D9CBB7"
              strokeWidth="0.7"
              strokeDasharray="3 4"
            />
          ))}

          {/* Topographic landmass contours */}
          <path
            d="M 40 280 Q 110 210 190 230 T 330 160 T 450 210"
            fill="none"
            stroke="#DCE4D8"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 60 110 Q 170 70 260 130 T 420 95"
            fill="none"
            stroke="#EDE4D5"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Compass rose in antique gold */}
          <g transform="translate(415, 58)" opacity="0.85">
            <circle cx="0" cy="0" r="22" fill="none" stroke="#B68B53" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="15" fill="none" stroke="#D9CBB7" strokeWidth="0.8" />
            <path d="M 0 -24 L 4 -4 L 24 0 L 4 4 L 0 24 L -4 4 L -24 0 L -4 -4 Z" fill="#B68B53" opacity="0.35" />
            <path d="M 0 -24 L 3 0 L 0 24 L -3 0 Z" fill="#263D32" opacity="0.65" />
            <text
              x="0"
              y="-27"
              textAnchor="middle"
              fontSize="8"
              fontWeight="700"
              fill="#263D32"
            >
              N
            </text>
          </g>

          {/* Person A subtle forest-green dashed route */}
          <path
            d="M 105 238 C 165 185, 195 140, 240 130 C 295 118, 325 182, 355 194"
            fill="none"
            stroke="#263D32"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            opacity="0.65"
          />

          {/* Curved Terracotta Red Thread linking crossing */}
          <motion.path
            d="M 105 238 C 150 270, 200 165, 240 130 C 285 92, 315 220, 355 194"
            fill="none"
            stroke="#C66B58"
            strokeWidth="2.6"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={{ strokeDashoffset: 1 }}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: 2.1, ease: 'easeInOut' }}
          />
        </svg>

        {/* Waypoint pins overlaid */}
        {waypoints.map((wp, idx) => (
          <motion.div
            key={wp.city}
            style={{ left: `${wp.x}%`, top: `${wp.y}%` }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + idx * 0.25 }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <div className="flex flex-col items-center">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#F5F0E6] shadow-sm ${
                  wp.crossing
                    ? 'bg-[#C66B58] ring-4 ring-[#B68B53]/25'
                    : 'bg-[#263D32]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-[#B68B53]" />
              </div>
              <div className="mt-1.5 whitespace-nowrap rounded-lg border border-[#D9CBB7] bg-[#F5F0E6]/95 px-2.5 py-1 text-center shadow-sm">
                <p className="font-serif text-[11px] font-semibold text-[#263D32] leading-tight">
                  {wp.city} · <span className="text-[#B68B53]">{wp.year}</span>
                </p>
                <p className="text-[9px] text-[#6E6A60]">{wp.note}</p>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Plate caption in bottom-left */}
        <div className="absolute bottom-3 left-3 rounded-xl border border-[#D9CBB7] bg-[#F5F0E6]/92 px-3 py-1.5 text-[11px] text-[#30302D]">
          <span className="font-semibold text-[#263D32]">Atlas Plate I</span> ·{' '}
          <span className="text-[#C66B58]">Possible Crossing Detected</span>
        </div>
      </div>

      {/* Journal footer strip */}
      <div className="mt-3.5 flex items-center justify-between px-1 text-xs text-[#6E6A60]">
        <span className="font-serif italic text-[#263D32]">
          &ldquo;Two paths converged 300 m apart.&rdquo;
        </span>
        <span className="text-[11px] font-medium text-[#B68B53]">
          26.91° N, 75.78° E
        </span>
      </div>
    </motion.div>
  );
};
