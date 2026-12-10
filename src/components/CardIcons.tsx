import type { ActionRank, Suit } from "../engine";

export function SuitIcon({
  suit,
  className = "tl-card-mini-icon",
}: {
  readonly suit: Suit | "wild";
  readonly className?: string;
}) {
  switch (suit) {
    case "long":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M6.5 3.5 L9.5 7.5 L12.5 4 L13.8 8.2 Q18.8 8.2 21.5 11.4 L16.2 13.3 L19.8 15.6 Q15.5 16.5 13 15.2 C12.5 18.2 10.5 21 6.8 21.5 L8.8 17 L4.2 17.8 L6 13.8 L3 11.2 L6.8 10 Z"
            fill="currentColor"
          />
          <circle cx="13.5" cy="10.8" r="1.2" fill="var(--paper)" />
        </svg>
      );
    case "phung":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2.4 C13.5 2.4 14.5 3.6 14.5 5 L16.4 5.5 L14.5 6.5 L14 8.5 C17 6.5 20.6 6.6 22.5 9.2 C19.5 10.6 17 12.6 14.2 13.2 L15.2 17.6 L17.2 21.6 L13.5 18.6 L12 22.5 L10.5 18.6 L6.8 21.6 L8.8 17.6 L9.8 13.2 C7 12.6 4.5 10.6 1.5 9.2 C3.4 6.6 7 6.5 10 8.5 L9.5 6.2 Q7.4 4.5 9 2.4 Q10.6 3.5 12 2.4 Z"
            fill="currentColor"
          />
          <path d="M12 9.4 L13.6 12.2 L12 15 L10.4 12.2 Z" fill="var(--paper)" />
        </svg>
      );
    case "lan":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 1.8 L14.1 6.5 L19.5 4.4 L18 9.2 L21.8 12.5 L18.5 15.6 L19.5 19.6 L14.8 19 L12 22.2 L9.2 19 L4.5 19.6 L5.5 15.6 L2.2 12.5 L6 9.2 L4.5 4.4 L9.9 6.5 Z"
            fill="currentColor"
          />
          <circle cx="9.2" cy="11.6" r="1.4" fill="var(--paper)" />
          <circle cx="14.8" cy="11.6" r="1.4" fill="var(--paper)" />
          <path
            d="M9.4 16 Q12 17.8 14.6 16"
            fill="none"
            stroke="var(--paper)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "quy":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2 C13.5 2 14.2 3.5 13.6 5.5 L15.5 6.8 L19.5 4.5 L20.5 7 L17.5 9.8 L17.5 14.2 L20.5 17 L19.5 19.5 L15.5 17.2 L13.4 18.8 L12 22.5 L10.6 18.8 L8.5 17.2 L4.5 19.5 L3.5 17 L6.5 14.2 L6.5 9.8 L3.5 7 L4.5 4.5 L8.5 6.8 L10.4 5.5 C9.8 3.5 10.5 2 12 2 Z"
            fill="currentColor"
          />
          <polygon
            points="12,7.8 15.6,10 15.6,14 12,16.2 8.4,14 8.4,10"
            fill="none"
            stroke="var(--paper)"
            strokeWidth="1.4"
          />
        </svg>
      );
    case "wild":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2 Q15 9 22 12 Q15 15 12 22 Q9 15 2 12 Q9 9 12 2 Z"
            fill="currentColor"
          />
        </svg>
      );
  }
}

