import React, { useState } from 'react';
import { 
  BookOpen, 
  Layers, 
  ChevronDown, 
  FileText, 
  Cpu
} from 'lucide-react';
import { PRESET_ITEMS } from '../data/presetsData';
import type { PresetItem } from '../data/presetsData';
import type { AiProviderConfig } from '../types';

interface NavbarProps {
  activeMode: 'single' | 'compare';
  setActiveMode: (mode: 'single' | 'compare') => void;
  onSelectPreset: (preset: PresetItem) => void;
  onOpenGlossary: () => void;
  onOpenSettings: () => void;
  config: AiProviderConfig;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeMode,
  setActiveMode,
  onSelectPreset,
  onOpenGlossary,
  onOpenSettings,
  config
}) => {
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);

  const getProviderLabel = () => {
    switch (config.provider) {
      case 'local-ollama':
        return `Ollama (${config.ollamaModel})`;
      case 'huggingface':
        return 'Hugging Face';
      default:
        return 'Local NLP Engine';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-xs">
            CS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight">
                Content Scorecard
              </h1>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                Marketing Analytics
              </span>
            </div>
          </div>
        </div>

        {/* Center Mode Switcher */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveMode('single')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeMode === 'single'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Single Post</span>
          </button>

          <button
            onClick={() => setActiveMode('compare')}
            className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeMode === 'compare'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Compare Variants</span>
          </button>
        </div>

        {/* Right Actions: Presets, Glossary, Settings */}
        <div className="flex items-center gap-2">
          {/* Presets */}
          <div className="relative">
            <button
              onClick={() => setIsPresetsOpen(!isPresetsOpen)}
              className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors flex items-center gap-1"
            >
              Presets
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>

            {isPresetsOpen && (
              <div 
                className="absolute right-0 mt-2 w-72 bg-white border border-slate-300 rounded-xl shadow-xl p-1.5 z-50 animate-fadeIn space-y-0.5"
                onClick={() => setIsPresetsOpen(false)}
              >
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  Load Sample Scenarios
                </div>

                {PRESET_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onSelectPreset(item)}
                    className="w-full p-2 rounded-lg text-left hover:bg-slate-50 transition-colors flex flex-col group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 group-hover:text-slate-900">
                        {item.title}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500 bg-slate-100 px-1 py-0.5 rounded border border-slate-200">
                        {item.badge}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                      {item.description}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Glossary */}
          <button
            onClick={onOpenGlossary}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors flex items-center gap-1"
            title="Open Metrics Glossary"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Glossary</span>
          </button>

          {/* AI Settings */}
          <button
            onClick={onOpenSettings}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors flex items-center gap-1"
            title="AI Engine Settings (Local Ollama / Hugging Face / Local NLP)"
          >
            <Cpu className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden md:inline">{getProviderLabel()}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
