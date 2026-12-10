# Tenuta Mezzana — Menù Digitale Interattivo

Web App mobile-first per il menù digitale interattivo di **Tenuta Mezzana** (Contrada Mezzana, Cutrofiano - Lecce, Salento), in stile *Luxury Rustic Salentino*.

## Funzionalità principali
- **Multilingua istantanea (`IT / EN / FR / DE / ES`)** con motore di auto-traduzione per i nuovi contenuti.
- **Dal Campo alla Tavola**: Hero con parallasse, galleria *I Nostri Campi & Le Materie Prime* collegata ai piatti e modale piatto immersivo (allergeni, abbinamento vino, origine dal campo, citazione).
- **Citazioni popolari salentine & letterarie** tra le categorie del menù.
- **Pannello Admin CMS (`PIN predefinito: 1234`)** nel footer con salvataggio in `localStorage`, upload immagini o URL, toggle *Esaurito/Nascosto*, gestione campi/citazioni/traduzioni, **Esporta/Importa JSON** e **Ripristina Default**.

## Avvio rapido in locale (Windows)
```powershell
powershell -ExecutionPolicy Bypass -File .\start-server.ps1
```
Poi apri `http://localhost:8080/` nel browser.

## Pubblicazione su GitHub Pages
Carica `index.html`, `src/` e `assets/` in un repository pubblico su GitHub e attiva **Settings → Pages → Branch: `main` (`/root`)**.