export function BeastSilhouette({
  suit,
  className = "tl-beast-silhouette",
}: {
  readonly suit: Suit;
  readonly className?: string;
}) {
  switch (suit) {
    case "long":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Dorsal jagged spines along S-coiled dragon back */}
          <path
            d="M36 28 L25 22 L28 32 L15 32 L21 41 L9 44 L17 52 L8 59 L18 65 L14 76 L26 77 L28 88 L39 83 L47 93 L55 85 L67 93 L72 82 L84 85 L81 73 L91 67 L83 58 L90 48 L80 44 L76 58 L70 72 L52 78 L34 74 L24 58 L27 40 Z"
            fill="var(--suit-deep)"
          />
          {/* Coiled serpentine dragon body sweeping around center numeral */}
          <path
            d="M44 26 C24 26 14 40 16 58 C18 76 34 86 54 86 C74 86 84 74 84 56 C84 46 80 39 86 33 C80 33 75 37 74 44 C73 60 66 72 52 72 C36 72 29 63 29 52 C29 41 37 35 49 35 Z"
            fill="var(--suit-accent)"
          />
          {/* Flame tail plume curling top-right */}
          <path
            d="M81 48 C88 42 93 33 88 24 C84 31 79 34 74 40 C75 44 78 46 81 48 Z"
            fill="var(--suit-deep)"
          />
          {/* Engraved dragon belly scale arcs */}
          <path
            d="M23 47 C21 56 23 66 30 73 M36 77 C45 81 56 81 65 77 M72 72 C78 65 79 56 78 48"
            fill="none"
            stroke="var(--suit-tint)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Branched imperial antlers */}
          <path
            d="M44 17 C39 10 32 8 27 9 C32 12 36 14 39 18 M49 16 C47 9 43 5 38 4 C42 8 44 12 45 16"
            fill="none"
            stroke="var(--suit-deep)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Sculpted roaring dragon head & jaw */}
          <path
            d="M36 22 C41 16 51 15 59 18 C66 14 75 14 79 18 C79 22 74 24 68 24 L77 28 C73 32 64 33 56 30 C52 33 44 34 38 30 Z"
            fill="var(--suit-deep)"
          />
          {/* Fierce eye cutout & flowing whiskers */}
          <circle cx="57" cy="21" r="2.6" fill="var(--paper)" />
          <circle cx="57.6" cy="21" r="1.1" fill="var(--suit-deep)" />
          <path
            d="M74 20 Q85 16 92 20 M71 27 Q83 31 91 27"
            fill="none"
            stroke="var(--suit-deep)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    case "phung":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Crowned 3-plume head & curved neck */}
          <path
            d="M47 16 C39 9 32 7 25 9 C31 11 36 14 42 18 M46 19 C37 15 30 16 25 19 C32 20 37 21 43 22 M46 23 C39 22 33 24 29 27 C36 26 41 26 45 27"
            fill="none"
            stroke="var(--suit-deep)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Outspread scalloped Phoenix wings */}
          <path
            d="M44 34 C33 20 18 17 8 22 C13 27 12 31 7 35 C15 37 15 41 11 45 C19 45 20 49 17 53 C25 51 34 52 43 49 Z M56 34 C67 20 82 17 92 22 C87 27 88 31 93 35 C85 37 85 41 89 45 C81 45 80 49 83 53 C75 51 66 52 57 49 Z"
            fill="var(--suit-accent)"
          />
          {/* Wing primary feather vein strokes */}
          <path
            d="M42 38 L16 26 M42 42 L15 37 M42 46 L20 47 M58 38 L84 26 M58 42 L85 37 M58 46 L80 47"
            fill="none"
            stroke="var(--suit-tint)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Graceful arched neck, hooked beak, and sculpted torso */}
          <path
            d="M48 13 C53 12 57 15 57 19 L65 21 L57 24 C55 29 55 37 58 46 L55 62 L45 62 L42 46 C44 37 44 28 44 21 C44 16 45 14 48 13 Z"
            fill="var(--suit-deep)"
          />
          <circle cx="52.5" cy="18" r="2.2" fill="var(--paper)" />
          <circle cx="53" cy="18" r="1" fill="var(--suit-deep)" />
          {/* 3 Flowing Imperial Tail Plumes with Eye-Spot Ocelli */}
          <path
            d="M46 60 C39 70 30 74 26 83 C32 80 39 75 45 66 M50 61 L50 86 M54 60 C61 70 70 74 74 83 C68 80 61 75 55 66"
            fill="none"
            stroke="var(--suit-accent)"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <ellipse cx="25" cy="86" rx="5.5" ry="7" transform="rotate(-24 25 86)" fill="var(--suit-deep)" />
          <circle cx="24.5" cy="86.5" r="2.3" fill="var(--paper)" />
          <ellipse cx="50" cy="89" rx="6" ry="7.5" fill="var(--suit-deep)" />
          <circle cx="50" cy="89.5" r="2.5" fill="var(--paper)" />
          <ellipse cx="75" cy="86" rx="5.5" ry="7" transform="rotate(24 75 86)" fill="var(--suit-deep)" />
          <circle cx="75.5" cy="86.5" r="2.3" fill="var(--paper)" />
        </svg>
      );
    case "lan":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Sacred spiral central horn & swept pointed ears */}
          <path d="M50 4 L57 25 L43 25 Z" fill="var(--suit-deep)" />
          <path
            d="M47 13 L53 11 M45 19 L55 16 M44 24 L56 21"
            fill="none"
            stroke="var(--suit-tint)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M36 25 C28 16 20 11 14 13 C18 20 22 26 30 30 Z M64 25 C72 16 80 11 86 13 C82 20 78 26 70 30 Z"
            fill="var(--suit-deep)"
          />
          {/* Lush cloud-scroll mane framing face */}
          <path
            d="M28 28 C16 26 9 34 12 43 C7 48 9 58 17 61 C15 69 22 76 30 74 L70 74 C78 76 85 69 83 61 C91 58 93 48 88 43 C91 34 84 26 72 28 Z"
            fill="var(--suit-accent)"
          />
          {/* Sculpted Lân face shield */}
          <path
            d="M31 24 Q50 18 69 24 L74 44 C75 61 65 73 50 75 C35 73 25 61 26 44 Z"
            fill="var(--suit-accent)"
          />
          {/* Fierce flame eyebrows */}
          <path
            d="M28 34 Q38 27 46 35 M72 34 Q62 27 54 35"
            fill="none"
            stroke="var(--suit-deep)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Luminous eyes */}
          <ellipse cx="38.5" cy="40" rx="6.2" ry="4.5" fill="var(--paper)" />
          <circle cx="39" cy="40" r="2.4" fill="var(--suit-deep)" />
          <ellipse cx="61.5" cy="40" rx="6.2" ry="4.5" fill="var(--paper)" />
          <circle cx="61" cy="40" r="2.4" fill="var(--suit-deep)" />
          {/* Scroll nose & roaring fang jaw */}
          <path
            d="M42 49 C42 45 58 45 58 49 C58 54 53 55 50 53 C47 55 42 54 42 49 Z"
            fill="var(--suit-deep)"
          />
          <path
            d="M34 59 Q50 56 66 59 L62 69 Q50 74 38 69 Z"
            fill="var(--suit-deep)"
          />
          <polygon points="39,59 42,66 44,59" fill="var(--paper)" />
          <polygon points="61,59 58,66 56,59" fill="var(--paper)" />
          {/* Cloud-curl goatee beard */}
          <path
            d="M34 73 C28 80 32 88 39 86 C42 93 58 93 61 86 C68 88 72 80 66 73 Z"
            fill="var(--suit-deep)"
          />
          <path
            d="M17 44 C13 47 14 53 19 54 M83 44 C87 47 86 53 81 54"
            fill="none"
            stroke="var(--suit-tint)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "quy":
      return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
          {/* Sacred tortoise head at top */}
          <path
            d="M42 25 L41 16 C40 9 44 6 50 6 C56 6 60 9 59 16 L58 25 Z"
            fill="var(--suit-deep)"
          />
          <circle cx="45.5" cy="13" r="2.1" fill="var(--paper)" />
          <circle cx="54.5" cy="13" r="2.1" fill="var(--paper)" />
          {/* 4 Clawed flippers (top-left, top-right, bottom-left, bottom-right) */}
          <path
            d="M31 35 C22 25 14 21 9 23 L13 28 L9 32 L15 35 L12 40 C19 42 26 42 31 44 Z M69 35 C78 25 86 21 91 23 L87 28 L91 32 L85 35 L88 40 C81 42 74 42 69 44 Z M31 65 C22 72 15 78 13 85 L18 82 L21 86 L25 80 L29 83 C31 76 32 71 33 68 Z M69 65 C78 72 85 78 87 85 L82 82 L79 86 L75 80 L71 83 C69 76 68 71 67 68 Z"
            fill="var(--suit-deep)"
          />
          {/* Tapered tail */}
          <path d="M44 77 L50 95 L56 77 Z" fill="var(--suit-deep)" />
          {/* Domed octagonal carapace */}
          <path
            d="M36 23 L64 23 L76 36 L76 66 L64 79 L36 79 L24 66 L24 36 Z"
            fill="var(--suit-accent)"
            stroke="var(--suit-deep)"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Carved hexagonal central scute & radial shell seams */}
          <polygon
            points="50,35 63,43 63,59 50,67 37,59 37,43"
            fill="none"
            stroke="var(--suit-tint)"
            strokeWidth="2.8"
          />
          <path
            d="M50 35 V24 M63 43 L74 37 M63 59 L74 65 M50 67 V78 M37 59 L26 65 M37 43 L26 37"
            fill="none"
            stroke="var(--suit-tint)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function ActionWeaponIcon({
  rank,
  className = "tl-action-svg",
}: {
  readonly rank: ActionRank;
  readonly className?: string;
}) {
  switch (rank) {
    case "skip":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" strokeWidth="6" />
          <line
            x1="18"
            y1="46"
            x2="46"
            y2="18"
            stroke="currentColor"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <circle cx="32" cy="12" r="1.9" fill="var(--paper)" />
          <circle cx="52" cy="32" r="1.9" fill="var(--paper)" />
          <circle cx="32" cy="52" r="1.9" fill="var(--paper)" />
          <circle cx="12" cy="32" r="1.9" fill="var(--paper)" />
        </svg>
      );
    case "reverse":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M9 35 C8 19 20 8 35 9 C42 9.5 47 12.5 50 16 L54 11 L56 28 L40 24 L45 20 C42 17.5 38 16 33 16 C22 16 14 24 9 35 Z"
            fill="currentColor"
          />
          <path
            transform="rotate(180 32 32)"
            d="M9 35 C8 19 20 8 35 9 C42 9.5 47 12.5 50 16 L54 11 L56 28 L40 24 L45 20 C42 17.5 38 16 33 16 C22 16 14 24 9 35 Z"
            fill="var(--suit-accent)"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M32 24 Q34.5 29.5 40 32 Q34.5 34.5 32 40 Q29.5 34.5 24 32 Q29.5 29.5 32 24 Z"
            fill="currentColor"
          />
          <circle cx="32" cy="32" r="2.2" fill="var(--paper)" />
        </svg>
      );
    case "draw2":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect
            x="9"
            y="11"
            width="18"
            height="25"
            rx="3"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect
            x="21"
            y="6"
            width="18"
            height="25"
            rx="3"
            fill="var(--paper)"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path d="M27 18 H33 M30 15 V21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
  }
}

