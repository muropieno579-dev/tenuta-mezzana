import React, { useEffect, useState } from 'react';
import htm from 'htm';
import { ArrowDown, Sparkles, UtensilsCrossed, Sprout } from 'lucide-react';
import { tField } from './translator.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

export function HeroSection({ settings, lang }) {
  const [scrollY, setScrollY] = useState(0);
  const ui = UI_STRINGS[lang] || UI_STRINGS.it;

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const parallaxOffset = Math.min(scrollY * 0.32, 180);

  return html`
    <section
      id="top"
      className="relative min-h-[92vh] sm:min-h-screen flex items-end sm:items-center overflow-hidden bg-ulivo"
    >
      <!-- Immagine Hero con Parallasse -->
      <div
        className="absolute inset-0 will-change-transform"
        style=${{ transform: `translate3d(0, ${parallaxOffset}px, 0) scale(1.08)` }}
      >
        <img
          src=${settings.heroImage}
          alt=${tField(settings.estateName, lang)}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ulivo via-ulivo/55 to-ulivo/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ulivo/75 via-transparent to-transparent" />
      </div>

      <!-- Contenuto Hero -->
      <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-28 pb-16 sm:py-24">
        <div className="max-w-2xl animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pietra/15 border border-oro/40 backdrop-blur-md text-oroLight text-xs font-semibold tracking-wide uppercase mb-5">
            <${Sparkles} className="w-3.5 h-3.5 text-oro" />
            <span>${ui.hero.badge}</span>
          </div>

          <h1 className="font-serif text-5xl sm:text-7xl font-semibold text-pietra leading-[0.98] tracking-tight drop-shadow-sm">
            ${tField(settings.estateName, lang)}
          </h1>

          <p className="mt-4 font-serif italic text-xl sm:text-2xl text-oroLight/95 leading-snug">
            ${tField(settings.heroSubtitle, lang)}
          </p>

          <p className="mt-4 text-sm sm:text-base text-pietra/85 leading-relaxed max-w-xl">
            ${tField(settings.heroDescription, lang)}
          </p>

          <!-- CTA Buttons -->
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#menu"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-oro text-ulivo font-semibold text-sm shadow-luxury hover:bg-oroLight transition-all active:scale-[0.98]"
            >
              <${UtensilsCrossed} className="w-4 h-4" />
              <span>${ui.hero.ctaMenu}</span>
            </a>
            <a
              href="#terroir"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-pietra/15 text-pietra border border-pietra/35 backdrop-blur-md font-semibold text-sm hover:bg-pietra/25 transition-all active:scale-[0.98]"
            >
              <${Sprout} className="w-4 h-4 text-oroLight" />
              <span>${ui.hero.ctaTerroir}</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Scroll indicator -->
      <a
        href="#terroir"
        className="hidden sm:flex absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1.5 text-pietra/75 hover:text-oroLight transition-colors text-xs tracking-wider uppercase"
      >
        <span>${ui.hero.scrollHint}</span>
        <${ArrowDown} className="w-4 h-4 animate-bounce" />
      </a>
    </section>
  `;
}
