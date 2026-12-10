/**
 * Persistenza localStorage, export/import JSON e ripristino default per Tenuta Mezzana CMS.
 */
import { INITIAL_DATA } from './initialData.js';

export const STORAGE_KEY = 'tenuta_mezzana_cms_v1';

export function loadCmsData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(INITIAL_DATA);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(INITIAL_DATA),
      ...parsed,
      settings: {
        ...structuredClone(INITIAL_DATA.settings),
        ...(parsed.settings || {}),
      },
    };
  } catch (err) {
    console.warn('Impossibile leggere localStorage, uso dati default:', err);
    return structuredClone(INITIAL_DATA);
  }
}

export function saveCmsData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Errore salvataggio localStorage:', err);
    return false;
  }
}

export function resetCmsData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn(err);
  }
  return structuredClone(INITIAL_DATA);
}

export function exportCmsJson(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tenuta-mezzana-menu-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
