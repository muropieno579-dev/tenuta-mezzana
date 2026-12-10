import React, { useMemo } from 'react';
import htm from 'htm';
import {
  Search,
  Wine,
  Sprout,
  Quote,
  Sparkles,
  ChevronRight,
  FilterX,
  Utensils,
} from 'lucide-react';
import { tField } from './translator.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

function QuoteSeparator({ quote, lang, ui }) {
  if (!quote) return null;
  return html`
    <div className="my-10 sm:my-14 rounded-3xl bg-gradient-to-r from-ulivo via-ulivoLight to-ulivo text-pietra p-6 sm:p-9 shadow-luxury relative overflow-hidden">
      <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-oro/10 blur-xl pointer-events-none" />
      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-oro/20 border border-oro/40 text-oroLight text-[10px] font-bold uppercase tracking-widest mb-3">
          <${Quote} className="w-3 h-3" />
          <span>
            ${quote.kind === 'popular' ? ui.menu.popularQuoteTag : ui.menu.literaryQuoteTag}
          </span>
        </div>
        <blockquote className="font-serif italic text-2xl sm:text-3xl text-pietra leading-snug">
          “${tField(quote.text, lang)}”
        </blockquote>
        ${tField(quote.explanation, lang) &&
        html`
          <p className="mt-2.5 text-xs sm:text-sm text-pietra/80 max-w-2xl mx-auto leading-relaxed">
            ${tField(quote.explanation, lang)}
          </p>
        `}
        <div className="mt-3 text-xs font-semibold tracking-wide text-oroLight uppercase">
          — ${quote.author}
        </div>
      </div>
    </div>
  `;
}

