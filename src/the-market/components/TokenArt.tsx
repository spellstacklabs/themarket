import React from 'react';
import { TokenId } from '../types/game';

interface TokenArtProps {
  token: TokenId;
  color: string;
  size?: number;
  className?: string;
}

/**
 * Illustrated cartoon-tabletop player tokens rendered as crisp inline SVGs.
 * Each token sits on a circular enamel game piece base tinted with the player's chosen color.
 */
export const TokenArt: React.FC<TokenArtProps> = ({
  token,
  color,
  size = 44,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Enamel board-game pawn disc shadow & rim */}
      <circle cx="32" cy="34" r="27" fill="rgba(18,10,5,0.38)" />
      <circle cx="32" cy="31" r="27" fill={color} stroke="#241710" strokeWidth="3" />
      <circle cx="32" cy="31" r="22.5" fill="#FFFDF6" stroke="#241710" strokeWidth="1.5" strokeOpacity="0.2" />

      {token === 'honey_jar' && (
        <g>
          {/* Lid */}
          <rect x="21" y="13" width="22" height="6" rx="2.5" fill="#B86B14" stroke="#241710" strokeWidth="2.2" />
          <rect x="24" y="19" width="16" height="3" fill="#E39B2B" stroke="#241710" strokeWidth="1.8" />
          {/* Glass Jar */}
          <path
            d="M21 22 H43 C46 25 46 43 42 48 H22 C18 43 18 25 21 22 Z"
            fill="#F6B819"
            stroke="#241710"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Honey drip */}
          <path d="M23 22 C23 27 27 29 27 24 C27 28 31 30 31 23" fill="#FFD858" />
          {/* Label */}
          <rect x="23" y="30" width="18" height="11" rx="2" fill="#FFF6DC" stroke="#241710" strokeWidth="1.8" />
          <circle cx="32" cy="35.5" r="3" fill="#E59819" />
          <path d="M30 35.5 H34" stroke="#241710" strokeWidth="1.4" />
        </g>
      )}

      {token === 'bumblebee' && (
        <g>
          {/* Wings */}
          <ellipse cx="26" cy="21" rx="7" ry="5" transform="rotate(-22 26 21)" fill="#DFF4FF" stroke="#241710" strokeWidth="2" />
          <ellipse cx="38" cy="21" rx="7" ry="5" transform="rotate(22 38 21)" fill="#DFF4FF" stroke="#241710" strokeWidth="2" />
          {/* Body */}
          <ellipse cx="32" cy="35" rx="14" ry="11" fill="#F6C31B" stroke="#241710" strokeWidth="2.4" />
          {/* Stripes */}
          <path d="M26 25.5 V44.5 M33 24.5 V45.5 M39 27 V43" stroke="#241710" strokeWidth="3.2" strokeLinecap="round" />
          {/* Face */}
          <circle cx="22" cy="33" r="2" fill="#241710" />
          <path d="M19 37 Q22 40 25 37" stroke="#241710" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          {/* Antennae */}
          <path d="M21 26 Q18 20 15 21 M25 25 Q24 19 21 19" stroke="#241710" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {token === 'red_tractor' && (
        <g>
          {/* Exhaust pipe */}
          <path d="M40 24 V16 L43 14" stroke="#241710" strokeWidth="2.4" strokeLinecap="round" />
          {/* Cab */}
          <rect x="19" y="18" width="14" height="13" rx="2" fill="#C73A2B" stroke="#241710" strokeWidth="2.2" />
          <rect x="22" y="20.5" width="8" height="7" rx="1" fill="#CBEAFF" stroke="#241710" strokeWidth="1.5" />
          {/* Hood */}
          <path d="M33 25 H46 C48 25 49 27 49 30 V37 H18 V31 H33 Z" fill="#DC4433" stroke="#241710" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Big Rear Wheel */}
          <circle cx="24" cy="40" r="8.5" fill="#2D2623" stroke="#241710" strokeWidth="2.2" />
          <circle cx="24" cy="40" r="3.5" fill="#F2C12E" stroke="#241710" strokeWidth="1.5" />
          {/* Front Wheel */}
          <circle cx="44" cy="42" r="5.5" fill="#2D2623" stroke="#241710" strokeWidth="2" />
          <circle cx="44" cy="42" r="2.2" fill="#F2C12E" />
        </g>
      )}

      {token === 'market_tent' && (
        <g>
          {/* Legs */}
          <path d="M18 31 V47 M46 31 V47" stroke="#241710" strokeWidth="2.6" strokeLinecap="round" />
          {/* Counter table */}
          <rect x="19" y="38" width="26" height="9" rx="1.5" fill="#D28E43" stroke="#241710" strokeWidth="2" />
          {/* Striped Canopy */}
          <path d="M13 31 L32 14 L51 31 Z" fill="#C73A2B" stroke="#241710" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M23 31 L32 14 L41 31 Z" fill="#FFFDF6" stroke="#241710" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Scalloped valance */}
          <rect x="14" y="29" width="36" height="5" rx="1.5" fill="#1E6B42" stroke="#241710" strokeWidth="2" />
          {/* Little jars on table */}
          <rect x="24" y="34" width="5" height="4.5" rx="1" fill="#F6B819" stroke="#241710" strokeWidth="1.3" />
          <rect x="31" y="34" width="5" height="4.5" rx="1" fill="#F6B819" stroke="#241710" strokeWidth="1.3" />
          <rect x="38" y="34" width="5" height="4.5" rx="1" fill="#E15A38" stroke="#241710" strokeWidth="1.3" />
        </g>
      )}

      {token === 'delivery_truck' && (
        <g>
          {/* Cargo box */}
          <rect x="14" y="21" width="24" height="18" rx="2.5" fill="#3B82F6" stroke="#241710" strokeWidth="2.2" />
          <path d="M18 28 H34 M18 33 H29" stroke="#FFFDF6" strokeWidth="2" strokeLinecap="round" />
          {/* Cab */}
          <path d="M38 25 H46 L50 31 V39 H38 Z" fill="#60A5FA" stroke="#241710" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M40.5 27.5 H45 L47.5 31.5 H40.5 Z" fill="#E0F2FE" stroke="#241710" strokeWidth="1.4" />
          {/* Wheels */}
          <circle cx="22" cy="41" r="5" fill="#2D2623" stroke="#241710" strokeWidth="2" />
          <circle cx="22" cy="41" r="1.8" fill="#E5E7EB" />
          <circle cx="43" cy="41" r="5" fill="#2D2623" stroke="#241710" strokeWidth="2" />
          <circle cx="43" cy="41" r="1.8" fill="#E5E7EB" />
        </g>
      )}

      {token === 'sunflower' && (
        <g>
          {/* Stem */}
          <path d="M32 39 V50" stroke="#1E6B42" strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="26" cy="46" rx="5" ry="2.6" transform="rotate(-25 26 46)" fill="#2D8A56" stroke="#241710" strokeWidth="1.5" />
          {/* Petals */}
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="4"
              ry="7.5"
              fill="#F7C21B"
              stroke="#241710"
              strokeWidth="1.7"
              transform={`rotate(${deg} 32 29)`}
            />
          ))}
          {/* Seed center */}
          <circle cx="32" cy="29" r="8.5" fill="#5A3318" stroke="#241710" strokeWidth="2.2" />
          <circle cx="29.5" cy="27.5" r="1.2" fill="#F2B705" />
          <circle cx="34.5" cy="27.5" r="1.2" fill="#F2B705" />
          <circle cx="32" cy="31.5" r="1.2" fill="#F2B705" />
        </g>
      )}
    </svg>
  );
};

