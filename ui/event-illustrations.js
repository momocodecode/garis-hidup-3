// Ilustrasi Coretan Pulpen per Kategori Kejadian (SVG datar, tanpa emoji & tanpa gradasi)

export const EVENT_CATEGORY_META = {
  keluarga: { label: 'Keluarga', stamp: 'KELUARGA', accent: '#E0343C', tint: '#FCEAEA' },
  sekolah: { label: 'Sekolah & Belajar', stamp: 'PENDIDIKAN', accent: '#2B59C3', tint: '#E8F0FE' },
  pertemanan: { label: 'Pertemanan', stamp: 'SAHABAT', accent: '#D94E8F', tint: '#FCEBF3' },
  kesehatan: { label: 'Kesehatan', stamp: 'KESEHATAN', accent: '#17936B', tint: '#E4F5EE' },
  keuangan: { label: 'Keuangan', stamp: 'KEUANGAN', accent: '#C97A00', tint: '#FFF6D6' },
  karier: { label: 'Karier & Kerja', stamp: 'KARIER', accent: '#1C2566', tint: '#E8ECF8' },
  asmara: { label: 'Asmara & Hati', stamp: 'ASMARA', accent: '#D94E8F', tint: '#FCEBF3' },
  lingkungan: { label: 'Lingkungan', stamp: 'SEKITAR', accent: '#17936B', tint: '#E4F5EE' },
  prestasi: { label: 'Prestasi', stamp: 'PRESTASI', accent: '#C97A00', tint: '#FFF6D6' },
  kejutan: { label: 'Momen Tak Terduga', stamp: 'KEJUTAN', accent: '#E0343C', tint: '#FCEAEA' },
  chain: { label: 'Rantai Dampak', stamp: 'AKIBAT LALU', accent: '#E0343C', tint: '#FFF6D6' }
};

