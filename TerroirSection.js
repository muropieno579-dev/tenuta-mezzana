import React from 'react';
import htm from 'htm';
import { Sprout, ArrowRight, FilterX, Sparkles } from 'lucide-react';
import { tField } from './translator.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

export function TerroirSection({
  terroirItems,
  dishes,
  lang,
  selectedTerroirId,
  onSelectTerroir,
  onOpenDish,
}) {
  const ui = UI_STRINGS[lang] || UI_STRINGS.it;

  return html`
    <section id="terroir" className="py-16 sm:py-24 px-4 sm:px-6 bg-pietra relative overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <!-- Intestazione -->
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-terracotta mb-2.5">
              <${Sprout} className="w-4 h-4" />
              <span>${ui.terroir.eyebrow}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-ulivo leading-tight">
              ${ui.terroir.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-antracite/75 leading-relaxed">
              ${ui.terroir.subtitle}
            </p>
          </div>

          ${selectedTerroirId &&
          html`
            <button
              type="button"
              onClick=${() => onSelectTerroir(null)}
              className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-terracotta text-pietra text-xs font-semibold shadow-sm hover:bg-terracotta/90 transition-all"
            >
              <${FilterX} className="w-3.5 h-3.5" />
              <span>${ui.terroir.clearFieldFilter}</span>
            </button>
          `}
        </div>

        <!-- Griglia immersiva Campi & Materie Prime -->
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          ${terroirItems.map((item) => {
            const isSelected = selectedTerroirId === item.id;
            const linkedDishes = dishes.filter(
              (d) => !d.hidden && (d.terroirIds || []).includes(item.id)
            );

            return html`
              <article
                key=${item.id}
                className=${`group rounded-3xl overflow-hidden bg-white border transition-all duration-300 shadow-card hover:shadow-luxury flex flex-col ${
                  isSelected ? 'border-oro ring-2 ring-oro/30' : 'border-ulivo/10'
                }`}
              >
                <!-- Foto Campo con hover zoom morbido -->
                <div className="relative h-56 sm:h-64 overflow-hidden bg-ulivo/10">
                  <img
                    src=${item.image}
                    alt=${tField(item.title, lang)}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ulivo/80 via-ulivo/20 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-oro/90 text-ulivo text-[10px] font-bold uppercase tracking-wider mb-2">
                        <${Sparkles} className="w-3 h-3" />
                        <span>${tField(item.originBadge, lang)}</span>
                      </span>
                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-pietra leading-tight">
                        ${tField(item.title, lang)}
                      </h3>
                    </div>
                  </div>
                </div>

                <!-- Racconto raccolta + Piatti collegati -->
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-terracotta mb-1.5">
                      ${ui.terroir.harvestLabel}
                    </div>
                    <p className="text-sm text-antracite/80 leading-relaxed">
                      ${tField(item.story, lang)}
                    </p>
                  </div>

                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-ulivo/70 mb-2">
                      ${ui.terroir.linkedDishes} (${linkedDishes.length})
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      ${linkedDishes.slice(0, 4).map(
                        (dish) => html`
                          <button
                            key=${dish.id}
                            type="button"
                            onClick=${() => onOpenDish(dish)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pietra hover:bg-oro/20 border border-ulivo/15 text-xs font-medium text-ulivo transition-colors text-left"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-oro shrink-0" />
                            <span className="truncate max-w-[200px]">${tField(dish.name, lang)}</span>
                          </button>
                        `
                      )}
                    </div>

                    <a
                      href="#menu"
                      onClick=${() => onSelectTerroir(isSelected ? null : item.id)}
                      className=${`inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-terracotta text-pietra'
                          : 'bg-ulivo text-pietra hover:bg-ulivoLight'
                      }`}
                    >
                      <span>
                        ${isSelected ? ui.terroir.clearFieldFilter : ui.terroir.filterByField}
                      </span>
                      <${ArrowRight} className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            `;
          })}
        </div>
      </div>
    </section>
  `;
}
