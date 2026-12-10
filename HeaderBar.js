import React, { useState, useEffect } from 'react';
import htm from 'htm';
import { Globe, MapPin, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGUAGES, tField } from './translator.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

export function HeaderBar({ settings, lang, setLang }) {
  const [scrolled, setScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const ui = UI_STRINGS[lang] || UI_STRINGS.it;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];

  return html`
    <header
      className=${`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-pietra/95 backdrop-blur-md border-b border-oro/20 shadow-sm py-2.5'
          : 'bg-gradient-to-b from-ulivo/85 via-ulivo/45 to-transparent py-3.5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
        <!-- Brand -->
        <a href="#top" className="flex items-center gap-2.5 group min-w-0">
          <div
            className=${`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
              scrolled
                ? 'bg-ulivo text-oro border-oro/40'
                : 'bg-pietra/15 text-oroLight border-pietra/30 backdrop-blur-sm'
            }`}
          >
            <span className="font-serif font-bold text-lg tracking-tight">TM</span>
          </div>
          <div className="min-w-0">
            <div
              className=${`font-serif font-semibold text-lg sm:text-xl leading-none truncate transition-colors ${
                scrolled ? 'text-ulivo' : 'text-pietra'
              }`}
            >
              ${tField(settings.estateName, lang)}
            </div>
            <div
              className=${`text-[10px] sm:text-xs flex items-center gap-1 mt-0.5 truncate ${
                scrolled ? 'text-terracotta' : 'text-pietra/80'
              }`}
            >
              <${MapPin} className="w-3 h-3 shrink-0" />
              <span className="truncate">${settings.locationShort}</span>
            </div>
          </div>
        </a>

        <!-- Desktop Anchor Nav -->
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          <a
            href="#terroir"
            className=${`transition-colors hover:text-oro ${
              scrolled ? 'text-antracite/80' : 'text-pietra/90'
            }`}
          >
            ${ui.nav.terroir}
          </a>
          <a
            href="#menu"
            className=${`transition-colors hover:text-oro ${
              scrolled ? 'text-antracite/80' : 'text-pietra/90'
            }`}
          >
            ${ui.nav.menu}
          </a>
        </nav>

        <!-- Language Selector (Compact pills on desktop, clean dropdown on mobile) -->
        <div className="relative flex items-center gap-1.5">
          <!-- Desktop pills -->
          <div
            className=${`hidden sm:flex items-center p-1 rounded-full border ${
              scrolled
                ? 'bg-pietraDark/70 border-oro/25'
                : 'bg-ulivo/55 border-pietra/25 backdrop-blur-md'
            }`}
            role="group"
            aria-label="Language selector"
          >
            ${SUPPORTED_LANGUAGES.map((l) => {
              const active = l.code === lang;
              return html`
                <button
                  key=${l.code}
                  type="button"
                  onClick=${() => setLang(l.code)}
                  className=${`px-2.5 py-1 rounded-full text-xs font-semibold transition-all flex items-center gap-1 ${
                    active
                      ? 'bg-oro text-ulivo shadow-sm'
                      : scrolled
                      ? 'text-antracite/75 hover:text-ulivo'
                      : 'text-pietra/85 hover:text-pietra'
                  }`}
                >
                  <span>${l.flag}</span>
                  <span>${l.short}</span>
                </button>
              `;
            })}
          </div>

          <!-- Mobile dropdown button -->
          <div className="sm:hidden relative">
            <button
              type="button"
              onClick=${() => setLangOpen((o) => !o)}
              className=${`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                scrolled
                  ? 'bg-ulivo text-pietra border-oro/40'
                  : 'bg-ulivo/75 text-pietra border-pietra/30 backdrop-blur-md'
              }`}
              aria-expanded=${langOpen}
            >
              <${Globe} className="w-3.5 h-3.5 text-oro" />
              <span>${currentLang.flag} ${currentLang.short}</span>
              <${ChevronDown} className=${`w-3.5 h-3.5 transition-transform ${langOpen ? 'rotate-180' : ''}`} />
            </button>

            ${langOpen &&
            html`
              <div
                className="absolute right-0 mt-2 w-40 rounded-2xl bg-pietra border border-oro/30 shadow-luxury py-1.5 z-50 animate-modal-in"
              >
                ${SUPPORTED_LANGUAGES.map((l) => {
                  const active = l.code === lang;
                  return html`
                    <button
                      key=${l.code}
                      type="button"
                      onClick=${() => {
                        setLang(l.code);
                        setLangOpen(false);
                      }}
                      className=${`w-full px-3.5 py-2 text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                        active ? 'bg-oro/20 text-ulivo' : 'text-antracite hover:bg-pietraDark'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>${l.flag}</span>
                        <span>${l.label}</span>
                      </span>
                      <span className="text-[10px] opacity-65">${l.short}</span>
                    </button>
                  `;
                })}
              </div>
            `}
          </div>
        </div>
      </div>
    </header>
  `;
}