interface BoothIllustrationProps {
  level: 1 | 2 | 3 | 4;
  accentColor?: string;
  className?: string;
}

/**
 * Visual booth upgrade progression artwork (Levels 1 through 4).
 */
export const BoothIllustration: React.FC<BoothIllustrationProps> = ({
  level,
  accentColor = '#1E6B42',
  className = 'w-full h-24',
}) => {
  return (
    <svg
      viewBox="0 0 220 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={`Booth Level ${level}`}
    >
      {/* Cobblestone ground shadow */}
      <ellipse cx="110" cy="99" rx="88" ry="7" fill="#D8C5A8" />

      {/* Level 4 Deluxe Banners & Sunflowers */}
      {level === 4 && (
        <g>
          <path d="M22 30 Q110 10 198 30" stroke="#F2B705" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="26" cy="84" r="9" fill="#F6C31B" stroke="#241710" strokeWidth="1.8" />
          <circle cx="26" cy="84" r="4" fill="#5C3216" />
          <circle cx="194" cy="84" r="9" fill="#F6C31B" stroke="#241710" strokeWidth="1.8" />
          <circle cx="194" cy="84" r="4" fill="#5C3216" />
        </g>
      )}

      {/* Canopy / Tent Structure (Levels 2, 3, 4) */}
      {level >= 2 && (
        <g>
          {/* Tent poles */}
          <rect x="38" y="34" width="5" height="62" fill="#4B382A" stroke="#241710" strokeWidth="1.8" />
          <rect x="177" y="34" width="5" height="62" fill="#4B382A" stroke="#241710" strokeWidth="1.8" />
          {/* Roof */}
          <path
            d="M28 38 L110 10 L192 38 Z"
            fill={level === 4 ? '#C73A2B' : level === 3 ? '#D98A16' : accentColor}
            stroke="#241710"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M58 38 L110 10 L162 38 Z" fill="#FFFDF6" stroke="#241710" strokeWidth="1.6" />
          <path
            d="M84 38 L110 10 L136 38 Z"
            fill={level === 4 ? '#F2B705' : level === 3 ? '#C73A2B' : accentColor}
            stroke="#241710"
            strokeWidth="1.6"
          />
          {/* Valance / Header Sign */}
          <rect x="32" y="36" width="156" height="14" rx="3" fill="#FFF6DC" stroke="#241710" strokeWidth="2" />
          <text
            x="110"
            y="46.5"
            textAnchor="middle"
            fill="#241710"
            fontSize="9.5"
            fontWeight="800"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {level === 4
              ? 'DELUXE MARKET BOOTH'
              : level === 3
              ? 'PREMIUM DISPLAY'
              : 'MARKET TENT'}
          </text>
        </g>
      )}

      {/* Level 3 & 4 Wooden Back Display Shelves */}
      {level >= 3 && (
        <g>
          <rect x="52" y="52" width="116" height="20" rx="2" fill="#C88D48" stroke="#241710" strokeWidth="1.8" />
          <line x1="52" y1="62" x2="168" y2="62" stroke="#241710" strokeWidth="1.5" />
          {[62, 76, 90, 104, 118, 132, 146].map((x) => (
            <rect
              key={x}
              x={x}
              y="54.5"
              width="7"
              height="6.5"
              rx="1.5"
              fill={x % 28 === 6 ? '#C73A2B' : '#F6B819'}
              stroke="#241710"
              strokeWidth="1.2"
            />
          ))}
        </g>
      )}

      {/* Table Base (All Levels) */}
      {level === 1 ? (
        <g>
          {/* Folding Table Legs */}
          <line x1="60" y1="74" x2="52" y2="97" stroke="#5A4A3E" strokeWidth="3" strokeLinecap="round" />
          <line x1="160" y1="74" x2="168" y2="97" stroke="#5A4A3E" strokeWidth="3" strokeLinecap="round" />
          {/* Table Top */}
          <rect x="50" y="68" width="120" height="8" rx="2" fill="#E8DCC6" stroke="#241710" strokeWidth="2" />
          {/* Hand-lettered poster sign */}
          <rect x="76" y="76" width="68" height="17" rx="2" fill="#FFFDF6" stroke="#241710" strokeWidth="1.6" />
          <text
            x="110"
            y="88"
            textAnchor="middle"
            fill="#241710"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            LOCAL HONEY
          </text>
        </g>
      ) : (
        <g>
          {/* Dressed Market Counter */}
          <rect
            x="44"
            y="70"
            width="132"
            height="27"
            rx="3"
            fill={level === 4 ? '#9D5D24' : '#C88D48'}
            stroke="#241710"
            strokeWidth="2.2"
          />
          <rect x="40" y="66" width="140" height="7" rx="2" fill="#F2D7A7" stroke="#241710" strokeWidth="2" />
          {level >= 3 && (
            <rect x="74" y="76" width="72" height="16" rx="2" fill="#241710" />
          )}
          {level >= 3 && (
            <text
              x="110"
              y="87"
              textAnchor="middle"
              fill="#F6C31B"
              fontSize="8"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              FRESH &amp; LOCAL
            </text>
          )}
        </g>
      )}

      {/* Honey Jars on Table */}
      {(level === 1 ? [74, 92, 110, 128] : [58, 74, 90, 106, 122, 138, 152]).map((x, idx) => (
        <g key={x}>
          <rect
            x={x}
            y={level === 1 ? 56 : 55}
            width="10"
            height="11"
            rx="2.5"
            fill={idx % 3 === 1 ? '#D64531' : idx % 2 === 0 ? '#F6B819' : '#E7C26A'}
            stroke="#241710"
            strokeWidth="1.5"
          />
          <rect x={x + 1.5} y={level === 1 ? 54 : 53} width="7" height="3" rx="1" fill="#9E5A28" stroke="#241710" strokeWidth="1.1" />
        </g>
      ))}
    </svg>
  );
};