export function WildTileGraphic({
  isWild4,
  className = "tl-wild-svg",
}: {
  readonly isWild4: boolean;
  readonly className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M32 32 L12 32 A20 20 0 0 1 32 12 Z" fill="var(--suit-long)" />
      <path d="M32 32 L32 12 A20 20 0 0 1 52 32 Z" fill="var(--suit-phung)" />
      <path d="M32 32 L52 32 A20 20 0 0 1 32 52 Z" fill="var(--suit-lan)" />
      <path d="M32 32 L32 52 A20 20 0 0 1 12 32 Z" fill="var(--suit-quy)" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="var(--gold)" strokeWidth="2.5" />
      <line x1="12" y1="32" x2="52" y2="32" stroke="var(--suit-wild)" strokeWidth="2" />
      <line x1="32" y1="12" x2="32" y2="52" stroke="var(--suit-wild)" strokeWidth="2" />
      {isWild4 ? (
        <g>
          <path
            d="M14 14 L26 26 M50 14 L38 26 M14 50 L26 38 M50 50 L38 38"
            stroke="var(--gold-light)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="32" cy="32" r="10" fill="var(--suit-wild)" stroke="var(--gold)" strokeWidth="2" />
          <text
            x="32"
            y="36"
            textAnchor="middle"
            fill="var(--gold-light)"
            fontSize="12"
            fontWeight="700"
          >
            +4
          </text>
        </g>
      ) : (
        <circle cx="32" cy="32" r="7" fill="var(--suit-wild)" stroke="var(--gold)" strokeWidth="2" />
      )}
    </svg>
  );
}

export function CardBackPattern({ className = "tl-card-back-svg" }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 100 140" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.85">
        <circle cx="0" cy="0" r="26" />
        <circle cx="100" cy="0" r="26" />
        <circle cx="0" cy="140" r="26" />
        <circle cx="100" cy="140" r="26" />
        <path d="M50 18 L84 70 L50 122 L16 70 Z" />
        <circle cx="50" cy="70" r="22" />
        <circle cx="50" cy="70" r="9" fill="currentColor" opacity="0.35" />
        <path d="M50 32 Q62 56 50 70 Q38 56 50 32 M80 70 Q62 82 50 70 Q62 58 80 70 M50 108 Q38 84 50 70 Q62 84 50 108 M20 70 Q38 58 50 70 Q38 82 20 70" />
      </g>
    </svg>
  );
}
