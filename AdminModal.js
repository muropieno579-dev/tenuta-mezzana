import React, { useState } from 'react';
import htm from 'htm';
import {
  X,
  Lock,
  Plus,
  Trash2,
  Edit3,
  Save,
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  Image as ImageIcon,
  Languages,
  Settings,
  Utensils,
  Sprout,
  Quote,
} from 'lucide-react';
import {
  SUPPORTED_LANGUAGES,
  buildMultilingualField,
  tField,
} from './translator.js';
import { exportCmsJson } from './storage.js';
import { UI_STRINGS } from './uiTranslations.js';

const html = htm.bind(React.createElement);

function readFileAsDataUrl(file, onLoad) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') onLoad(reader.result);
  };
  reader.readAsDataURL(file);
}

export function AdminModal({
  isOpen,
  onClose,
  data,
  onUpdateData,
  onResetDefault,
  lang,
}) {
  const ui = UI_STRINGS[lang] || UI_STRINGS.it;
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState('dishes');
  const [toast, setToast] = useState('');

  // Stati editor per Piatti, Campi, Citazioni, Traduzioni
  const [editingDish, setEditingDish] = useState(null);
  const [editingTerroir, setEditingTerroir] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);

  // Stato tab Lingue
  const [transSection, setTransSection] = useState('dishes');
  const [transTargetLang, setTransTargetLang] = useState('en');

  if (!isOpen) return null;

  const showToast = (msg) => {
    setToast(msg || ui.admin.savedToast);
    setTimeout(() => setToast(''), 2600);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    const expectedPin = String(data.settings?.adminPin || '1234');
    if (pinInput.trim() === expectedPin) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  /* -------------------- PIATTI CRUD -------------------- */
  const startNewDish = () => {
    setEditingDish({
      id: `dish-${Date.now()}`,
      categoryId: data.categories[1]?.id || 'antipasti',
      price: 14,
      image: './tagliere.jpg',
      soldOut: false,
      hidden: false,
      terroirIds: [data.terroir[0]?.id].filter(Boolean),
      quoteId: data.quotes[0]?.id || '',
      name: { it: '', en: '', fr: '', de: '', es: '' },
      description: { it: '', en: '', fr: '', de: '', es: '' },
      allergens: { it: '', en: '', fr: '', de: '', es: '' },
      winePairing: { it: '', en: '', fr: '', de: '', es: '' },
      _isNew: true,
    });
  };

  const autoTranslateDishDraft = (force = true) => {
    if (!editingDish) return;
    setEditingDish((prev) => ({
      ...prev,
      name: buildMultilingualField(prev.name.it || '', prev.name, force),
      description: buildMultilingualField(prev.description.it || '', prev.description, force),
      allergens: buildMultilingualField(prev.allergens.it || '', prev.allergens, force),
      winePairing: buildMultilingualField(prev.winePairing.it || '', prev.winePairing, force),
    }));
    showToast('Traduzioni automatiche generate per EN / FR / DE / ES');
  };

  const saveDishDraft = (e) => {
    e.preventDefault();
    if (!editingDish?.name?.it?.trim()) return;
    const clean = {
      ...editingDish,
      price: Number(editingDish.price) || 0,
      name: buildMultilingualField(editingDish.name.it, editingDish.name, false),
      description: buildMultilingualField(
        editingDish.description.it || '',
        editingDish.description,
        false
      ),
      allergens: buildMultilingualField(
        editingDish.allergens.it || '',
        editingDish.allergens,
        false
      ),
      winePairing: buildMultilingualField(
        editingDish.winePairing.it || '',
        editingDish.winePairing,
        false
      ),
    };
    const isNew = clean._isNew;
    delete clean._isNew;

    onUpdateData((prev) => ({
      ...prev,
      dishes: isNew
        ? [...prev.dishes, clean]
        : prev.dishes.map((d) => (d.id === clean.id ? clean : d)),
    }));
    setEditingDish(null);
    showToast();
  };

  const toggleDishFlag = (dishId, flag) => {
    onUpdateData((prev) => ({
      ...prev,
      dishes: prev.dishes.map((d) =>
        d.id === dishId ? { ...d, [flag]: !d[flag] } : d
      ),
    }));
    showToast();
  };

  const deleteDish = (dishId) => {
    onUpdateData((prev) => ({
      ...prev,
      dishes: prev.dishes.filter((d) => d.id !== dishId),
    }));
    showToast('Piatto rimosso');
  };

  /* -------------------- CAMPI & TERROIR CRUD -------------------- */
  const startNewTerroir = () => {
    setEditingTerroir({
      id: `terroir-${Date.now()}`,
      image: './terroir-olio.jpg',
      title: { it: '', en: '', fr: '', de: '', es: '' },
      originBadge: { it: 'Tenuta Mezzana', en: 'Tenuta Mezzana', fr: 'Tenuta Mezzana', de: 'Tenuta Mezzana', es: 'Tenuta Mezzana' },
      story: { it: '', en: '', fr: '', de: '', es: '' },
      _isNew: true,
    });
  };

  const saveTerroirDraft = (e) => {
    e.preventDefault();
    if (!editingTerroir?.title?.it?.trim()) return;
    const clean = {
      ...editingTerroir,
      title: buildMultilingualField(editingTerroir.title.it, editingTerroir.title, false),
      originBadge: buildMultilingualField(
        editingTerroir.originBadge.it || '',
        editingTerroir.originBadge,
        false
      ),
      story: buildMultilingualField(editingTerroir.story.it || '', editingTerroir.story, false),
    };
    const isNew = clean._isNew;
    delete clean._isNew;
    onUpdateData((prev) => ({
      ...prev,
      terroir: isNew
        ? [...prev.terroir, clean]
        : prev.terroir.map((t) => (t.id === clean.id ? clean : t)),
    }));
    setEditingTerroir(null);
    showToast();
  };

  const deleteTerroir = (id) => {
    onUpdateData((prev) => ({
      ...prev,
      terroir: prev.terroir.filter((t) => t.id !== id),
    }));
    showToast('Materia prima rimossa');
  };

  /* -------------------- CITAZIONI CRUD -------------------- */
  const startNewQuote = () => {
    setEditingQuote({
      id: `quote-${Date.now()}`,
      kind: 'popular',
      author: 'Proverbio Salentino',
      text: { it: '', en: '', fr: '', de: '', es: '' },
      explanation: { it: '', en: '', fr: '', de: '', es: '' },
      _isNew: true,
    });
  };

  const saveQuoteDraft = (e) => {
    e.preventDefault();
    if (!editingQuote?.text?.it?.trim()) return;
    const clean = {
      ...editingQuote,
      text: buildMultilingualField(editingQuote.text.it, editingQuote.text, false),
      explanation: buildMultilingualField(
        editingQuote.explanation.it || '',
        editingQuote.explanation,
        false
      ),
    };
    const isNew = clean._isNew;
    delete clean._isNew;
    onUpdateData((prev) => ({
      ...prev,
      quotes: isNew
        ? [...prev.quotes, clean]
        : prev.quotes.map((q) => (q.id === clean.id ? clean : q)),
    }));
    setEditingQuote(null);
    showToast();
  };

  const deleteQuote = (id) => {
    onUpdateData((prev) => ({
      ...prev,
      quotes: prev.quotes.filter((q) => q.id !== id),
    }));
    showToast('Citazione eliminata');
  };

  /* -------------------- TRADUZIONI GRANULARI -------------------- */
  const updateTranslationField = (collectionKey, itemId, fieldKey, targetLang, newVal) => {
    onUpdateData((prev) => ({
      ...prev,
      [collectionKey]: prev[collectionKey].map((item) =>
        item.id === itemId
          ? {
              ...item,
              [fieldKey]: {
                ...(item[fieldKey] || {}),
                [targetLang]: newVal,
              },
            }
          : item
      ),
    }));
  };

  const regenerateItemTranslations = (collectionKey, itemId, fields) => {
    onUpdateData((prev) => ({
      ...prev,
      [collectionKey]: prev[collectionKey].map((item) => {
        if (item.id !== itemId) return item;
        const updated = { ...item };
        fields.forEach((f) => {
          updated[f] = buildMultilingualField(item[f]?.it || '', item[f], true);
        });
        return updated;
      }),
    }));
    showToast('Auto-traduzione rigenerata');
  };

  /* -------------------- IMPORT / EXPORT / SETTINGS -------------------- */
  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.dishes || !parsed.settings) throw new Error('Formato non valido');
        onUpdateData(parsed);
        showToast('Database importato con successo');
      } catch (err) {
        alert('File JSON non valido: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  return html`
    <div
      className="fixed inset-0 z-50 bg-antracite/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-5xl max-h-[94vh] flex flex-col rounded-3xl bg-pietra border border-oro/30 shadow-2xl overflow-hidden animate-modal-in">
        <!-- Header CMS -->
        <div className="bg-ulivo text-pietra px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <${Lock} className="w-5 h-5 text-oro" />
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              ${ui.admin.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            ${toast &&
            html`
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-oro text-ulivo text-xs font-bold">
                <${CheckCircle2} className="w-3.5 h-3.5" />
                <span>${toast}</span>
              </span>
            `}
            <button
              type="button"
              onClick=${onClose}
              className="w-9 h-9 rounded-full bg-pietra/10 hover:bg-pietra/20 flex items-center justify-center"
            >
              <${X} className="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Corpo: PIN screen oppure CMS Tabs -->
        ${!unlocked
          ? html`
              <form
                onSubmit=${handleUnlock}
                className="p-6 sm:p-12 max-w-md mx-auto w-full text-center space-y-5"
              >
                <div className="w-14 h-14 mx-auto rounded-full bg-oro/20 text-ulivo flex items-center justify-center">
                  <${Lock} className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-serif text-3xl font-semibold text-ulivo">
                    ${ui.admin.pinTitle}
                  </h3>
                  <p className="mt-2 text-sm text-antracite/75">${ui.admin.pinPrompt}</p>
                </div>

                <div className="rounded-2xl bg-oro/15 border border-oro/35 px-4 py-2.5 text-xs text-ulivo font-medium">
                  ${ui.admin.pinTestNote} <strong className="font-bold text-sm">1234</strong>
                </div>

                <input
                  type="password"
                  inputMode="numeric"
                  value=${pinInput}
                  onInput=${(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="PIN (es. 1234)"
                  autoFocus
                  className="w-full text-center tracking-[0.4em] text-xl font-bold py-3 px-4 rounded-xl bg-white border border-ulivo/25 focus:outline-none focus:border-oro"
                />

                ${pinError &&
                html`<p className="text-xs font-semibold text-terracotta">${ui.admin.pinError}</p>`}

                <div className="flex gap-3 justify-center">
                  <button
                    type="button"
                    onClick=${onClose}
                    className="px-5 py-2.5 rounded-xl border border-ulivo/20 text-sm font-semibold text-antracite hover:bg-pietraDark"
                  >
                    ${ui.admin.cancel}
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-ulivo text-pietra text-sm font-semibold hover:bg-ulivoLight"
                  >
                    ${ui.admin.unlock}
                  </button>
                </div>
              </form>
            `
          : html`
              <div className="flex-1 flex flex-col overflow-hidden">
                <!-- Barra Tabs -->
                <div className="bg-pietraDark/70 border-b border-oro/20 px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                  ${[
                    { id: 'dishes', label: 'Piatti & Menù', icon: Utensils },
                    { id: 'terroir', label: 'Campi & Materie Prime', icon: Sprout },
                    { id: 'quotes', label: 'Citazioni', icon: Quote },
                    { id: 'languages', label: 'Lingue & Traduzioni', icon: Languages },
                    { id: 'settings', label: 'Impostazioni & JSON', icon: Settings },
                  ].map((tab) => {
                    const active = activeTab === tab.id;
                    const Icon = tab.icon;
                    return html`
                      <button
                        key=${tab.id}
                        type="button"
                        onClick=${() => setActiveTab(tab.id)}
                        className=${`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                          active
                            ? 'bg-ulivo text-pietra shadow-sm'
                            : 'bg-white/75 text-antracite hover:bg-oro/20'
                        }`}
                      >
                        <${Icon} className="w-3.5 h-3.5" />
                        <span>${tab.label}</span>
                      </button>
                    `;
                  })}
                </div>

                <!-- Contenuto Tab Scrollabile -->
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
                  ${toast &&
                  html`
                    <div className="sm:hidden rounded-xl bg-oro/25 border border-oro px-3 py-2 text-xs font-bold text-ulivo flex items-center gap-2">
                      <${CheckCircle2} className="w-4 h-4" />
                      <span>${toast}</span>
                    </div>
                  `}

                  <!-- TAB 1: PIATTI -->
                  ${activeTab === 'dishes' &&
                  html`
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-ulivo">
                            Gestione Piatti (${data.dishes.length})
                          </h3>
                          <p className="text-xs text-antracite/70">
                            Aggiungi, modifica o nascondi i piatti. Le altre lingue si auto-traducono automaticamente.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick=${startNewDish}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ulivo text-pietra text-xs font-semibold hover:bg-ulivoLight"
                        >
                          <${Plus} className="w-4 h-4 text-oro" />
                          <span>Nuovo Piatto</span>
                        </button>
                      </div>

                      ${editingDish &&
                      html`
                        <form
                          onSubmit=${saveDishDraft}
                          className="rounded-2xl bg-white border-2 border-oro/50 p-4 sm:p-6 space-y-4 shadow-card"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-ulivo/10 pb-3">
                            <h4 className="font-serif text-xl font-semibold text-ulivo">
                              ${editingDish._isNew ? 'Aggiungi Nuovo Piatto' : 'Modifica Piatto'}
                            </h4>
                            <button
                              type="button"
                              onClick=${() => autoTranslateDishDraft(true)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-oro/20 text-ulivo text-xs font-bold hover:bg-oro/35"
                            >
                              <${Sparkles} className="w-3.5 h-3.5" />
                              <span>Auto-traduci in EN/FR/DE/ES</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Nome Piatto (Italiano) *
                              </label>
                              <input
                                type="text"
                                required
                                value=${editingDish.name.it}
                                onInput=${(e) =>
                                  setEditingDish({
                                    ...editingDish,
                                    name: { ...editingDish.name, it: e.target.value },
                                  })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Prezzo (€) *
                              </label>
                              <input
                                type="number"
                                step="0.50"
                                min="0"
                                required
                                value=${editingDish.price}
                                onInput=${(e) =>
                                  setEditingDish({ ...editingDish, price: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Categoria
                              </label>
                              <select
                                value=${editingDish.categoryId}
                                onChange=${(e) =>
                                  setEditingDish({ ...editingDish, categoryId: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm bg-white"
                              >
                                ${data.categories.map(
                                  (c) => html`
                                    <option key=${c.id} value=${c.id}>${tField(c.name, 'it')}</option>
                                  `
                                )}
                              </select>
                            </div>

                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Citazione Associata
                              </label>
                              <select
                                value=${editingDish.quoteId || ''}
                                onChange=${(e) =>
                                  setEditingDish({ ...editingDish, quoteId: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm bg-white"
                              >
                                <option value="">Nessuna</option>
                                ${data.quotes.map(
                                  (q) => html`
                                    <option key=${q.id} value=${q.id}>
                                      ${q.author}: ${tField(q.text, 'it').slice(0, 48)}...
                                    </option>
                                  `
                                )}
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Descrizione & Ingredienti (Italiano)
                            </label>
                            <textarea
                              rows="2"
                              value=${editingDish.description.it}
                              onInput=${(e) =>
                                setEditingDish({
                                  ...editingDish,
                                  description: { ...editingDish.description, it: e.target.value },
                                })}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Allergeni (Italiano)
                              </label>
                              <input
                                type="text"
                                value=${editingDish.allergens.it}
                                onInput=${(e) =>
                                  setEditingDish({
                                    ...editingDish,
                                    allergens: { ...editingDish.allergens, it: e.target.value },
                                  })}
                                placeholder="es. Glutine, Lattosio, Crostacei"
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Abbinamento Vino Consigliato (Italiano)
                              </label>
                              <input
                                type="text"
                                value=${editingDish.winePairing.it}
                                onInput=${(e) =>
                                  setEditingDish({
                                    ...editingDish,
                                    winePairing: { ...editingDish.winePairing, it: e.target.value },
                                  })}
                                placeholder="es. Negroamaro Rosato Salento IGP"
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>
                          </div>

                          <!-- Campi collegati -->
                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1.5">
                              Materie Prime / Campi Collegati
                            </label>
                            <div className="flex flex-wrap gap-2">
                              ${data.terroir.map((t) => {
                                const checked = (editingDish.terroirIds || []).includes(t.id);
                                return html`
                                  <label
                                    key=${t.id}
                                    className=${`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer border ${
                                      checked
                                        ? 'bg-ulivo text-pietra border-ulivo'
                                        : 'bg-pietra text-antracite border-ulivo/20'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked=${checked}
                                      className="hidden"
                                      onChange=${() => {
                                        const cur = editingDish.terroirIds || [];
                                        const next = checked
                                          ? cur.filter((id) => id !== t.id)
                                          : [...cur, t.id];
                                        setEditingDish({ ...editingDish, terroirIds: next });
                                      }}
                                    />
                                    <span>${tField(t.title, 'it')}</span>
                                  </label>
                                `;
                              })}
                            </div>
                          </div>

                          <!-- Cambio Foto: URL o Upload File Locale -->
                          <div className="rounded-xl bg-pietraDark/60 p-3.5 space-y-2.5">
                            <label className="block text-xs font-bold text-ulivo">
                              Immagine del Piatto (Incolla URL o carica file dal dispositivo)
                            </label>
                            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                              <img
                                src=${editingDish.image}
                                alt="Preview"
                                className="w-20 h-16 rounded-lg object-cover border border-oro/40 shrink-0 bg-white"
                              />
                              <input
                                type="text"
                                value=${editingDish.image}
                                onInput=${(e) =>
                                  setEditingDish({ ...editingDish, image: e.target.value })}
                                placeholder="https://... oppure ./..."
                                className="flex-1 w-full px-3 py-2 rounded-xl border border-ulivo/20 text-xs bg-white"
                              />
                              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-ulivo/25 text-xs font-semibold text-ulivo cursor-pointer hover:bg-oro/15 shrink-0">
                                <${ImageIcon} className="w-3.5 h-3.5" />
                                <span>Carica File</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange=${(e) =>
                                    readFileAsDataUrl(e.target.files?.[0], (url) =>
                                      setEditingDish((d) => ({ ...d, image: url }))
                                    )}
                                />
                              </label>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2.5 pt-2">
                            <button
                              type="button"
                              onClick=${() => setEditingDish(null)}
                              className="px-4 py-2 rounded-xl border border-ulivo/20 text-xs font-semibold"
                            >
                              Annulla
                            </button>
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-ulivo text-pietra text-xs font-semibold hover:bg-ulivoLight"
                            >
                              <${Save} className="w-3.5 h-3.5 text-oro" />
                              <span>Salva Piatto</span>
                            </button>
                          </div>
                        </form>
                      `}

                      <!-- Lista piatti -->
                      <div className="space-y-2.5">
                        ${data.dishes.map(
                          (dish) => html`
                            <div
                              key=${dish.id}
                              className="rounded-2xl bg-white border border-ulivo/10 p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 shadow-sm"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src=${dish.image}
                                  alt=""
                                  className="w-14 h-12 rounded-xl object-cover shrink-0 border border-oro/25"
                                />
                                <div className="min-w-0">
                                  <div className="font-serif text-lg font-semibold text-ulivo truncate">
                                    ${tField(dish.name, 'it')}
                                  </div>
                                  <div className="text-xs text-antracite/65 flex items-center gap-2">
                                    <span className="font-bold text-terracotta">
                                      € ${Number(dish.price || 0).toFixed(2).replace('.', ',')}
                                    </span>
                                    <span>•</span>
                                    <span>
                                      ${tField(
                                        data.categories.find((c) => c.id === dish.categoryId)?.name,
                                        'it'
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick=${() => toggleDishFlag(dish.id, 'soldOut')}
                                  className=${`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                                    dish.soldOut
                                      ? 'bg-terracotta text-pietra border-terracotta'
                                      : 'bg-pietra text-antracite border-ulivo/15 hover:bg-terracotta/15'
                                  }`}
                                >
                                  ${dish.soldOut ? 'Esaurito' : 'Disponibile'}
                                </button>
                                <button
                                  type="button"
                                  onClick=${() => toggleDishFlag(dish.id, 'hidden')}
                                  title="Mostra / Nascondi"
                                  className=${`p-2 rounded-lg border transition-colors ${
                                    dish.hidden
                                      ? 'bg-antracite text-pietra border-antracite'
                                      : 'bg-pietra text-ulivo border-ulivo/15'
                                  }`}
                                >
                                  ${dish.hidden
                                    ? html`<${EyeOff} className="w-3.5 h-3.5" />`
                                    : html`<${Eye} className="w-3.5 h-3.5" />`}
                                </button>
                                <button
                                  type="button"
                                  onClick=${() => setEditingDish(structuredClone(dish))}
                                  className="p-2 rounded-lg bg-oro/20 text-ulivo hover:bg-oro/40"
                                  title="Modifica"
                                >
                                  <${Edit3} className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick=${() => deleteDish(dish.id)}
                                  className="p-2 rounded-lg bg-terracotta/15 text-terracotta hover:bg-terracotta hover:text-pietra"
                                  title="Elimina"
                                >
                                  <${Trash2} className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          `
                        )}
                      </div>
                    </div>
                  `}

                  <!-- TAB 2: CAMPI & MATERIE PRIME -->
                  ${activeTab === 'terroir' &&
                  html`
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-ulivo">
                            Campi & Materie Prime (${data.terroir.length})
                          </h3>
                          <p className="text-xs text-antracite/70">
                            Modifica foto dei campi, racconti della raccolta ed etichette d’origine.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick=${startNewTerroir}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ulivo text-pietra text-xs font-semibold"
                        >
                          <${Plus} className="w-4 h-4 text-oro" />
                          <span>Nuova Materia Prima</span>
                        </button>
                      </div>

                      ${editingTerroir &&
                      html`
                        <form
                          onSubmit=${saveTerroirDraft}
                          className="rounded-2xl bg-white border-2 border-oro/50 p-5 space-y-4 shadow-card"
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="font-serif text-xl font-semibold text-ulivo">
                              ${editingTerroir._isNew ? 'Nuova Materia Prima' : 'Modifica Materia Prima'}
                            </h4>
                            <button
                              type="button"
                              onClick=${() =>
                                setEditingTerroir((prev) => ({
                                  ...prev,
                                  title: buildMultilingualField(prev.title.it || '', prev.title, true),
                                  originBadge: buildMultilingualField(
                                    prev.originBadge.it || '',
                                    prev.originBadge,
                                    true
                                  ),
                                  story: buildMultilingualField(prev.story.it || '', prev.story, true),
                                }))}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-oro/20 text-ulivo text-xs font-bold"
                            >
                              <${Sparkles} className="w-3.5 h-3.5" />
                              <span>Auto-traduci</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">Titolo (IT) *</label>
                              <input
                                type="text"
                                required
                                value=${editingTerroir.title.it}
                                onInput=${(e) =>
                                  setEditingTerroir({
                                    ...editingTerroir,
                                    title: { ...editingTerroir.title, it: e.target.value },
                                  })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">Badge Origine (IT)</label>
                              <input
                                type="text"
                                value=${editingTerroir.originBadge.it}
                                onInput=${(e) =>
                                  setEditingTerroir({
                                    ...editingTerroir,
                                    originBadge: {
                                      ...editingTerroir.originBadge,
                                      it: e.target.value,
                                    },
                                  })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Racconto della Raccolta (IT)
                            </label>
                            <textarea
                              rows="3"
                              value=${editingTerroir.story.it}
                              onInput=${(e) =>
                                setEditingTerroir({
                                  ...editingTerroir,
                                  story: { ...editingTerroir.story, it: e.target.value },
                                })}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-pietraDark/60 p-3 rounded-xl">
                            <img
                              src=${editingTerroir.image}
                              alt=""
                              className="w-20 h-16 rounded-lg object-cover shrink-0 border border-oro/40"
                            />
                            <input
                              type="text"
                              value=${editingTerroir.image}
                              onInput=${(e) =>
                                setEditingTerroir({ ...editingTerroir, image: e.target.value })}
                              className="flex-1 w-full px-3 py-2 rounded-xl border border-ulivo/20 text-xs bg-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-ulivo/25 text-xs font-semibold cursor-pointer">
                              <${ImageIcon} className="w-3.5 h-3.5" />
                              <span>Carica File</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange=${(e) =>
                                  readFileAsDataUrl(e.target.files?.[0], (url) =>
                                    setEditingTerroir((t) => ({ ...t, image: url }))
                                  )}
                              />
                            </label>
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick=${() => setEditingTerroir(null)}
                              className="px-4 py-2 rounded-xl border border-ulivo/20 text-xs font-semibold"
                            >
                              Annulla
                            </button>
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-ulivo text-pietra text-xs font-semibold"
                            >
                              <${Save} className="w-3.5 h-3.5 text-oro" />
                              <span>Salva Campo</span>
                            </button>
                          </div>
                        </form>
                      `}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        ${data.terroir.map(
                          (item) => html`
                            <div
                              key=${item.id}
                              className="rounded-2xl bg-white border border-ulivo/10 p-4 flex gap-3 items-start shadow-sm"
                            >
                              <img
                                src=${item.image}
                                alt=""
                                className="w-20 h-20 rounded-xl object-cover shrink-0 border border-oro/25"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="font-serif text-lg font-semibold text-ulivo truncate">
                                  ${tField(item.title, 'it')}
                                </div>
                                <div className="text-[11px] font-semibold text-terracotta">
                                  ${tField(item.originBadge, 'it')}
                                </div>
                                <p className="text-xs text-antracite/70 line-clamp-2 mt-1">
                                  ${tField(item.story, 'it')}
                                </p>
                                <div className="mt-2.5 flex gap-2">
                                  <button
                                    type="button"
                                    onClick=${() => setEditingTerroir(structuredClone(item))}
                                    className="px-2.5 py-1 rounded-lg bg-oro/20 text-ulivo text-xs font-semibold"
                                  >
                                    Modifica
                                  </button>
                                  <button
                                    type="button"
                                    onClick=${() => deleteTerroir(item.id)}
                                    className="px-2.5 py-1 rounded-lg bg-terracotta/15 text-terracotta text-xs font-semibold"
                                  >
                                    Elimina
                                  </button>
                                </div>
                              </div>
                            </div>
                          `
                        )}
                      </div>
                    </div>
                  `}

                  <!-- TAB 3: CITAZIONI -->
                  ${activeTab === 'quotes' &&
                  html`
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-ulivo">
                            Citazioni Colte & Proverbi Salentini (${data.quotes.length})
                          </h3>
                          <p className="text-xs text-antracite/70">
                            Gestisci i detti popolari salentini e le citazioni letterarie mostrati tra le portate.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick=${startNewQuote}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ulivo text-pietra text-xs font-semibold"
                        >
                          <${Plus} className="w-4 h-4 text-oro" />
                          <span>Nuova Citazione</span>
                        </button>
                      </div>

                      ${editingQuote &&
                      html`
                        <form
                          onSubmit=${saveQuoteDraft}
                          className="rounded-2xl bg-white border-2 border-oro/50 p-5 space-y-4 shadow-card"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">Tipologia</label>
                              <select
                                value=${editingQuote.kind}
                                onChange=${(e) =>
                                  setEditingQuote({ ...editingQuote, kind: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm bg-white"
                              >
                                <option value="popular">Detto Popolare Salentino</option>
                                <option value="literary">Citazione Colta / Letteraria</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-ulivo mb-1">
                                Autore / Origine *
                              </label>
                              <input
                                type="text"
                                required
                                value=${editingQuote.author}
                                onInput=${(e) =>
                                  setEditingQuote({ ...editingQuote, author: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Testo Citazione (IT / Dialetto) *
                            </label>
                            <textarea
                              rows="2"
                              required
                              value=${editingQuote.text.it}
                              onInput=${(e) =>
                                setEditingQuote({
                                  ...editingQuote,
                                  text: { ...editingQuote.text, it: e.target.value },
                                })}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Spiegazione / Traduzione (IT)
                            </label>
                            <input
                              type="text"
                              value=${editingQuote.explanation.it}
                              onInput=${(e) =>
                                setEditingQuote({
                                  ...editingQuote,
                                  explanation: {
                                    ...editingQuote.explanation,
                                    it: e.target.value,
                                  },
                                })}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick=${() => setEditingQuote(null)}
                              className="px-4 py-2 rounded-xl border border-ulivo/20 text-xs font-semibold"
                            >
                              Annulla
                            </button>
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-ulivo text-pietra text-xs font-semibold"
                            >
                              <${Save} className="w-3.5 h-3.5 text-oro" />
                              <span>Salva Citazione</span>
                            </button>
                          </div>
                        </form>
                      `}

                      <div className="space-y-3">
                        ${data.quotes.map(
                          (q) => html`
                            <div
                              key=${q.id}
                              className="rounded-2xl bg-white border border-ulivo/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                            >
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-oro/20 text-ulivo">
                                    ${q.kind === 'popular' ? 'Detto Salentino' : 'Citazione Colta'}
                                  </span>
                                  <span className="text-xs font-semibold text-terracotta">
                                    ${q.author}
                                  </span>
                                </div>
                                <div className="font-serif italic text-lg text-ulivo">
                                  “${tField(q.text, 'it')}”
                                </div>
                                ${tField(q.explanation, 'it') &&
                                html`
                                  <div className="text-xs text-antracite/70 mt-0.5">
                                    ${tField(q.explanation, 'it')}
                                  </div>
                                `}
                              </div>
                              <div className="flex gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick=${() => setEditingQuote(structuredClone(q))}
                                  className="px-3 py-1.5 rounded-lg bg-oro/20 text-ulivo text-xs font-semibold"
                                >
                                  Modifica
                                </button>
                                <button
                                  type="button"
                                  onClick=${() => deleteQuote(q.id)}
                                  className="px-3 py-1.5 rounded-lg bg-terracotta/15 text-terracotta text-xs font-semibold"
                                >
                                  Elimina
                                </button>
                              </div>
                            </div>
                          `
                        )}
                      </div>
                    </div>
                  `}

                  <!-- TAB 4: GESTIONE LINGUE -->
                  ${activeTab === 'languages' &&
                  html`
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-ulivo">
                            Rifinitura Traduzioni Multilingua
                          </h3>
                          <p className="text-xs text-antracite/70">
                            Seleziona sezione e lingua per perfezionare manualmente ogni testo o rigenerare la traduzione automatica.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <select
                            value=${transSection}
                            onChange=${(e) => setTransSection(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-ulivo/20 text-xs font-semibold bg-white"
                          >
                            <option value="dishes">Piatti (${data.dishes.length})</option>
                            <option value="terroir">Campi (${data.terroir.length})</option>
                            <option value="quotes">Citazioni (${data.quotes.length})</option>
                          </select>

                          <select
                            value=${transTargetLang}
                            onChange=${(e) => setTransTargetLang(e.target.value)}
                            className="px-3 py-2 rounded-xl border border-ulivo/20 text-xs font-semibold bg-white"
                          >
                            ${SUPPORTED_LANGUAGES.filter((l) => l.code !== 'it').map(
                              (l) => html`
                                <option key=${l.code} value=${l.code}>
                                  ${l.flag} ${l.label} (${l.short})
                                </option>
                              `
                            )}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-4">
                        ${(data[transSection] || []).map((item) => {
                          const fields =
                            transSection === 'dishes'
                              ? [
                                  { key: 'name', label: 'Nome Piatto' },
                                  { key: 'description', label: 'Descrizione' },
                                  { key: 'winePairing', label: 'Abbinamento Vino' },
                                ]
                              : transSection === 'terroir'
                              ? [
                                  { key: 'title', label: 'Titolo Campo' },
                                  { key: 'story', label: 'Racconto' },
                                ]
                              : [
                                  { key: 'text', label: 'Testo Citazione' },
                                  { key: 'explanation', label: 'Spiegazione' },
                                ];

                          return html`
                            <div
                              key=${item.id}
                              className="rounded-2xl bg-white border border-ulivo/15 p-4 space-y-3 shadow-sm"
                            >
                              <div className="flex items-center justify-between gap-2 border-b border-ulivo/10 pb-2">
                                <span className="font-serif text-lg font-semibold text-ulivo">
                                  ${tField(item.name || item.title || item.text, 'it').slice(0, 60)}
                                </span>
                                <button
                                  type="button"
                                  onClick=${() =>
                                    regenerateItemTranslations(
                                      transSection,
                                      item.id,
                                      fields.map((f) => f.key)
                                    )}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-oro/20 text-ulivo text-[11px] font-bold hover:bg-oro/35"
                                >
                                  <${Sparkles} className="w-3 h-3" />
                                  <span>Auto-traduci</span>
                                </button>
                              </div>

                              <div className="space-y-2.5">
                                ${fields.map(
                                  (f) => html`
                                    <div key=${f.key} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      <div className="text-xs bg-pietra p-2.5 rounded-xl border border-ulivo/10">
                                        <span className="block text-[10px] font-bold uppercase text-terracotta mb-0.5">
                                          IT • ${f.label}
                                        </span>
                                        <span className="text-antracite/80">
                                          ${tField(item[f.key], 'it')}
                                        </span>
                                      </div>
                                      <div>
                                        <label className="block text-[10px] font-bold uppercase text-ulivo mb-0.5">
                                          ${transTargetLang.toUpperCase()} • ${f.label}
                                        </label>
                                        <textarea
                                          rows="2"
                                          value=${item[f.key]?.[transTargetLang] || ''}
                                          onInput=${(e) =>
                                            updateTranslationField(
                                              transSection,
                                              item.id,
                                              f.key,
                                              transTargetLang,
                                              e.target.value
                                            )}
                                          className="w-full px-2.5 py-1.5 rounded-xl border border-ulivo/20 text-xs"
                                        />
                                      </div>
                                    </div>
                                  `
                                )}
                              </div>
                            </div>
                          `;
                        })}
                      </div>
                    </div>
                  `}

                  <!-- TAB 5: IMPOSTAZIONI GENERALI & JSON -->
                  ${activeTab === 'settings' &&
                  html`
                    <div className="space-y-6">
                      <div className="rounded-2xl bg-white border border-ulivo/15 p-5 space-y-4 shadow-sm">
                        <h3 className="font-serif text-2xl font-semibold text-ulivo">
                          Impostazioni Tenuta & Menù Fissi
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Nome Tenuta (IT)
                            </label>
                            <input
                              type="text"
                              value=${data.settings.estateName.it}
                              onInput=${(e) => {
                                const val = e.target.value;
                                onUpdateData((prev) => ({
                                  ...prev,
                                  settings: {
                                    ...prev.settings,
                                    estateName: buildMultilingualField(
                                      val,
                                      prev.settings.estateName,
                                      true
                                    ),
                                  },
                                }));
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              PIN Amministratore
                            </label>
                            <input
                              type="text"
                              value=${data.settings.adminPin}
                              onInput=${(e) =>
                                onUpdateData((prev) => ({
                                  ...prev,
                                  settings: { ...prev.settings, adminPin: e.target.value },
                                }))}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Prezzo Menù Fisso di Terra (€)
                            </label>
                            <input
                              type="number"
                              step="0.50"
                              value=${data.dishes.find((d) => d.id === 'menu-terra')?.price ?? 28}
                              onInput=${(e) => {
                                const price = Number(e.target.value) || 0;
                                onUpdateData((prev) => ({
                                  ...prev,
                                  dishes: prev.dishes.map((d) =>
                                    d.id === 'menu-terra' ? { ...d, price } : d
                                  ),
                                }));
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Prezzo Menù Fisso di Mare (€)
                            </label>
                            <input
                              type="number"
                              step="0.50"
                              value=${data.dishes.find((d) => d.id === 'menu-mare')?.price ?? 33}
                              onInput=${(e) => {
                                const price = Number(e.target.value) || 0;
                                onUpdateData((prev) => ({
                                  ...prev,
                                  dishes: prev.dishes.map((d) =>
                                    d.id === 'menu-mare' ? { ...d, price } : d
                                  ),
                                }));
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Telefono Prenotazioni
                            </label>
                            <input
                              type="text"
                              value=${data.settings.phone}
                              onInput=${(e) =>
                                onUpdateData((prev) => ({
                                  ...prev,
                                  settings: { ...prev.settings, phone: e.target.value },
                                }))}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ulivo mb-1">
                              Indirizzo Completo
                            </label>
                            <input
                              type="text"
                              value=${data.settings.address}
                              onInput=${(e) =>
                                onUpdateData((prev) => ({
                                  ...prev,
                                  settings: { ...prev.settings, address: e.target.value },
                                }))}
                              className="w-full px-3 py-2 rounded-xl border border-ulivo/20 text-sm"
                            />
                          </div>
                        </div>

                        <!-- Hero Image Editor -->
                        <div className="rounded-xl bg-pietraDark/60 p-3.5 space-y-2">
                          <label className="block text-xs font-bold text-ulivo">
                            Immagine di Copertina (Hero)
                          </label>
                          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                            <img
                              src=${data.settings.heroImage}
                              alt="Hero preview"
                              className="w-24 h-16 rounded-lg object-cover border border-oro/40 shrink-0"
                            />
                            <input
                              type="text"
                              value=${data.settings.heroImage}
                              onInput=${(e) =>
                                onUpdateData((prev) => ({
                                  ...prev,
                                  settings: { ...prev.settings, heroImage: e.target.value },
                                }))}
                              className="flex-1 w-full px-3 py-2 rounded-xl border border-ulivo/20 text-xs bg-white"
                            />
                            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-ulivo/25 text-xs font-semibold cursor-pointer">
                              <${ImageIcon} className="w-3.5 h-3.5" />
                              <span>Carica File</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange=${(e) =>
                                  readFileAsDataUrl(e.target.files?.[0], (url) =>
                                    onUpdateData((prev) => ({
                                      ...prev,
                                      settings: { ...prev.settings, heroImage: url },
                                    }))
                                  )}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      <!-- Backup JSON & Ripristino -->
                      <div className="rounded-2xl bg-white border border-ulivo/15 p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
                        <div>
                          <h4 className="font-serif text-xl font-semibold text-ulivo">
                            Backup & Ripristino Dati
                          </h4>
                          <p className="text-xs text-antracite/70">
                            Esporta l’intero database in JSON, importalo o ripristina i valori originali.
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick=${() => exportCmsJson(data)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ulivo text-pietra text-xs font-semibold hover:bg-ulivoLight"
                          >
                            <${Download} className="w-3.5 h-3.5 text-oro" />
                            <span>Esporta JSON</span>
                          </button>

                          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-oro/25 text-ulivo text-xs font-semibold cursor-pointer hover:bg-oro/40">
                            <${Upload} className="w-3.5 h-3.5" />
                            <span>Importa JSON</span>
                            <input
                              type="file"
                              accept="application/json"
                              className="hidden"
                              onChange=${handleImportJson}
                            />
                          </label>

                          <button
                            type="button"
                            onClick=${() => {
                              if (
                                confirm(
                                  'Ripristinare tutti i piatti, campi, citazioni e impostazioni ai valori predefiniti?'
                                )
                              ) {
                                onResetDefault();
                                showToast('Dati predefiniti ripristinati');
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-terracotta/15 text-terracotta text-xs font-semibold hover:bg-terracotta hover:text-pietra"
                          >
                            <${RotateCcw} className="w-3.5 h-3.5" />
                            <span>Ripristina Default</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  `}
                </div>
              </div>
            `}
      </div>
    </div>
  `;
}
