// Small printed illustrations for the three doors into the shop.
const INK = '#25443a';
export function ShopIllustration({ kind }) {
  return (
    <svg
      className="shop-illustration"
      viewBox="0 0 134 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'khata' && (
        <g transform="rotate(-9 72 50)" stroke={INK} strokeWidth="2.2" strokeLinejoin="round">
          <rect x="28" y="16" width="80" height="70" rx="4" fill="#eadfad" />
          <rect x="22" y="10" width="80" height="70" rx="4" fill="#fff9dd" />
          <path d="M22 21h80" />
          {[35, 46, 57, 68].map((y) => (
            <path key={y} d={`M31 ${y}h58`} opacity=".4" strokeWidth="1.3" />
          ))}
          <path d="M42 22v57" stroke="#be6247" />
          {[34, 50, 66, 82].map((x) => (
            <path key={x} d={`M${x} 9V6q0-4 4-4t4 4v7`} strokeLinecap="round" />
          ))}
          <path d="m81 65 25-36 7 5-25 36-9 5z" fill="#d48553" />
          <path d="m81 65 7 5m17-38 7 5" />
        </g>
      )}
      {kind === 'stock' && (
        <g stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
          <path d="m18 44 35-8 29 8-37 10z" fill="#ffe7a4" />
          <path d="m18 44 27 10v31L18 74z" fill="#d6a268" />
          <path d="m45 54 37-10v31L45 85z" fill="#ebc682" />
          <path d="m65 51 33-9 24 9-34 11z" fill="#ffe5a1" />
          <path d="m65 51 23 11v26L65 78z" fill="#d8a367" />
          <path d="m88 62 34-11v26L88 88z" fill="#e9bf79" />
          <path d="m40 20 34-9 29 9-36 10z" fill="#fff1b6" />
          <path d="m40 20 27 10v28L40 47z" fill="#d5ac76" />
          <path d="m67 30 36-10v27L67 58z" fill="#f1d198" />
          <path d="m53 17 28 9v10l8-2v-10l-28-9z" fill="#80a992" strokeWidth="1.4" />
          <path d="m49 39 9 3m37 29 14-4m-86-5 10 4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'insights' && (
        <g transform="rotate(5 70 46)" stroke={INK} strokeWidth="2.1" strokeLinejoin="round">
          <path
            d="M27 11h76v73l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-4-3z"
            fill="#f5f5d6"
          />
          <path d="M37 24h27m-27 7h16m-14 32h52" strokeLinecap="round" />
          <path d="M42 61V49h8v12m7 0V43h8v18m7 0V36h8v25" fill="#91b88f" />
          <circle cx="99" cy="57" r="16" fill="#ffcd70" />
          <path d="M93 50h12m-12 4h11m-10-4q11 4 0 8l8 7" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}
