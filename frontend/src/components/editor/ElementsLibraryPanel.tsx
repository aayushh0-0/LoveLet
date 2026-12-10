import * as React from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  DECORATIVE_ELEMENT_CATEGORIES,
  DECORATIVE_ELEMENTS_CATALOG,
  type DecorativeElementAsset,
  type ElementCategoryId,
} from './elementsCatalog';

interface ElementsLibraryPanelProps {
  recentlyAddedAssetId?: string | null;
  onInsertElement: (asset: DecorativeElementAsset) => void;
}

const ElementsLibraryPanel: React.FC<ElementsLibraryPanelProps> = React.memo(({
  recentlyAddedAssetId,
  onInsertElement,
}) => {
  const [selectedCategory, setSelectedCategory] = React.useState<ElementCategoryId>('all');
  const [searchQuery, setSearchQuery] = React.useState('');

  const availableCategories = React.useMemo(() => {
    const hasOther = DECORATIVE_ELEMENTS_CATALOG.some((item) => item.category === 'other');
    if (hasOther) {
      return [...DECORATIVE_ELEMENT_CATEGORIES, { id: 'other' as const, label: 'Other' }];
    }
    return DECORATIVE_ELEMENT_CATEGORIES;
  }, []);

  const filteredAssets = React.useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    return DECORATIVE_ELEMENTS_CATALOG.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!trimmed) return true;
      return (
        item.name.toLowerCase().includes(trimmed) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(trimmed))
      );
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="flex flex-col gap-3">
      {/* Studio Heading */}
      <div>
        <h2 className="font-serif-editorial text-[22px] font-bold text-[#7A1C24] leading-tight">
          Decorate Your Letter
        </h2>
        <p className="font-label text-[12px] text-[#5A4234]/85 mt-0.5">
          Add little details that make your letter unforgettable.
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5A4234]/70"
          aria-hidden="true"
        />
        <input
          id="elements-search-input"
          type="search"
          aria-label="Search decorative elements"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search bears, roses, stamps, bows..."
          className="w-full rounded-full border border-[#C9A86A]/70 bg-[#FFFDF8] pl-8 pr-8 py-1.5 font-label text-[12px] text-[#3E2A20] placeholder:text-[#5A4234]/50 focus:border-[#7A1C24] focus:outline-none focus:ring-1 focus:ring-[#7A1C24]"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Clear decorative search"
            onClick={() => setSearchQuery('')}
            className="absolute right-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-[#5A4234]/75 hover:bg-[#EFE0C5] hover:text-[#7A1C24]"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div
        role="group"
        aria-label="Decorative element categories"
        className="flex flex-wrap gap-1.5"
      >
        {availableCategories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-full px-2.5 py-1 font-label text-[10.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24]/50 ${
                isSelected
                  ? 'bg-[#7A1C24] text-[#FFF8EE] shadow-sm'
                  : 'border border-[#C9A86A]/70 bg-[#FFFDF8] text-[#3E2A20] hover:border-[#7A1C24]/60 hover:bg-[#F5E9D5]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Independent Scrollable PNG Gallery */}
      <div
        data-testid="elements-gallery-scroll"
        className="max-h-[340px] overflow-y-auto editor-scroll pr-1 rounded-xl border border-[#C9A86A]/50 bg-[#F4E6CE]/55 p-2.5"
      >
        {filteredAssets.length === 0 ? (
          <div className="py-8 text-center">
            <p className="font-serif-editorial text-[16px] font-semibold text-[#7A1C24]">
              No matching keepsakes found
            </p>
            <p className="font-label text-[11px] text-[#5A4234]/75 mt-1">
              Try another keyword or switch back to All.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {filteredAssets.map((asset) => {
              const isRecent = recentlyAddedAssetId === asset.id;
              return (
                <button
                  key={asset.id}
                  type="button"
                  data-asset-id={asset.id}
                  title={`Click to add ${asset.name}`}
                  aria-label={`Add ${asset.name} to letter`}
                  onClick={() => onInsertElement(asset)}
                  className={`group relative rounded-xl border bg-[linear-gradient(180deg,#FFFDF8_0%,#F6EAD5_100%)] p-2 flex flex-col items-center justify-between gap-1.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7A1C24] hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24]/55 ${
                    isRecent
                      ? 'border-[#7A1C24] ring-1 ring-[#7A1C24]/35 shadow-sm'
                      : 'border-[#C9A86A]/65'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FFFDF8]/90 border border-[#C9A86A]/60 text-[#7A1C24] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity shadow-xs"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.4} />
                  </span>

                  <div className="w-full h-20 flex items-center justify-center rounded-lg bg-[#F5E9D5]/45 p-1.5 overflow-hidden">
                    <img
                      src={asset.assetPath}
                      alt={asset.name}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full w-auto h-auto object-contain select-none transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_2px_4px_rgba(64,40,24,0.16)]"
                    />
                  </div>

                  <span className="font-label text-[10px] font-semibold text-[#3E2A20] group-hover:text-[#7A1C24] leading-tight line-clamp-2 transition-colors">
                    {asset.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

ElementsLibraryPanel.displayName = 'ElementsLibraryPanel';

export default ElementsLibraryPanel;