function sketchInner(cat) {
  switch (cat) {
    case 'keluarga':
      return `
        <path d="M16 32 L44 12 L72 32" fill="none" stroke="#E0343C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="24" y="30" width="40" height="24" fill="#FAFBFF" stroke="#1C2566" stroke-width="2.4" rx="2"/>
        <rect x="38" y="38" width="12" height="16" fill="#FFD43B" stroke="#1C2566" stroke-width="2"/>
        <circle cx="32" cy="40" r="3" fill="#C9DBF5" stroke="#1C2566" stroke-width="1.8"/>
        <circle cx="56" cy="40" r="3" fill="#C9DBF5" stroke="#1C2566" stroke-width="1.8"/>
      `;
    case 'sekolah':
      return `
        <path d="M16 44 C26 39 36 39 44 44 C52 39 62 39 72 44 L72 20 C62 16 52 16 44 21 C36 16 26 16 16 20 Z" fill="#FAFBFF" stroke="#1C2566" stroke-width="2.4" stroke-linejoin="round"/>
        <line x1="44" y1="21" x2="44" y2="44" stroke="#1C2566" stroke-width="2.2"/>
        <line x1="22" y1="27" x2="38" y2="27" stroke="#2B59C3" stroke-width="2" stroke-linecap="round"/>
        <line x1="22" y1="33" x2="36" y2="33" stroke="#2B59C3" stroke-width="2" stroke-linecap="round"/>
        <path d="M56 12 L70 26 L64 32 L50 18 Z" fill="#FFD43B" stroke="#1C2566" stroke-width="2"/>
      `;
    case 'pertemanan':
      return `
        <circle cx="31" cy="24" r="9" fill="#FFD43B" stroke="#1C2566" stroke-width="2.4"/>
        <path d="M17 50 C17 39 24 35 31 35 C38 35 45 39 45 50" fill="#E8F0FE" stroke="#1C2566" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="57" cy="26" r="9" fill="#FCEBF3" stroke="#1C2566" stroke-width="2.4"/>
        <path d="M44 50 C44 40 50 36 57 36 C64 36 71 40 71 50" fill="#FAFBFF" stroke="#1C2566" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M40 16 L44 12 L48 16" fill="none" stroke="#E0343C" stroke-width="2.2" stroke-linecap="round"/>
      `;
    case 'kesehatan':
      return `
        <rect x="20" y="16" width="48" height="36" rx="4" fill="#FAFBFF" stroke="#1C2566" stroke-width="2.4"/>
        <path d="M44 23 V45 M33 34 H55" stroke="#17936B" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M12 48 H26 L31 40 L37 52 L42 46 H76" fill="none" stroke="#E0343C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    case 'keuangan':
      return `
        <circle cx="36" cy="36" r="15" fill="#FFD43B" stroke="#1C2566" stroke-width="2.4"/>
        <text x="36" y="41" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#1C2566">Rp</text>
        <rect x="48" y="20" width="24" height="16" rx="2" fill="#17936B" stroke="#1C2566" stroke-width="2.2" transform="rotate(-8 60 28)"/>
        <circle cx="60" cy="28" r="3" fill="#FAFBFF"/>
      `;
    case 'karier':
      return `
        <rect x="18" y="22" width="52" height="30" rx="4" fill="#FAFBFF" stroke="#1C2566" stroke-width="2.4"/>
        <path d="M34 22 V16 C34 14 36 13 38 13 H50 C52 13 54 14 54 16 V22" fill="none" stroke="#1C2566" stroke-width="2.4"/>
        <line x1="18" y1="34" x2="70" y2="34" stroke="#1C2566" stroke-width="2.2"/>
        <rect x="40" y="30" width="8" height="8" fill="#FFD43B" stroke="#1C2566" stroke-width="2"/>
      `;
    case 'asmara':
      return `
        <path d="M44 50 C44 50 20 36 20 23 C20 16 26 12 32 12 C38 12 42 16 44 20 C46 16 50 12 56 12 C62 12 68 16 68 23 C68 36 44 50 44 50 Z" fill="#FCEBF3" stroke="#E0343C" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M31 20 C31 18 33 17 35 17" fill="none" stroke="#1C2566" stroke-width="2" stroke-linecap="round"/>
      `;
    case 'lingkungan':
      return `
        <path d="M12 48 Q30 38 46 46 T76 46" fill="none" stroke="#17936B" stroke-width="3" stroke-linecap="round"/>
        <line x1="34" y1="46" x2="34" y2="28" stroke="#1C2566" stroke-width="3" stroke-linecap="round"/>
        <circle cx="34" cy="24" r="11" fill="#17936B" stroke="#1C2566" stroke-width="2.2"/>
        <circle cx="62" cy="18" r="7" fill="#FFD43B" stroke="#1C2566" stroke-width="2"/>
      `;
    case 'prestasi':
      return `
        <path d="M28 14 H60 V26 C60 36 52 42 44 42 C36 42 28 36 28 26 Z" fill="#FFD43B" stroke="#1C2566" stroke-width="2.4"/>
        <path d="M28 18 H20 C20 26 24 30 28 30 M60 18 H68 C68 26 64 30 60 30" fill="none" stroke="#1C2566" stroke-width="2.2"/>
        <line x1="44" y1="42" x2="44" y2="50" stroke="#1C2566" stroke-width="3"/>
        <rect x="32" y="50" width="24" height="5" fill="#1C2566"/>
      `;
    case 'chain':
      return `
        <circle cx="34" cy="32" r="14" fill="#FFF6D6" stroke="#1C2566" stroke-width="2.4"/>
        <path d="M34 23 V32 L41 36" fill="none" stroke="#E0343C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M52 24 H68 L62 18 M68 24 L62 30" fill="none" stroke="#1C2566" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M52 40 H70" stroke="#17936B" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/>
      `;
    default:
      return `
        <path d="M44 10 L50 26 L68 28 L54 38 L58 54 L44 44 L30 54 L34 38 L20 28 L38 26 Z" fill="#FFD43B" stroke="#1C2566" stroke-width="2.4" stroke-linejoin="round"/>
      `;
  }
}

export function renderEventSketchSvg(category = 'kejutan') {
  const meta = EVENT_CATEGORY_META[category] || EVENT_CATEGORY_META.kejutan;
  return `
    <div class="diary-sketch-polaroid" aria-hidden="true">
      <span class="polaroid-tape"></span>
      <div class="diary-sketch-box" style="background:${meta.tint};">
        <svg viewBox="0 0 88 64" width="88" height="64" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="20" x2="88" y2="20" stroke="#C9DBF5" stroke-width="1"/>
          <line x1="0" y1="40" x2="88" y2="40" stroke="#C9DBF5" stroke-width="1"/>
          ${sketchInner(category)}
        </svg>
      </div>
    </div>
  `;
}
