import type { ComicPanel } from '../types/aura';

interface SampleComicArtProps {
  artId: NonNullable<ComicPanel['sampleArtId']>;
  title: string;
}

export function SampleComicArt({ artId, title }: SampleComicArtProps) {
  if (artId === 'attn_1') {
    return (
      <svg
        viewBox="0 0 360 220"
        className="h-full w-full object-cover"
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id="c1Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D1540" />
            <stop offset="100%" stopColor="#3B1D5E" />
          </linearGradient>
          <pattern id="c1Dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1.4" fill="#9D4EDD" opacity="0.28" />
          </pattern>
        </defs>
        <rect width="360" height="220" fill="url(#c1Bg)" />
        <rect width="360" height="220" fill="url(#c1Dots)" />
        <g transform="translate(22,30) rotate(-6)">
          <rect width="74" height="32" rx="7" fill="#FFD166" stroke="#090814" strokeWidth="3" />
          <text x="37" y="21" textAnchor="middle" fill="#090814" fontSize="13" fontWeight="800">WORD 1</text>
        </g>
        <g transform="translate(106,18) rotate(5)">
          <rect width="76" height="32" rx="7" fill="#72EFDD" stroke="#090814" strokeWidth="3" />
          <text x="38" y="21" textAnchor="middle" fill="#090814" fontSize="13" fontWeight="800">WORD 2</text>
        </g>
        <g transform="translate(202,28) rotate(-4)">
          <rect width="78" height="32" rx="7" fill="#FF5E7E" stroke="#090814" strokeWidth="3" />
          <text x="39" y="21" textAnchor="middle" fill="#090814" fontSize="13" fontWeight="800">WORD 3</text>
        </g>
        <g transform="translate(278,66) rotate(9)">
          <rect width="62" height="30" rx="7" fill="#C77DFF" stroke="#090814" strokeWidth="3" />
          <text x="31" y="20" textAnchor="middle" fill="#090814" fontSize="12" fontWeight="800">...99</text>
        </g>
        <path d="M55 72 L132 110 M144 58 L168 106 M236 68 L206 108" stroke="#F7F7FF" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.6" />
        {/* Student character */}
        <circle cx="180" cy="128" r="34" fill="#FFD6BA" stroke="#090814" strokeWidth="3.5" />
        <path d="M148 122 C152 90, 210 88, 213 122 C198 112, 166 112, 148 122 Z" fill="#1C1836" stroke="#090814" strokeWidth="3" />
        <circle cx="168" cy="128" r="4.2" fill="#090814" />
        <circle cx="192" cy="128" r="4.2" fill="#090814" />
        <path d="M168 145 Q180 137 192 145" fill="none" stroke="#090814" strokeWidth="3" strokeLinecap="round" />
        <path d="M134 220 C138 172, 222 172, 226 220 Z" fill="#00B4D8" stroke="#090814" strokeWidth="3.5" />
        <text x="234" y="114" fill="#FFD166" fontSize="22" fontWeight="900">?!</text>
      </svg>
    );
  }

  if (artId === 'attn_2') {
    return (
      <svg
        viewBox="0 0 360 220"
        className="h-full w-full object-cover"
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id="c2Bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0E2A47" />
            <stop offset="100%" stopColor="#1B1540" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#c2Bg)" />
        {/* Action burst lines */}
        <polygon points="180,10 198,90 280,26 218,108 350,110 218,128 286,204 196,144 180,218 164,144 74,204 142,128 10,110 142,108 80,26 162,90" fill="#00F5D4" opacity="0.14" />
        {/* Q hero */}
        <g transform="translate(46,72)">
          <circle cx="38" cy="36" r="28" fill="#9D4EDD" stroke="#090814" strokeWidth="4" />
          <text x="38" y="45" textAnchor="middle" fill="#F7F7FF" fontSize="28" fontWeight="900">Q</text>
          <rect x="6" y="72" width="64" height="54" rx="12" fill="#7B2CBF" stroke="#090814" strokeWidth="4" />
          <text x="38" y="102" textAnchor="middle" fill="#FFD166" fontSize="11" fontWeight="800">QUERY</text>
        </g>
        {/* K hero */}
        <g transform="translate(142,50)">
          <circle cx="38" cy="36" r="30" fill="#00F5D4" stroke="#090814" strokeWidth="4" />
          <text x="38" y="46" textAnchor="middle" fill="#090814" fontSize="29" fontWeight="900">K</text>
          <rect x="4" y="74" width="68" height="62" rx="12" fill="#00BFA6" stroke="#090814" strokeWidth="4" />
          <text x="38" y="108" textAnchor="middle" fill="#090814" fontSize="12" fontWeight="800">KEY</text>
        </g>
        {/* V hero */}
        <g transform="translate(238,72)">
          <circle cx="38" cy="36" r="28" fill="#FFD166" stroke="#090814" strokeWidth="4" />
          <text x="38" y="45" textAnchor="middle" fill="#090814" fontSize="28" fontWeight="900">V</text>
          <rect x="6" y="72" width="64" height="54" rx="12" fill="#FF9F1C" stroke="#090814" strokeWidth="4" />
          <text x="38" y="102" textAnchor="middle" fill="#090814" fontSize="11" fontWeight="800">VALUE</text>
        </g>
        <text x="180" y="30" textAnchor="middle" fill="#FFD166" fontSize="16" fontWeight="900" letterSpacing="2">SQUAD ASSEMBLE!</text>
      </svg>
    );
  }

  if (artId === 'attn_3') {
    return (
      <svg
        viewBox="0 0 360 220"
        className="h-full w-full object-cover"
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id="c3Bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#090814" />
            <stop offset="100%" stopColor="#122B3B" />
          </linearGradient>
          <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00F5D4" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#00F5D4" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="url(#c3Bg)" />
        {/* Spotlight cone */}
        <polygon points="82,56 296,86 250,180" fill="url(#beam)" />
        {/* Matching line */}
        <path d="M88 64 Q185 110 264 134" fill="none" stroke="#00F5D4" strokeWidth="5" strokeLinecap="round" />
        <path d="M88 64 Q158 148 134 176" fill="none" stroke="#9D4EDD" strokeWidth="2.5" strokeDasharray="6 6" opacity="0.7" />
        {/* Tokens */}
        <g transform="translate(30,36)">
          <rect width="108" height="44" rx="12" fill="#9D4EDD" stroke="#F7F7FF" strokeWidth="3" />
          <text x="54" y="28" textAnchor="middle" fill="#F7F7FF" fontSize="16" fontWeight="900">&quot;bank&quot;</text>
        </g>
        <g transform="translate(218,112)">
          <rect width="112" height="46" rx="12" fill="#00F5D4" stroke="#090814" strokeWidth="3.5" />
          <text x="56" y="29" textAnchor="middle" fill="#090814" fontSize="16" fontWeight="900">&quot;river&quot;</text>
        </g>
        <g transform="translate(70,158)">
          <rect width="108" height="36" rx="10" fill="#2A264A" stroke="#534D80" strokeWidth="2.5" />
          <text x="54" y="23" textAnchor="middle" fill="#B5B2D6" fontSize="13" fontWeight="700">&quot;the&quot; (0.04)</text>
        </g>
        <rect x="206" y="34" width="122" height="34" rx="8" fill="#FFD166" stroke="#090814" strokeWidth="3" />
        <text x="267" y="56" textAnchor="middle" fill="#090814" fontSize="13" fontWeight="900">MATCH: 92%</text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 220"
      className="h-full w-full object-cover"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id="c4Bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B103D" />
          <stop offset="55%" stopColor="#0C3547" />
          <stop offset="100%" stopColor="#2A1B4E" />
        </linearGradient>
      </defs>
      <rect width="360" height="220" fill="url(#c4Bg)" />
      {/* Glowing parallel web */}
      <g stroke="#00F5D4" strokeWidth="2.5" opacity="0.75">
        <line x1="68" y1="54" x2="180" y2="122" />
        <line x1="292" y1="54" x2="180" y2="122" />
        <line x1="58" y1="158" x2="180" y2="122" />
        <line x1="302" y1="158" x2="180" y2="122" />
        <line x1="68" y1="54" x2="292" y2="54" stroke="#FFD166" />
        <line x1="58" y1="158" x2="302" y2="158" stroke="#C77DFF" />
      </g>
      <circle cx="68" cy="54" r="22" fill="#FFD166" stroke="#090814" strokeWidth="3.5" />
      <text x="68" y="59" textAnchor="middle" fill="#090814" fontSize="11" fontWeight="900">WHO</text>
      <circle cx="292" cy="54" r="22" fill="#00F5D4" stroke="#090814" strokeWidth="3.5" />
      <text x="292" y="59" textAnchor="middle" fill="#090814" fontSize="11" fontWeight="900">WHAT</text>
      <circle cx="58" cy="158" r="22" fill="#FF5E7E" stroke="#090814" strokeWidth="3.5" />
      <text x="58" y="163" textAnchor="middle" fill="#090814" fontSize="11" fontWeight="900">WHEN</text>
      <circle cx="302" cy="158" r="22" fill="#C77DFF" stroke="#090814" strokeWidth="3.5" />
      <text x="302" y="163" textAnchor="middle" fill="#090814" fontSize="11" fontWeight="900">WHY</text>
      {/* Center happy bot */}
      <rect x="140" y="88" width="80" height="68" rx="18" fill="#F7F7FF" stroke="#090814" strokeWidth="4" />
      <rect x="152" y="102" width="56" height="32" rx="10" fill="#131126" />
      <circle cx="168" cy="118" r="5" fill="#00F5D4" />
      <circle cx="192" cy="118" r="5" fill="#00F5D4" />
      <path d="M168 142 Q180 150 192 142" fill="none" stroke="#090814" strokeWidth="3" strokeLinecap="round" />
      <rect x="128" y="176" width="104" height="28" rx="8" fill="#00F5D4" stroke="#090814" strokeWidth="3" />
      <text x="180" y="195" textAnchor="middle" fill="#090814" fontSize="13" fontWeight="900">CLICK! 100%</text>
    </svg>
  );
}