export function MenuSection({
  categories,
  dishes,
  terroirItems,
  quotes,
  lang,
  activeCategory,
  setActiveCategory,
  searchQuery,
  setSearchQuery,
  selectedTerroirId,
  onClearTerroir,
  onOpenDish,
}) {
  const ui = UI_STRINGS[lang] || UI_STRINGS.it;

  const activeTerroir = useMemo(
    () => terroirItems.find((t) => t.id === selectedTerroirId) || null,
    [terroirItems, selectedTerroirId]
  );

  const visibleDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dishes.filter((d) => {
      if (d.hidden) return false;
      if (activeCategory !== 'all' && d.categoryId !== activeCategory) return false;
      if (selectedTerroirId && !(d.terroirIds || []).includes(selectedTerroirId)) return false;
      if (!q) return true;
      const haystack = [
        tField(d.name, lang),
        tField(d.description, lang),
        tField(d.winePairing, lang),
        tField(d.name, 'it'),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [dishes, activeCategory, selectedTerroirId, searchQuery, lang]);

  const categoriesToRender = useMemo(() => {
    const filteredCats =
      activeCategory === 'all'
        ? categories
        : categories.filter((c) => c.id === activeCategory);
    return filteredCats
      .map((cat) => ({
        category: cat,
        items: visibleDishes.filter((d) => d.categoryId === cat.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, activeCategory, visibleDishes]);

  return html`
    <section id="menu" className="py-16 sm:py-24 px-4 sm:px-6 bg-pietraDark/45 border-t border-oro/20">
      <div className="max-w-6xl mx-auto">
        <!-- Intestazione -->
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-terracotta mb-2.5">
            <${Utensils} className="w-4 h-4" />
            <span>${ui.menu.eyebrow}</span>
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-ulivo">
            ${ui.menu.title}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-antracite/75">
            ${ui.menu.subtitle}
          </p>
        </div>

        <!-- Barra Sticky Filtri Categorie + Ricerca -->
        <div className="sticky top-14 sm:top-16 z-30 bg-pietra/95 backdrop-blur-md border border-oro/25 rounded-2xl sm:rounded-full p-2.5 shadow-card mb-8 space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick=${() => setActiveCategory('all')}
              className=${`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeCategory === 'all'
                  ? 'bg-ulivo text-pietra shadow-sm'
                  : 'bg-pietraDark/70 text-antracite/80 hover:bg-oro/20 hover:text-ulivo'
              }`}
            >
              ${ui.menu.allCategories}
            </button>

            ${categories.map((cat) => {
              const active = activeCategory === cat.id;
              return html`
                <button
                  key=${cat.id}
                  type="button"
                  onClick=${() => setActiveCategory(cat.id)}
                  className=${`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-ulivo text-pietra shadow-sm'
                      : 'bg-pietraDark/70 text-antracite/80 hover:bg-oro/20 hover:text-ulivo'
                  }`}
                >
                  ${tField(cat.name, lang)}
                </button>
              `;
            })}
          </div>

          <!-- Search Input -->
          <div className="relative sm:w-64 shrink-0">
            <${Search} className="w-4 h-4 text-antracite/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value=${searchQuery}
              onInput=${(e) => setSearchQuery(e.target.value)}
              placeholder=${ui.menu.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-ulivo/15 text-xs sm:text-sm text-antracite placeholder:text-antracite/45 focus:outline-none focus:border-oro"
            />
          </div>
        </div>

        <!-- Banner filtro materia prima attivo -->
        ${activeTerroir &&
        html`
          <div className="mb-8 rounded-2xl bg-oro/15 border border-oro/40 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-sm text-ulivo font-medium">
              <${Sprout} className="w-4 h-4 text-terracotta shrink-0" />
              <span>
                <strong className="font-semibold">${ui.terroir.activeFieldBadge}:</strong>${' '}
                ${tField(activeTerroir.title, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick=${onClearTerroir}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ulivo text-pietra text-xs font-semibold hover:bg-ulivoLight"
            >
              <${FilterX} className="w-3.5 h-3.5" />
              <span>${ui.terroir.clearFieldFilter}</span>
            </button>
          </div>
        `}

        <!-- Lista Categorie & Piatti + Separatori Poetici -->
        ${categoriesToRender.length === 0
          ? html`
              <div className="text-center py-16 px-6 rounded-3xl bg-white border border-ulivo/10">
                <p className="font-serif text-2xl text-ulivo mb-3">${ui.menu.emptyState}</p>
                <button
                  type="button"
                  onClick=${() => {
                    setActiveCategory('all');
                    setSearchQuery('');
                    onClearTerroir();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ulivo text-pietra text-xs font-semibold"
                >
                  ${ui.menu.resetFilters}
                </button>
              </div>
            `
          : categoriesToRender.map(({ category, items }, idx) => {
              const separatorQuote =
                quotes.find((q) => q.id === category.quoteId) ||
                quotes[idx % Math.max(quotes.length, 1)];
              const isTasting = category.id === 'degustazione';

              return html`
                <div key=${category.id} className="mb-12 last:mb-0">
                  <!-- Intestazione Categoria -->
                  <div className="flex items-baseline justify-between gap-4 border-b border-oro/30 pb-3 mb-6">
                    <div>
                      <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-ulivo">
                        ${tField(category.name, lang)}
                      </h3>
                      ${tField(category.subtitle, lang) &&
                      html`
                        <p className="text-xs sm:text-sm text-antracite/70 mt-1">
                          ${tField(category.subtitle, lang)}
                        </p>
                      `}
                    </div>
                    <span className="text-xs font-bold text-oro uppercase tracking-wider shrink-0">
                      ${items.length} ${items.length === 1 ? 'proposta' : 'proposte'}
                    </span>
                  </div>

                  <!-- Griglia Card Piatti -->
                  <div
                    className=${`grid gap-5 sm:gap-6 ${
                      isTasting ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                    }`}
                  >
                    ${items.map((dish) => {
                      const dishTerroirs = terroirItems.filter((t) =>
                        (dish.terroirIds || []).includes(t.id)
                      );
                      return html`
                        <article
                          key=${dish.id}
                          onClick=${() => onOpenDish(dish)}
                          role="button"
                          tabIndex="0"
                          onKeyDown=${(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onOpenDish(dish);
                            }
                          }}
                          className=${`group cursor-pointer rounded-3xl overflow-hidden bg-white border transition-all duration-300 shadow-card hover:shadow-luxury hover:-translate-y-1 flex flex-col ${
                            isTasting
                              ? 'border-oro/45 ring-1 ring-oro/20'
                              : 'border-ulivo/10'
                          } ${dish.soldOut ? 'opacity-75' : ''}`}
                        >
                          <!-- Immagine Piatto -->
                          <div className=${`relative overflow-hidden bg-ulivo/10 ${isTasting ? 'h-56' : 'h-48'}`}>
                            <img
                              src=${dish.image}
                              alt=${tField(dish.name, lang)}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-antracite/60 via-transparent to-transparent" />

                            <!-- Prezzo Badge -->
                            <div className="absolute top-3.5 right-3.5 px-3.5 py-1 rounded-full bg-pietra/95 backdrop-blur-sm text-ulivo font-bold text-sm shadow-sm border border-oro/30">
                              € ${Number(dish.price || 0).toFixed(2).replace('.', ',')}
                            </div>

                            ${isTasting &&
                            html`
                              <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-oro text-ulivo text-[10px] font-bold uppercase tracking-wider shadow-sm">
                                <${Sparkles} className="w-3 h-3" />
                                <span>${ui.menu.setMenuBadge}</span>
                              </div>
                            `}

                            ${dish.soldOut &&
                            html`
                              <div className="absolute inset-0 bg-antracite/55 backdrop-blur-[1px] flex items-center justify-center p-4">
                                <span className="px-4 py-1.5 rounded-full bg-terracotta text-pietra text-xs font-bold uppercase tracking-wider shadow">
                                  ${ui.menu.unavailable}
                                </span>
                              </div>
                            `}
                          </div>

                          <!-- Contenuto Card -->
                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div>
                              <h4 className="font-serif text-2xl font-semibold text-ulivo leading-snug group-hover:text-terracotta transition-colors">
                                ${tField(dish.name, lang)}
                              </h4>
                              <p className="mt-2 text-xs sm:text-sm text-antracite/75 leading-relaxed line-clamp-3">
                                ${tField(dish.description, lang)}
                              </p>
                              ${isTasting &&
                              html`
                                <p className="mt-2 text-[11px] font-medium text-terracotta">
                                  ${ui.menu.setMenuNote}
                                </p>
                              `}
                            </div>

                            <div className="space-y-2.5 pt-3 border-t border-ulivo/10">
                              <!-- Tag materie prime collegate -->
                              ${dishTerroirs.length > 0 &&
                              html`
                                <div className="flex flex-wrap gap-1.5">
                                  ${dishTerroirs.map(
                                    (t) => html`
                                      <span
                                        key=${t.id}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pietraDark text-ulivo text-[10px] font-semibold"
                                      >
                                        <${Sprout} className="w-2.5 h-2.5 text-oro" />
                                        <span>${tField(t.originBadge, lang)}</span>
                                      </span>
                                    `
                                  )}
                                </div>
                              `}

                              <div className="flex items-center justify-between text-xs">
                                <span className="inline-flex items-center gap-1.5 text-antracite/70 truncate max-w-[65%]">
                                  <${Wine} className="w-3.5 h-3.5 text-terracotta shrink-0" />
                                  <span className="truncate">${tField(dish.winePairing, lang)}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold text-ulivo group-hover:text-oro transition-colors shrink-0">
                                  <span>Dettagli</span>
                                  <${ChevronRight} className="w-3.5 h-3.5" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>
                      `;
                    })}
                  </div>

                  <!-- Separatore poetico tra categorie -->
                  ${idx < categoriesToRender.length - 1 &&
                  separatorQuote &&
                  html`<${QuoteSeparator} quote=${separatorQuote} lang=${lang} ui=${ui} />`}
                </div>
              `;
            })}
      </div>
    </section>
  `;
}
