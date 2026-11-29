// Hana: uygulamanın kendi çizdiğimiz anime tarzı karakteri (SVG).
// Ruh halleri: idle (normal), happy (mutlu), excited (yıldız gözler),
// shocked (şaşkın), think (düşünüyor). setMood ile değiştirilir.

(function (root) {
  const SVG = `
<svg class="hana" viewBox="0 0 200 200" role="img" aria-label="Hana">
  <g class="h-bob">
    <!-- topuzlar ve yaprak tokalar -->
    <circle cx="46" cy="52" r="24" fill="var(--hair)"/>
    <circle cx="154" cy="52" r="24" fill="var(--hair)"/>
    <path d="M30 40 q8 -16 22 -8 q-8 14 -22 8z" fill="var(--leaf)"/>
    <path d="M170 40 q-8 -16 -22 -8 q8 14 22 8z" fill="var(--leaf)"/>
    <!-- arka saç -->
    <path d="M32 110 Q28 40 100 36 Q172 40 168 110 L172 176 Q150 184 140 170 L60 170 Q50 184 28 176 Z" fill="var(--hair-dark)"/>
    <!-- gövde -->
    <rect x="86" y="150" width="28" height="22" fill="var(--skin-shade)"/>
    <path d="M40 200 Q44 166 100 164 Q156 166 160 200 Z" fill="var(--shirt)"/>
    <path d="M84 165 L100 182 L116 165 Z" fill="var(--surface)"/>
    <!-- yüz -->
    <ellipse cx="100" cy="106" rx="54" ry="56" fill="var(--skin)"/>
    <ellipse class="h-blush" cx="66" cy="128" rx="10" ry="6" fill="var(--blush)"/>
    <ellipse class="h-blush" cx="134" cy="128" rx="10" ry="6" fill="var(--blush)"/>
    <!-- kaşlar -->
    <g class="h-brows" stroke="var(--hair-dark)" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M68 88 q10 -5 20 -1"/><path d="M112 87 q10 -4 20 1"/>
    </g>
    <!-- gözler: normal -->
    <g class="e e-normal">
      <g class="h-blink">
        <ellipse cx="78" cy="110" rx="11" ry="14" fill="var(--eye-dark)"/>
        <ellipse cx="78" cy="113" rx="8" ry="10" fill="var(--eye)"/>
        <circle cx="74" cy="105" r="4" fill="#fff"/><circle cx="82" cy="116" r="2" fill="#fff"/>
        <ellipse cx="122" cy="110" rx="11" ry="14" fill="var(--eye-dark)"/>
        <ellipse cx="122" cy="113" rx="8" ry="10" fill="var(--eye)"/>
        <circle cx="118" cy="105" r="4" fill="#fff"/><circle cx="126" cy="116" r="2" fill="#fff"/>
      </g>
      <path d="M64 99 q14 -10 28 0 M108 99 q14 -10 28 0" stroke="var(--eye-dark)" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </g>
    <!-- gözler: mutlu ^^ -->
    <g class="e e-happy" stroke="var(--eye-dark)" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M67 114 q11 -14 22 0"/><path d="M111 114 q11 -14 22 0"/>
    </g>
    <!-- gözler: yıldız -->
    <g class="e e-star" fill="var(--star)">
      <path d="M78 96 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z"/>
      <path d="M122 96 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1z"/>
    </g>
    <!-- gözler: şaşkın -->
    <g class="e e-wide">
      <circle cx="78" cy="110" r="12" fill="#fff" stroke="var(--eye-dark)" stroke-width="3"/>
      <circle cx="78" cy="111" r="4.5" fill="var(--eye-dark)"/>
      <circle cx="122" cy="110" r="12" fill="#fff" stroke="var(--eye-dark)" stroke-width="3"/>
      <circle cx="122" cy="111" r="4.5" fill="var(--eye-dark)"/>
    </g>
    <!-- ağız -->
    <path class="m m-smile" d="M91 135 q9 8 18 0" stroke="var(--mouth)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path class="m m-open" d="M89 133 q11 1 22 0 q-2 13 -11 13 q-9 0 -11 -13z" fill="var(--mouth)"/>
    <ellipse class="m m-o" cx="100" cy="139" rx="6" ry="7" fill="var(--mouth)"/>
    <path class="m m-flat" d="M92 138 q4 -3 8 0 q4 3 8 0" stroke="var(--mouth)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <!-- kahkül -->
    <path d="M44 104 Q38 46 100 42 Q162 46 156 104 L148 80 L136 96 L126 70 L110 90 L100 66 L88 90 L74 70 L64 96 L52 80 Z" fill="var(--hair)"/>
    <path d="M100 42 Q80 44 70 56" stroke="var(--hair-light)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <!-- efektler -->
    <path class="fx fx-sweat" d="M152 84 q8 12 0 16 q-8 -4 0 -16z" fill="var(--sweat)"/>
    <g class="fx fx-spark" fill="var(--star)">
      <path d="M22 100 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/>
      <path d="M176 120 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/>
    </g>
    <g class="fx fx-think" fill="var(--muted)">
      <circle cx="166" cy="96" r="3"/><circle cx="175" cy="86" r="4"/><circle cx="186" cy="74" r="5"/>
    </g>
  </g>
</svg>`;

  let moodTimer = null;

  function mount(el) {
    el.innerHTML = SVG;
    setMood('idle');
  }

  // mood: idle | happy | excited | shocked | think. ms verilirse sonra idle'a döner.
  function setMood(mood, ms) {
    document.querySelectorAll('.hana').forEach((svg) => {
      svg.dataset.mood = mood;
      svg.classList.remove('h-pop');
      void svg.getBoundingClientRect();
      svg.classList.add('h-pop');
    });
    clearTimeout(moodTimer);
    if (ms) moodTimer = setTimeout(() => setMood('idle'), ms);
  }

  root.HanaCharacter = { mount, setMood, SVG };
})(globalThis);
