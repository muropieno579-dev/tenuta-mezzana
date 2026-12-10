import React from 'react';
import htm from 'htm';
import { MapPin, Phone, Clock, ShieldCheck } from 'lucide-react';
import { tField } from './translator.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

export function Footer({ settings, lang, onOpenAdmin }) {
  const ui = UI_STRINGS[lang] || UI_STRINGS.it;

  return html`
    <footer className="bg-ulivo text-pietra pt-14 pb-10 px-4 sm:px-6 border-t border-oro/30">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-pietra/15">
          <!-- Identità & Dove Siamo -->
          <div>
            <div className="font-serif text-3xl font-semibold text-oroLight">
              ${tField(settings.estateName, lang)}
            </div>
            <p className="mt-2 text-xs sm:text-sm text-pietra/75 leading-relaxed">
              ${tField(settings.heroSubtitle, lang)}
            </p>
            <div className="mt-4 flex items-start gap-2 text-xs sm:text-sm text-pietra/85">
              <${MapPin} className="w-4 h-4 text-oro shrink-0 mt-0.5" />
              <span>${settings.address}</span>
            </div>
          </div>

          <!-- Prenotazioni & Contatti -->
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-oroLight mb-3">
              ${ui.footer.contactsTitle}
            </h4>
            <div className="space-y-2 text-sm text-pietra/85">
              <div className="flex items-center gap-2">
                <${Phone} className="w-4 h-4 text-oro shrink-0" />
                <span>${settings.phone}</span>
              </div>
              <div className="text-xs text-pietra/75">${settings.email}</div>
              <div className="text-xs text-pietra/70 pt-1">
                ${tField(settings.reservationNote, lang)}
              </div>
            </div>
          </div>

          <!-- Orari -->
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-oroLight mb-3">
              ${ui.footer.hoursTitle}
            </h4>
            <div className="flex items-start gap-2 text-sm text-pietra/85">
              <${Clock} className="w-4 h-4 text-oro shrink-0 mt-0.5" />
              <span>${tField(settings.openingHours, lang) || ui.footer.hoursValue}</span>
            </div>
          </div>
        </div>

        <!-- Bottom bar con Pulsante discreto Admin -->
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-pietra/65">
          <div>© ${new Date().getFullYear()} ${ui.footer.rights}</div>

          <div className="flex flex-col sm:flex-row items-center gap-2">
            <span className="text-[11px] text-pietra/55">${ui.footer.adminHint}</span>
            <button
              type="button"
              onClick=${onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pietra/10 hover:bg-oro/25 border border-pietra/20 text-pietra/85 hover:text-oroLight transition-all text-xs font-medium"
            >
              <${ShieldCheck} className="w-3.5 h-3.5 text-oro" />
              <span>${ui.footer.adminBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  `;
}
