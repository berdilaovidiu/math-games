/* The drawings every game uses: the leaves around the screen and the shapes that
   <use href="#..."> points to. Load it first inside <body>. */
document.body.insertAdjacentHTML('afterbegin', `
<div class="leaves" aria-hidden="true">
  <svg class="leaf-tl" viewBox="0 0 200 200"><path d="M10 180 C40 60 120 10 190 20 C170 90 110 160 10 180Z" fill="#3FB57A"/><path d="M10 180 C70 120 120 70 190 20" stroke="#2A8A5A" stroke-width="4" fill="none"/></svg>
  <svg class="leaf-tr" viewBox="0 0 200 200"><path d="M10 180 C40 60 120 10 190 20 C170 90 110 160 10 180Z" fill="#B34FD6" opacity=".55"/><path d="M10 180 C70 120 120 70 190 20" stroke="#8E36AF" stroke-width="4" fill="none" opacity=".6"/></svg>
  <svg class="leaf-br" viewBox="0 0 200 200"><path d="M10 180 C40 60 120 10 190 20 C170 90 110 160 10 180Z" fill="#FF5FA2" opacity=".45"/></svg>
</div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <clipPath id="capClip"><path d="M-10 -10 H110 V50 L88 57 L76 47 L62 57 L50 47 L38 57 L24 47 L12 57 L-10 50Z"/></clipPath>
    <clipPath id="cupClip"><path d="M-10 130 H110 V50 L88 57 L76 47 L62 57 L50 47 L38 57 L24 47 L12 57 L-10 50Z"/></clipPath>
    <symbol id="shell" viewBox="0 0 100 120" overflow="visible">
      <path d="M50 4 C74 4 94 44 94 72 C94 100 74 116 50 116 C26 116 6 100 6 72 C6 44 26 4 50 4Z" fill="var(--shell,#FFD97A)"/>
      <path d="M30 28 C20 42 14 56 13 70" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".6"/>
      <g fill="var(--spot,#F2B838)"><circle cx="60" cy="22" r="5"/><circle cx="76" cy="44" r="4"/><circle cx="44" cy="38" r="3.5"/><circle cx="24" cy="98" r="4"/><circle cx="50" cy="107" r="4"/><circle cx="80" cy="96" r="3.5"/></g>
    </symbol>
    <symbol id="eggIcon" viewBox="-10 0 120 120"><use href="#shell" width="100" height="120"/></symbol>
    <symbol id="crackIcon" viewBox="-10 0 120 120"><use href="#shell" width="100" height="120"/><path d="M8 54 L24 47 L38 58 L50 46 L62 58 L76 47 L92 55" fill="none" stroke="#3B1450" stroke-width="4" stroke-linejoin="round"/></symbol>
    <symbol id="chick" viewBox="0 0 100 100">
      <path d="M44 14 q2 -14 8 -4 q8 -10 8 4" fill="#B34FD6"/>
      <ellipse cx="50" cy="56" rx="35" ry="40" fill="#FF8FC4"/>
      <ellipse cx="50" cy="74" rx="22" ry="19" fill="#FFD3E6"/>
      <path d="M17 58 C8 68 12 82 24 84 C28 74 26 64 17 58Z M83 58 C92 68 88 82 76 84 C72 74 74 64 83 58Z" fill="#B34FD6"/>
      <circle cx="36" cy="42" r="10" fill="#fff"/><circle cx="64" cy="42" r="10" fill="#fff"/>
      <circle cx="38" cy="43" r="5" fill="#2B0B3A"/><circle cx="62" cy="43" r="5" fill="#2B0B3A"/>
      <path d="M41 50 C44 45 56 45 59 50 C58 59 53 64 50 66 C47 64 42 59 41 50Z" fill="#FFB627"/>
    </symbol>
    <symbol id="flyer" viewBox="0 0 100 100">
      <path d="M36 62 L10 84 L20 88 L16 96 L44 74Z" fill="#7E2BA0"/>
      <path d="M46 52 C30 40 26 16 34 4 C52 12 64 30 62 50Z" fill="var(--wing,#B34FD6)"/>
      <ellipse cx="50" cy="60" rx="23" ry="16" transform="rotate(-28 50 60)" fill="var(--body,#FF5FA2)"/>
      <path d="M44 58 C32 50 16 50 6 58 C16 72 36 76 50 68Z" fill="var(--wing,#B34FD6)"/>
      <circle cx="70" cy="42" r="15" fill="var(--body,#FF5FA2)"/>
      <circle cx="75" cy="40" r="6.5" fill="#fff"/><circle cx="76.5" cy="40" r="3.2" fill="#2B0B3A"/>
      <path d="M83 38 C97 37 98 51 88 54 C89 48 87 46 83 46Z" fill="#FFB627"/>
    </symbol>
    <symbol id="feather" viewBox="0 0 22 32">
      <path d="M11 1 C20 8 20 22 11 31 C2 22 2 8 11 1Z" fill="currentColor"/>
      <path d="M11 4 L11 31" stroke="rgba(255,255,255,.7)" stroke-width="1.4"/>
    </symbol>
    <symbol id="parrot" viewBox="0 0 140 180">
      <!-- tail -->
      <path d="M58 130 L44 178 L62 176 L70 136Z" fill="#7E2BA0"/>
      <path d="M66 132 L64 178 L80 172 L76 134Z" fill="#3FB57A"/>
      <!-- body -->
      <ellipse cx="68" cy="100" rx="38" ry="46" fill="#FF5FA2"/>
      <ellipse cx="74" cy="110" rx="22" ry="30" fill="#FFB3D4"/>
      <!-- feet -->
      <path d="M58 142 q-4 8 -10 10 M58 142 q0 9 -2 12 M78 142 q-2 8 2 12 M78 142 q4 8 10 10" stroke="#F29A2E" stroke-width="5" stroke-linecap="round" fill="none"/>
      <!-- wing -->
      <g class="wing">
        <path d="M40 84 C26 104 30 130 52 140 C62 120 64 98 58 84Z" fill="#B34FD6"/>
        <path d="M38 110 C40 124 46 132 52 136" stroke="#7E2BA0" stroke-width="3" fill="none"/>
        <path d="M36 98 C40 108 46 114 54 118" stroke="#7E2BA0" stroke-width="3" fill="none"/>
      </g>
      <!-- head -->
      <g class="head">
        <path d="M60 18 q6 -16 14 -4 q6 -14 12 2" fill="#B34FD6"/>
        <circle cx="72" cy="48" r="30" fill="#FF5FA2"/>
        <ellipse cx="80" cy="48" rx="13" ry="12" fill="#fff"/>
        <circle cx="82" cy="48" r="6" fill="#2B0B3A"/>
        <circle cx="84" cy="45.5" r="2" fill="#fff"/>
        <ellipse class="eye-lid" cx="80" cy="46" rx="13.5" ry="12.5" fill="#FF5FA2"/>
        <path d="M96 46 C122 44 124 72 104 78 C108 68 104 62 96 62Z" fill="#FFB627"/>
        <path d="M96 62 C104 62 106 70 102 76 C98 72 96 68 96 62Z" fill="#E58E14"/>
        <circle cx="66" cy="62" r="6" fill="#FFB3D4" opacity=".9"/>
      </g>
    </symbol>
  </defs>
</svg>
`);
