import React from 'react';
import htm from 'htm';
import { X, Wine, AlertTriangle, Sprout, Quote, Sparkles } from 'lucide-react';
import { tField } from './translator.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

export function DishModal({ dish, terroirItems, quotes, lang, onClose }) {
  if (!dish) return null;

  const ui = UI_STRINGS[lang] || UI_STRINGS.it;
  const linkedTerroirs = terroirItems.filter((t) => (dish.terroirIds || []).includes(t.id));
  const primaryTerroir = linkedTerroirs[0] || terroirItems[0];
  const dishQuote = quotes.find((q) => q.id === dish.quoteId);
  const allergensList = tField(dish.allergens, lang);

  return html`
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-antracite/70 backdrop-blur-sm p-0 sm:p-6"
      onClick=${onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-pietra shadow-2xl border border-oro/25 animate-modal-in"
        onClick=${(e) => e.stopPropagation()}
      >
        <!-- Pulsante Chiudi -->
        <button
          type="button"
          onClick=${onClose}
          aria-label=${ui.modal.close}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-ulivo/85 text-pietra hover:bg-ulivo flex items-center justify-center backdrop-blur-md shadow-md transition-transform active:scale-95"
        >
          <${X} className="w-5 h-5" />
        </button>

        <!-- Hero Foto Piatto -->
        <div className="relative h-64 sm:h-80 bg-ulivo/15 overflow-hidden">
          <img
            src=${dish.image}
            alt=${tField(dish.name, lang)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-antracite/80 via-antracite/20 to-transparent" />

          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              ${dish.soldOut &&
              html`
                <span className="inline-block px-3 py-1 rounded-full bg-terracotta text-pietra text-xs font-bold uppercase tracking-wider mb-2">
                  ${ui.menu.unavailable}
                </span>
              `}
              <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-pietra leading-tight">
                ${tField(dish.name, lang)}
              </h3>
            </div>
            <div className="px-4 py-1.5 rounded-full bg-oro text-ulivo font-bold text-lg shadow-md">
              € ${Number(dish.price || 0).toFixed(2).replace('.', ',')}
            </div>
          </div>
        </div>

        <!-- Corpo dettagli -->
        <div className="p-5 sm:p-8 space-y-6">
          <!-- Descrizione -->
          <p className="text-base sm:text-lg text-antracite/90 leading-relaxed">
            ${tField(dish.description, lang)}
          </p>

          <!-- Sezione "Dalla Terra al Piatto" con foto del campo -->
          ${primaryTerroir &&
          html`
            <div className="rounded-2xl bg-white border border-ulivo/10 p-4 sm:p-5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta mb-3">
                <${Sprout} className="w-4 h-4" />
                <span>${ui.modal.originStory}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 items-center">
                <img
                  src=${primaryTerroir.image}
                  alt=${tField(primaryTerroir.title, lang)}
                  className="w-full sm:w-36 h-28 rounded-xl object-cover shrink-0 border border-oro/25"
                />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    ${linkedTerroirs.map(
                      (t) => html`
                        <span
                          key=${t.id}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-ulivo/10 text-ulivo text-xs font-semibold"
                        >
                          <${Sparkles} className="w-3 h-3 text-oro" />
                          <span>${tField(t.title, lang)}</span>
                        </span>
                      `
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-antracite/75 leading-relaxed">
                    ${tField(primaryTerroir.story, lang)}
                  </p>
                </div>
              </div>
            </div>
          `}

          <!-- Griglia Abbinamento Vino + Allergeni -->
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-ulivo text-pietra p-4 sm:p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-oro/20 text-oroLight flex items-center justify-center shrink-0">
                <${Wine} className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-oroLight">
                  ${ui.menu.winePairing}
                </div>
                <div className="mt-1 text-sm font-medium leading-snug">
                  ${tField(dish.winePairing, lang) || 'Negroamaro del Salento IGP'}
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-pietraDark/80 border border-terracotta/20 p-4 sm:p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-terracotta/15 text-terracotta flex items-center justify-center shrink-0">
                <${AlertTriangle} className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-terracotta">
                  ${ui.menu.allergens}
                </div>
                <div className="mt-1 text-sm text-antracite/85 font-medium leading-snug">
                  ${allergensList || ui.modal.noAllergens}
                </div>
              </div>
            </div>
          </div>

          <!-- Citazione dedicata al piatto -->
          ${dishQuote &&
          html`
            <div className="rounded-2xl bg-gradient-to-br from-oro/10 via-pietra to-terracotta/10 border border-oro/30 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ulivo/75">
                  <${Quote} className="w-3.5 h-3.5 text-oro" />
                  <span>${ui.menu.dishQuote}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/80 text-terracotta border border-terracotta/20">
                  ${dishQuote.kind === 'popular'
                    ? ui.menu.popularQuoteTag
                    : ui.menu.literaryQuoteTag}
                </span>
              </div>
              <blockquote className="font-serif italic text-xl sm:text-2xl text-ulivo leading-snug">
                “${tField(dishQuote.text, lang)}”
              </blockquote>
              ${tField(dishQuote.explanation, lang) &&
              html`
                <p className="mt-2 text-xs sm:text-sm text-antracite/75">
                  ${tField(dishQuote.explanation, lang)}
                </p>
              `}
              <div className="mt-2 text-xs font-semibold text-terracotta">
                — ${dishQuote.author}
              </div>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}
