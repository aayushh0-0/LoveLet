import * as React from 'react';

interface GardenFoliageProps {
  layer?: 'back' | 'front';
}

const GardenFoliage: React.FC<GardenFoliageProps> = ({ layer = 'back' }) => (
  <svg
    data-testid={layer === 'back' ? 'garden-foliage' : undefined}
    className={layer === 'front' ? 'garden-foliage garden-foliage-front' : 'garden-foliage'}
    viewBox="0 0 400 260"
    preserveAspectRatio="xMidYMax meet"
    aria-hidden="true"
  >
    <g className="garden-foliage-cluster">
      {layer === 'back' ? (
        <>
          <path d="M92 250 C48 236 18 198 22 154 C58 168 86 204 92 250 Z" fill="#23956C" />
          <path d="M308 250 C352 234 382 196 376 152 C340 166 312 202 308 250 Z" fill="#2A9A70" />
          <path d="M118 252 C78 220 64 176 78 138 C116 158 132 202 118 252 Z" fill="#27A874" />
          <path d="M282 252 C322 218 336 174 320 136 C282 156 266 200 282 252 Z" fill="#2BB57A" />
          <path d="M152 254 C124 214 128 168 154 136 C176 168 172 214 152 254 Z" fill="#1F8A70" />
          <path d="M248 254 C276 212 272 166 246 134 C224 166 228 212 248 254 Z" fill="#23956C" />
          <path d="M188 256 C174 214 180 172 200 146 C214 174 210 216 188 256 Z" fill="#2A9A70" />
          <path d="M212 256 C226 212 220 170 200 144 C186 172 190 214 212 256 Z" fill="#27A874" />
          <path
            d="M40 196 C34 176 38 158 50 146"
            fill="none"
            stroke="rgba(196,255,236,0.5)"
            strokeWidth="1.35"
          />
          <path
            d="M360 194 C366 174 362 156 348 144"
            fill="none"
            stroke="rgba(196,255,236,0.46)"
            strokeWidth="1.35"
          />
          <path
            d="M96 188 C90 166 94 146 106 132"
            fill="none"
            stroke="rgba(165,243,252,0.4)"
            strokeWidth="1.2"
          />
          <path
            d="M304 186 C310 164 306 144 292 130"
            fill="none"
            stroke="rgba(165,243,252,0.38)"
            strokeWidth="1.2"
          />
          <circle cx="48" cy="176" r="2.3" fill="rgba(232,255,255,0.62)" />
          <circle cx="352" cy="172" r="2.2" fill="rgba(232,255,255,0.56)" />
        </>
      ) : (
        <>
          <path d="M108 256 C68 244 46 214 54 184 C88 196 106 224 108 256 Z" fill="#2A9A70" />
          <path d="M292 256 C332 242 354 212 344 182 C310 194 292 222 292 256 Z" fill="#2BB57A" />
          <path d="M146 258 C118 242 108 214 120 192 C146 202 156 228 146 258 Z" fill="#23956C" />
          <path d="M254 258 C282 240 292 212 278 190 C252 200 242 226 254 258 Z" fill="#27A874" />
          <path d="M184 258 C170 236 174 212 188 198 C198 214 194 238 184 258 Z" fill="#34D399" />
          <path d="M216 258 C230 234 226 210 212 196 C202 212 206 236 216 258 Z" fill="#2A9A70" />
          <circle cx="78" cy="220" r="1.9" fill="rgba(232,255,255,0.5)" />
          <circle cx="322" cy="218" r="1.9" fill="rgba(232,255,255,0.46)" />
        </>
      )}
    </g>
  </svg>
);

export default GardenFoliage;
