import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';
import { HeaderBar } from './HeaderBar.js';
import { HeroSection } from './HeroSection.js';
import { TerroirSection } from './TerroirSection.js';
import { MenuSection } from './MenuSection.js';
import { DishModal } from './DishModal.js';
import { AdminModal } from './AdminModal.js';
import { Footer } from './Footer.js';
import { loadCmsData, saveCmsData, resetCmsData } from './storage.js';

const html = htm.bind(React.createElement);

function App() {
  const [cmsData, setCmsData] = useState(() => loadCmsData());
  const [lang, setLang] = useState('it');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTerroirId, setSelectedTerroirId] = useState(null);
  const [selectedDish, setSelectedDish] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  // Salvataggio persistente automatico in localStorage ad ogni modifica CMS
  useEffect(() => {
    saveCmsData(cmsData);
  }, [cmsData]);

  // Aggiorna lang attribute HTML per accessibilità
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleUpdateData = (updater) => {
    setCmsData((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  };

  const handleResetDefault = () => {
    const fresh = resetCmsData();
    setCmsData(fresh);
  };

  return html`
    <div className="min-h-screen flex flex-col bg-pietra text-antracite">
      <${HeaderBar}
        settings=${cmsData.settings}
        lang=${lang}
        setLang=${setLang}
      />

      <main className="flex-1">
        <${HeroSection}
          settings=${cmsData.settings}
          lang=${lang}
        />

        <${TerroirSection}
          terroirItems=${cmsData.terroir}
          dishes=${cmsData.dishes}
          lang=${lang}
          selectedTerroirId=${selectedTerroirId}
          onSelectTerroir=${setSelectedTerroirId}
          onOpenDish=${(dish) => setSelectedDish(dish)}
        />

        <${MenuSection}
          categories=${cmsData.categories}
          dishes=${cmsData.dishes}
          terroirItems=${cmsData.terroir}
          quotes=${cmsData.quotes}
          lang=${lang}
          activeCategory=${activeCategory}
          setActiveCategory=${setActiveCategory}
          searchQuery=${searchQuery}
          setSearchQuery=${setSearchQuery}
          selectedTerroirId=${selectedTerroirId}
          onClearTerroir=${() => setSelectedTerroirId(null)}
          onOpenDish=${(dish) => setSelectedDish(dish)}
        />
      </main>

      <${Footer}
        settings=${cmsData.settings}
        lang=${lang}
        onOpenAdmin=${() => setAdminOpen(true)}
      />

      <${DishModal}
        dish=${selectedDish}
        terroirItems=${cmsData.terroir}
        quotes=${cmsData.quotes}
        lang=${lang}
        onClose=${() => setSelectedDish(null)}
      />

      <${AdminModal}
        isOpen=${adminOpen}
        onClose=${() => setAdminOpen(false)}
        data=${cmsData}
        onUpdateData=${handleUpdateData}
        onResetDefault=${handleResetDefault}
        lang=${lang}
      />
    </div>
  `;
}

createRoot(document.getElementById('root')).render(html`<${App} />`);
