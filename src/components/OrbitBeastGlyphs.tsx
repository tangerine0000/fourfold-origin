import type { Suit } from "../engine";

export function OrbitBeastGlyph({ suit }: { readonly suit: Suit }) {
  switch (suit) {
    case "long":
      return (
        <g transform="scale(0.42) translate(-120 -80)">
          {/* Flat 2D Gạch Bông Long Châu Pearl at (229, 80) */}
          <circle cx="229" cy="80" r="9.5" fill="var(--suit-glow)" opacity="0.24" />
          <circle cx="229" cy="80" r="6" fill="var(--gold-light)" opacity="0.68" />
          <path d="M 222 71 Q 227 65 233 70 M 222 89 Q 227 95 233 90" fill="none" stroke="var(--gold-light)" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="229" cy="80" r="3.7" fill="var(--suit-tint)" stroke="var(--suit-accent)" strokeWidth="1.2" />

          {/* Subtle Auspicious Sky Cloud Curls (Rồng ẩn vân) */}
          <path d="M 55 83 C 59 75 70 74 74 81 C 78 75 86 77 86 84 C 81 88 73 87 69 83" fill="none" stroke="var(--suit-tint)" strokeWidth="1.5" strokeLinecap="round" opacity="0.56" />
          <path d="M 96 76 C 101 69 111 69 115 76 C 120 71 126 74 125 81" fill="none" stroke="var(--suit-tint)" strokeWidth="1.45" strokeLinecap="round" opacity="0.52" />

          {/* 4 Sleek Swept-Forward Eagle-Talon Dragon Limbs (Tucked for Flight) */}
          <path d="M 48 42 C 53 33 60 28 69 27" fill="none" stroke="var(--suit-deep)" strokeWidth="5.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 48 42 C 53 33 60 28 69 27" fill="none" stroke="var(--suit-accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 52 35 C 46 31 40 31 35 35 C 41 36 46 37 50 38 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="0.8" />
          <path d="M 69 27 L 76 23 M 69 27 L 77 27 M 69 27 L 74 32" fill="none" stroke="var(--suit-tint)" strokeWidth="1.65" strokeLinecap="round" />

          <path d="M 88 120 C 94 129 102 133 111 133" fill="none" stroke="var(--suit-deep)" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 88 120 C 94 129 102 133 111 133" fill="none" stroke="var(--suit-accent)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 93 127 C 86 131 80 131 75 127 C 81 126 86 125 90 124 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="0.8" />
          <path d="M 111 133 L 118 129 M 111 133 L 119 133 M 111 133 L 116 138" fill="none" stroke="var(--suit-tint)" strokeWidth="1.65" strokeLinecap="round" />

          <path d="M 128 42 C 133 32 139 27 148 26" fill="none" stroke="var(--suit-deep)" strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 128 42 C 133 32 139 27 148 26" fill="none" stroke="var(--suit-accent)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 131 35 C 124 31 117 31 112 35 C 118 36 124 37 129 38 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="0.8" />
          <path d="M 148 26 L 155 22 M 148 26 L 156 26 M 148 26 L 153 31" fill="none" stroke="var(--suit-tint)" strokeWidth="1.75" strokeLinecap="round" />

          <path d="M 139 81 C 130 96 123 107 125 117 C 129 124 136 127 143 127" fill="none" stroke="var(--suit-deep)" strokeWidth="5.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 139 81 C 130 96 123 107 125 117 C 129 124 136 127 143 127" fill="none" stroke="var(--suit-accent)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 125 114 C 118 115 112 113 108 108 C 114 109 119 110 124 110 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="0.8" />
          <path d="M 143 127 L 150 123 M 143 127 L 151 128 M 143 127 L 147 132" fill="none" stroke="var(--suit-tint)" strokeWidth="1.75" strokeLinecap="round" />

          {/* Lush Tangential Đuôi Lá Đề (Flame-Leaf Tail Fan) */}
          <path d="M 28 84 C 22 74 15 67 8 64 C 13 73 12 79 4 86 C 12 91 14 97 10 106 C 17 102 24 96 29 89 Z" fill="var(--suit-deep)" stroke="var(--table-deep)" strokeWidth="1" strokeLinejoin="round" />
          <path d="M 27 85 C 21 76 16 71 11 69 C 15 76 14 81 8 86 C 14 90 15 95 12 102 C 17 99 23 94 28 88 Z" fill="var(--suit-glow)" />
          <path d="M 27 87 L 10 86 M 26 85 L 14 73 M 26 89 L 15 98" fill="none" stroke="var(--suit-tint)" strokeWidth="1.3" strokeLinecap="round" />

          {/* Continuous Flowing Dorsal Flame Fins along Outer S-Coils */}
          <path d="M 35 61 C 37 46 42 35 50 32 C 56 32 61 38 64 49 C 56 44 46 44 35 61 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 73 102 C 77 118 82 129 90 131 C 97 130 102 122 104 109 C 96 116 84 117 73 102 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 111 59 C 115 43 121 31 130 29 C 138 30 144 38 146 51 C 137 44 124 44 111 59 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />

          {/* Long Slender 3.5-Bend Serpentine Dragon Body */}
          <path d="M 24 86 C 31 64 38 39.8 48 39.8 C 58 39.8 66 59 72.2 78.7 C 77 94 82 112.5 88 112.5 C 94 112.5 98 95 102.9 78.3 C 108 61 118 37.8 128 37.8 C 141 37.8 150 57 157 67 C 161 72 164 73.5 168 73.5 L 168 86.5 C 160 86.5 153 84 147 76 C 141 67 137 50.2 128 50.2 C 122 50.2 118 67 113.1 83.7 C 108 100 98 123.5 88 123.5 C 78 123.5 70 103 63.8 83.3 C 58 65 54 48.2 48 48.2 C 42 48.2 35 67 28 90 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.9" strokeLinejoin="round" />

          {/* Delicate Curved Woodblock Scale Arcs following Coils */}
          <path d="M 41 53 L 45 48 L 49 51 M 57 57 L 62 59 L 61 64 M 72 95 L 77 97 L 76 102 M 85 116 L 90 118 L 93 114 M 101 97 L 106 96 L 107 90 M 118 52 L 123 50 L 125 55 M 138 50 L 143 53 L 142 58 M 151 72 L 156 75 L 154 80" fill="none" stroke="var(--suit-deep)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />

          {/* Sleek Illuminated Golden Spine Ridge Stream */}
          <path d="M 26 88 C 34 65 40 44 48 44 C 58 44 63 65 68 81 C 73 97 78 118 88 118 C 98 118 103 97 108 81 C 113 65 118 44 128 44 C 140 44 146 66 154 75 C 159 80 163 80 168 80" fill="none" stroke="var(--gold-light)" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M 26 88 C 34 65 40 44 48 44 C 58 44 63 65 68 81 C 73 97 78 118 88 118 C 98 118 103 97 108 81 C 113 65 118 44 128 44 C 140 44 146 66 154 75 C 159 80 163 80 168 80" fill="none" stroke="var(--suit-tint)" strokeWidth="0.95" strokeLinecap="round" />

          {/* Huge Flaring Lion-Dragon Flame Mane Halo */}
          <path d="M 173 67 C 164 56 153 49 144 50 C 151 55 154 58 144 62 C 153 64 156 67 148 72 C 157 72 162 73 167 75 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M 173 93 C 164 104 153 111 144 110 C 151 105 154 102 144 98 C 153 96 156 93 148 88 C 157 88 162 87 167 85 Z" fill="var(--suit-glow)" stroke="var(--suit-deep)" strokeWidth="1.2" strokeLinejoin="round" />

          {/* Long Sweeping Branched Deer Antlers */}
          <path d="M 179 72 C 174 62 167 54 159 50 M 170 60 L 170 44" fill="none" stroke="var(--suit-deep)" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M 179 72 C 174 62 167 54 159 50 M 170 60 L 170 44" fill="none" stroke="var(--gold-light)" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M 179 72 C 174 62 167 54 159 50 M 170 60 L 170 44" fill="none" stroke="var(--suit-tint)" strokeWidth="0.9" strokeLinecap="round" />

          <path d="M 179 88 C 174 98 167 106 159 110 M 170 100 L 170 116" fill="none" stroke="var(--suit-deep)" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M 179 88 C 174 98 167 106 159 110 M 170 100 L 170 116" fill="none" stroke="var(--gold-light)" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M 179 88 C 174 98 167 106 159 110 M 170 100 L 170 116" fill="none" stroke="var(--suit-tint)" strokeWidth="0.9" strokeLinecap="round" />

          {/* Sculpted Hourglass-Trident Imperial Dragon Skull & Flared Muzzle */}
          <path d="M 166 73 C 171 63 181 62 188 70 L 195 73 C 201 68 210 68 215 74 C 217 77 217 83 215 86 C 210 92 201 92 195 87 L 188 90 C 181 98 171 97 166 87 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M 171 80 L 182 75 L 201 80 L 182 85 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 189 69 C 184 63 176 63 171 67 C 177 68 182 70 187 72 Z" fill="var(--gold-light)" />
          <path d="M 189 91 C 184 97 176 97 171 93 C 177 92 182 90 187 88 Z" fill="var(--gold-light)" />

          {/* Fierce Angled Dragon Eyes */}
          <ellipse cx="183" cy="70.5" rx="4.2" ry="2.4" transform="rotate(-18 183 70.5)" fill="var(--suit-tint)" stroke="var(--table-deep)" strokeWidth="1.2" />
          <circle cx="184" cy="70.5" r="1.35" fill="var(--table-deep)" />
          <ellipse cx="183" cy="89.5" rx="4.2" ry="2.4" transform="rotate(18 183 89.5)" fill="var(--suit-tint)" stroke="var(--table-deep)" strokeWidth="1.2" />
          <circle cx="184" cy="89.5" r="1.35" fill="var(--table-deep)" />

          {/* Curled Snout Nostrils & Cleft Muzzle Edge */}
          <path d="M 204 75.5 C 207 72 211 73 209 77 M 204 84.5 C 207 88 211 87 209 83" fill="none" stroke="var(--suit-tint)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 211 76 L 216 80 L 211 84" fill="none" stroke="var(--suit-deep)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Dramatic Long Twin S-Curved Whiskers */}
          <path d="M 207 70 C 219 59 221 47 209 41 C 199 36 189 39 181 34" fill="none" stroke="var(--gold-light)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 207 90 C 219 101 221 113 209 119 C 199 124 189 121 181 126" fill="none" stroke="var(--gold-light)" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );

    case "phung":
      return (
        <g transform="scale(0.42) translate(-120 -80)">
          {/* 5 Undulating Top-Down Peacock Ribbon Tail Plumes */}
          <path d="M 105 77 C 78 68 50 56 26 58" fill="none" stroke="var(--suit-deep)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 105 77 C 78 68 50 56 26 58" fill="none" stroke="var(--suit-accent)" strokeWidth="2" strokeLinecap="round" />
          <path d="M 105 83 C 78 92 50 104 26 102" fill="none" stroke="var(--suit-deep)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M 105 83 C 78 92 50 104 26 102" fill="none" stroke="var(--suit-accent)" strokeWidth="2" strokeLinecap="round" />
          <path d="M 108 75 C 82 58 64 42 44 38" fill="none" stroke="var(--suit-deep)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 108 75 C 82 58 64 42 44 38" fill="none" stroke="var(--gold-light)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 108 85 C 82 102 64 118 44 122" fill="none" stroke="var(--suit-deep)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 108 85 C 82 102 64 118 44 122" fill="none" stroke="var(--gold-light)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 104 80 C 78 75 46 85 18 80" fill="none" stroke="var(--suit-deep)" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M 104 80 C 78 75 46 85 18 80" fill="none" stroke="var(--gold-light)" strokeWidth="2" strokeLinecap="round" />

          {/* Tail Root Golden Flame Coverts */}
          <path d="M 110 74 C 98 67 86 67 76 72 C 86 75 94 78 104 79 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1" />
          <path d="M 110 86 C 98 93 86 93 76 88 C 86 85 94 82 104 81 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1" />

          {/* 5 Flat Woodblock Peacock Eye-Spot Ocelli */}
          <g transform="translate(18 80)">
            <path d="M -9.5 0 C -5 -5.8 5 -4.8 9.5 0 C 5 4.8 -5 5.8 -9.5 0 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.2" />
            <ellipse cx="0" cy="0" rx="5.2" ry="3.1" fill="var(--gold-light)" />
            <circle cx="0.9" cy="0" r="2" fill="var(--table-deep)" />
            <circle cx="1.5" cy="-0.6" r="0.7" fill="var(--suit-tint)" />
          </g>
          <g transform="translate(26 58) rotate(-14)">
            <path d="M -8.5 0 C -4.5 -5 4.5 -4.2 8.5 0 C 4.5 4.2 -4.5 5 -8.5 0 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.2" />
            <ellipse cx="0" cy="0" rx="4.7" ry="2.8" fill="var(--gold-light)" />
            <circle cx="0.8" cy="0" r="1.8" fill="var(--table-deep)" />
            <circle cx="1.3" cy="-0.5" r="0.65" fill="var(--suit-tint)" />
          </g>
          <g transform="translate(26 102) rotate(14)">
            <path d="M -8.5 0 C -4.5 -5 4.5 -4.2 8.5 0 C 4.5 4.2 -4.5 5 -8.5 0 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.2" />
            <ellipse cx="0" cy="0" rx="4.7" ry="2.8" fill="var(--gold-light)" />
            <circle cx="0.8" cy="0" r="1.8" fill="var(--table-deep)" />
            <circle cx="1.3" cy="-0.5" r="0.65" fill="var(--suit-tint)" />
          </g>
          <g transform="translate(44 38) rotate(-26)">
            <path d="M -8 0 C -4 -4.5 4 -3.8 8 0 C 4 3.8 -4 4.5 -8 0 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.1" />
            <ellipse cx="0" cy="0" rx="4.3" ry="2.5" fill="var(--gold-light)" />
            <circle cx="0.7" cy="0" r="1.6" fill="var(--table-deep)" />
            <circle cx="1.2" cy="-0.5" r="0.6" fill="var(--suit-tint)" />
          </g>
          <g transform="translate(44 122) rotate(26)">
            <path d="M -8 0 C -4 -4.5 4 -3.8 8 0 C 4 3.8 -4 4.5 -8 0 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.1" />
            <ellipse cx="0" cy="0" rx="4.3" ry="2.5" fill="var(--gold-light)" />
            <circle cx="0.7" cy="0" r="1.6" fill="var(--table-deep)" />
            <circle cx="1.2" cy="-0.5" r="0.6" fill="var(--suit-tint)" />
          </g>

          {/* Wide Symmetric Top-Down Phoenix Spread Wings (3 Feather Tiers) */}
          <path d="M 144 71 C 154 57 159 42 150 28 C 138 18 124 12 114 11 C 118 20 115 24 102 22 C 107 31 104 35 92 34 C 98 42 96 47 85 47 C 92 54 91 59 83 60 C 94 66 108 71 128 74 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 142 71 C 149 58 152 44 143 32 C 135 24 126 19 119 18 C 122 28 117 34 108 35 C 112 43 108 49 100 50 C 107 57 104 62 98 64 C 110 68 124 71 140 73 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 139 72 C 144 62 144 52 135 44 C 126 42 117 48 114 58 C 119 65 128 70 139 72 Z" fill="var(--suit-deep)" />
          <path d="M 136 62 L 106 25 M 132 64 L 96 36 M 128 67 L 89 49 M 126 70 L 88 60" fill="none" stroke="var(--suit-tint)" strokeWidth="1.2" strokeLinecap="round" opacity="0.88" />

          <path d="M 144 89 C 154 103 159 118 150 132 C 138 142 124 148 114 149 C 118 140 115 136 102 138 C 107 129 104 125 92 126 C 98 118 96 113 85 113 C 92 106 91 101 83 100 C 94 94 108 89 128 86 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 142 89 C 149 102 152 116 143 128 C 135 136 126 141 119 142 C 122 132 117 126 108 125 C 112 117 108 111 100 110 C 107 103 104 98 98 96 C 110 92 124 89 140 87 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 139 88 C 144 98 144 108 135 116 C 126 118 117 112 114 102 C 119 95 128 90 139 88 Z" fill="var(--suit-deep)" />
          <path d="M 136 98 L 106 135 M 132 96 L 96 124 M 128 93 L 89 111 M 126 90 L 88 100" fill="none" stroke="var(--suit-tint)" strokeWidth="1.2" strokeLinecap="round" opacity="0.88" />

          {/* Top-Down Avian Back, Crane Neck & Royal 3-Plume Head */}
          <path d="M 98 80 C 108 68 130 66 154 73 L 188 73 C 194 69 202 71 206 76 L 206 84 C 202 89 194 91 188 87 L 154 87 C 130 94 108 92 98 80 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 112 80 C 122 72 136 72 146 77 C 146 83 136 88 122 88 Z" fill="var(--gold-light)" opacity="0.9" />
          <path d="M 118 80 C 124 76 131 77 135 80 C 131 83 124 84 118 80 Z" fill="var(--suit-deep)" />
          <path d="M 157 73 C 162 76 162 84 157 87" fill="none" stroke="var(--gold-light)" strokeWidth="2.2" strokeLinecap="round" />

          {/* Pointed Golden Beak & Symmetric Eyes */}
          <path d="M 205 75.5 L 224 80 L 205 84.5 C 206 82 206 78 205 75.5 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="196.5" cy="74.5" r="2.2" fill="var(--suit-tint)" stroke="var(--table-deep)" strokeWidth="1" />
          <circle cx="197" cy="74.5" r="1" fill="var(--table-deep)" />
          <circle cx="196.5" cy="85.5" r="2.2" fill="var(--suit-tint)" stroke="var(--table-deep)" strokeWidth="1" />
          <circle cx="197" cy="85.5" r="1" fill="var(--table-deep)" />

          {/* 3 Delicate Swept-Back Royal Crown Plumes */}
          <path d="M 192 75 C 183 68 175 67 167 70 M 191 80 L 163 80 M 192 85 C 183 92 175 93 167 90" fill="none" stroke="var(--gold-light)" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="166" cy="70" r="1.9" fill="var(--suit-tint)" stroke="var(--suit-deep)" strokeWidth="0.9" />
          <circle cx="162" cy="80" r="2.3" fill="var(--suit-tint)" stroke="var(--suit-deep)" strokeWidth="0.9" />
          <circle cx="166" cy="90" r="1.9" fill="var(--suit-tint)" stroke="var(--suit-deep)" strokeWidth="0.9" />
        </g>
      );

    case "lan":
      return (
        <g transform="scale(0.42) translate(-120 -80)">
          {/* Cute Tucked Lion-Dance Festival Boots peeking gently along swaying cape */}
          <circle cx="126" cy="54" r="5" fill="var(--gold)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="127" cy="58" r="3.8" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1" />
          <circle cx="124" cy="105" r="5" fill="var(--gold)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="125" cy="101" r="3.8" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1" />
          <circle cx="80" cy="65" r="4.5" fill="var(--gold)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="82" cy="69" r="3.4" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1" />
          <circle cx="77" cy="104" r="4.5" fill="var(--gold)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="79" cy="100" r="3.4" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1" />

          {/* Twin Flowing Golden Silk Ribbon Streamers + Fluffy Cloud-Rosette Tail */}
          <path d="M 32 82 C 23 76 16 70 8 73 M 32 87 C 23 94 16 100 9 97" fill="none" stroke="var(--gold-light)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 30 85 C 21 82 15 84 9 85" fill="none" stroke="var(--suit-glow)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 52 85 L 40 85" fill="none" stroke="var(--gold)" strokeWidth="5" strokeLinecap="round" />
          <path d="M 41 85 C 41 79 37 74 32 74 C 28 71 22 73 21 78 C 17 80 17 89 21 91 C 22 96 28 98 32 95 C 37 95 41 90 41 85 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="30" cy="84.5" r="4.6" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.1" />
          <circle cx="30" cy="84.5" r="1.8" fill="var(--suit-accent)" />

          {/* Playfully Swaying Embroidered Lion-Dance Brocade Dance Cape */}
          <path d="M 48 77 C 64 68 82 65 100 61 C 118 57 132 56 144 55 L 144 105 C 132 103 118 99 100 102 C 82 105 64 102 48 92 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M 52 79 C 66 71 83 68 100 65 C 117 61 131 60 142 59 L 142 101 C 131 99 117 95 100 98 C 83 101 66 98 52 90 Z" fill="var(--gold)" stroke="var(--suit-deep)" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M 56 80 C 68 74 84 71 100 68 C 116 65 130 64 140 63 L 140 97 C 130 95 116 91 100 94 C 84 97 68 94 56 88 Z" fill="var(--suit-accent)" />

          {/* Sequined Scallop Pattern + Swaying Spine Ribbon with 3 Fluffy Pom-Poms */}
          <path d="M 70 79 C 74 83 74 89 70 92 M 85 75 C 89 80 89 87 85 91 M 101 72 C 105 77 105 84 101 89 M 117 71 C 121 76 121 84 117 89" fill="none" stroke="var(--suit-glow)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 55 85 C 76 87 104 75 139 80" fill="none" stroke="var(--gold)" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="67" cy="85" r="4.5" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="92" cy="81.5" r="5" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="118" cy="79" r="5.3" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.2" />

          {/* Wide Lush Fluffy White Cotton Neck Ruff Collar */}
          <path d="M 145 38 C 134 40 130 53 137 62 C 129 69 129 91 137 98 C 130 107 134 120 145 122 L 156 111 L 156 49 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.8" strokeLinejoin="round" />

          {/* 2 Tapered Leaf-Shaped Festive Múa Lân Ears */}
          <path d="M 164 47 C 162 34 150 26 138 29 C 141 39 148 47 160 50 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 160 46 C 158 37 150 32 143 34 C 145 40 150 45 158 48 Z" fill="var(--suit-accent)" />
          <path d="M 156 44 C 155 39 150 36 147 37 C 149 41 152 43 156 44 Z" fill="var(--gold-light)" />

          <path d="M 164 113 C 162 126 150 134 138 131 C 141 121 148 113 160 110 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 160 114 C 158 123 150 128 143 126 C 145 120 150 115 158 112 Z" fill="var(--suit-accent)" />
          <path d="M 156 116 C 155 121 150 124 147 123 C 149 119 152 117 156 116 Z" fill="var(--gold-light)" />

          {/* Cheerful Round Papier-Mâché Múa Lân Head */}
          <path d="M 144 56 C 149 41 168 38 186 43 C 202 46 216 58 218 75 L 218 85 C 216 102 202 114 186 117 C 168 122 149 119 144 104 C 140 90 140 70 144 56 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="2" strokeLinejoin="round" />

          {/* Festive Painted Golden Cheek Scrolls */}
          <path d="M 162 51 C 169 44 180 45 182 52 C 183 56 177 59 173 54" fill="none" stroke="var(--gold-light)" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 162 109 C 169 116 180 115 182 108 C 183 104 177 101 173 106" fill="none" stroke="var(--gold-light)" strokeWidth="2.4" strokeLinecap="round" />

          {/* Big Joyful Bright Eyes + Happy Arched Fluffy White Eyebrows */}
          <ellipse cx="190" cy="60" rx="9" ry="7" transform="rotate(-10 190 60)" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.6" />
          <circle cx="192" cy="60" r="4" fill="var(--table-deep)" />
          <circle cx="193.5" cy="58.4" r="1.5" fill="var(--paper)" />

          <ellipse cx="190" cy="100" rx="9" ry="7" transform="rotate(10 190 100)" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.6" />
          <circle cx="192" cy="100" r="4" fill="var(--table-deep)" />
          <circle cx="193.5" cy="98.4" r="1.5" fill="var(--paper)" />

          <path d="M 173 55 C 177 45 187 44 194 49 C 198 44 205 47 206 53 C 195 54 183 56 173 55 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M 173 105 C 177 115 187 116 194 111 C 198 116 205 113 206 107 C 195 106 183 104 173 105 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.4" strokeLinejoin="round" />

          {/* Iconic Single Spiral Forehead Horn & Gleaming Forehead Mirror */}
          <path d="M 157 73 C 163 70 173 73 178 80 C 173 87 163 90 157 87 C 153 83 153 77 157 73 Z" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.5" />
          <path d="M 161 74.5 L 161 85.5 M 166 74.5 L 166 85.5 M 171 76.5 L 171 83.5" fill="none" stroke="var(--suit-deep)" strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="155" cy="80" r="4.8" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.2" />

          <circle cx="186" cy="80" r="7.5" fill="var(--gold)" stroke="var(--suit-deep)" strokeWidth="1.4" />
          <circle cx="186" cy="80" r="4.8" fill="var(--paper)" />
          <path d="M 183.5 77.2 L 188.5 82.8" stroke="var(--gold-light)" strokeWidth="1.6" strokeLinecap="round" />

          {/* Fluffy White Muzzle Fur Pad, Swept Whiskers & 3-Lobed Như Ý Cloud-Scroll Lion Nose */}
          <path d="M 205 63 C 215 62 223 69 224 80 C 223 91 215 98 205 97 C 210 90 210 70 205 63 Z" fill="var(--paper)" stroke="var(--suit-deep)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M 214 66 C 220 55 213 46 203 45 M 214 94 C 220 105 213 114 203 115" fill="none" stroke="var(--paper)" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 214 66 C 220 55 213 46 203 45 M 214 94 C 220 105 213 114 203 115" fill="none" stroke="var(--gold-light)" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M 197 76 C 199 69 208 66 213 71 C 217 74 220 77 220 80 C 220 83 217 86 213 89 C 208 94 199 91 197 84 L 201 80 Z" fill="var(--suit-deep)" stroke="var(--gold-light)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M 204 80 L 211 76.5 L 217 80 L 211 83.5 Z" fill="var(--gold)" />
          <path d="M 202 74 C 204 71 209 71 210 74.5 M 202 86 C 204 89 209 89 210 85.5" fill="none" stroke="var(--suit-tint)" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="208" cy="60" r="4" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.2" />
          <circle cx="208" cy="100" r="4" fill="var(--gold-light)" stroke="var(--suit-deep)" strokeWidth="1.2" />
        </g>
      );

    case "quy":
      return (
        <g transform="scale(0.95)">
          {/* Hydrodynamic water-ripple wakes behind Spirit Turtle */}
          <path d="M -22 -6.5 C -30 -6.5 -38 -10 -45 -13 M -22 6.5 C -30 6.5 -38 10 -45 13 M -28 0 L -43 0" fill="none" stroke="var(--suit-tint)" strokeWidth="1.35" strokeLinecap="round" opacity="0.78" />
          {/* Tapered tail */}
          <path d="M -14 -2 L -25 0 L -14 2 Z" fill="var(--suit-deep)" />
          {/* 4 gracefully swept swimming paddles */}
          <path d="M 7 -7 C 2 -14.5 -4 -17 -9.5 -15 C -4 -12 0 -9 2 -6 Z M 7 7 C 2 14.5 -4 17 -9.5 15 C -4 12 0 9 2 6 Z M -10 -6 C -15 -11 -21 -12.8 -25 -10 C -20 -8 -16 -6 -13 -4 Z M -10 6 C -15 11 -21 12.8 -25 10 C -20 8 -16 6 -13 4 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="0.9" />
          {/* Extended tortoise head with twin eye cutouts */}
          <path d="M 12 -4 L 20 -4 C 24 -4 26 -2 26 0 C 26 2 24 4 20 4 L 12 4 Z" fill="var(--suit-accent)" stroke="var(--suit-deep)" strokeWidth="0.9" />
          <circle cx="21" cy="-1.7" r="1.1" fill="var(--table-deep)" />
          <circle cx="21" cy="1.7" r="1.1" fill="var(--table-deep)" />
          {/* Domed octagonal carapace with hexagonal central scute & radial shell seams */}
          <path d="M -9.5 -9.5 L 8.5 -9.5 L 15 -4.2 L 15 4.2 L 8.5 9.5 L -9.5 9.5 L -15.5 4.2 L -15.5 -4.2 Z" fill="var(--suit-accent)" stroke="var(--suit-tint)" strokeWidth="1.2" strokeLinejoin="round" />
          <polygon points="-4.5,-4.5 3.5,-4.5 6.8,0 3.5,4.5 -4.5,4.5 -7.8,0" fill="none" stroke="var(--table-deep)" strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M -4.5 -4.5 L -9.5 -9.5 M 3.5 -4.5 L 8.5 -9.5 M 6.8 0 L 15 0 M 3.5 4.5 L 8.5 9.5 M -4.5 4.5 L -9.5 9.5 M -7.8 0 L -15.5 0" fill="none" stroke="var(--table-deep)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );
  }
}
