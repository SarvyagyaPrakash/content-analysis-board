import React, { useState } from 'react';
import { X, Cpu, Server, Sparkles, Check, AlertCircle, RefreshCw } from 'lucide-react';
import type { AiProviderConfig, AiProvider } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AiProviderConfig;
  onSaveConfig: (cfg: AiProviderConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig
}) => {
  const [activeProvider, setActiveProvider] = useState<AiProvider>(config.provider);
  const [ollamaEndpoint, setOllamaEndpoint] = useState(config.ollamaEndpoint);
  const [ollamaModel, setOllamaModel] = useState(config.ollamaModel);
  const [hfToken, setHfToken] = useState(config.hfToken);
  const [hfModel, setHfModel] = useState(config.hfModel);

  const [testingStatus, setTestingStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [testMessage, setTestMessage] = useState('');

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setTestingStatus('testing');
    setTestMessage('');

    if (activeProvider === 'local-smart-engine') {
      setTimeout(() => {
        setTestingStatus('success');
        setTestMessage('Local NLP engine is operational. It runs client-side with zero cost and no external API dependencies.');
      }, 200);
      return;
    }

    if (activeProvider === 'local-ollama') {
      try {
        const endpoint = `${ollamaEndpoint.replace(/\/$/, '')}/api/tags`;
        const res = await fetch(endpoint);
        if (res.ok) {
          const data = await res.json();
          const models = data.models?.map((m: { name: string }) => m.name) || [];
          setTestingStatus('success');
          setTestMessage(`Connected to Ollama. Available models: ${models.slice(0, 3).join(', ') || 'OK'}`);
        } else {
          setTestingStatus('failed');
          setTestMessage(`Ollama endpoint reachable but returned error ${res.status}.`);
        }
      } catch {
        setTestingStatus('failed');
        setTestMessage(`Could not connect to Ollama at ${ollamaEndpoint}. Ensure 'ollama serve' is running.`);
      }
      return;
    }

    if (activeProvider === 'huggingface') {
      try {
        const res = await fetch(`https://api-inference.huggingface.co/models/${hfModel}`, {
          headers: hfToken ? { Authorization: `Bearer ${hfToken.trim()}` } : {}
        });
        if (res.status === 200 || res.status === 503) {
          setTestingStatus('success');
          setTestMessage(`Hugging Face model ${hfModel} is reachable.`);
        } else {
          setTestingStatus('failed');
          setTestMessage(`Hugging Face returned status ${res.status}. Verify token or model ID.`);
        }
      } catch {
        setTestingStatus('failed');
        setTestMessage('Hugging Face connection test failed.');
      }
    }
  };

  const handleSave = () => {
    onSaveConfig({
      provider: activeProvider,
      ollamaEndpoint,
      ollamaModel,
      hfToken,
      hfModel
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-lg bg-white border border-slate-300 rounded-xl p-6 shadow-2xl overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">AI Scoring Engine Configuration</h3>
              <p className="text-xs text-slate-500">Free inference options for qualitative evaluation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Provider Selection */}
        <div className="mt-4 space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Select Engine Provider
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setActiveProvider('local-smart-engine')}
              className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                activeProvider === 'local-smart-engine'
                  ? 'bg-slate-100 border-slate-400 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Sparkles className="w-4 h-4 text-slate-700" />
                {activeProvider === 'local-smart-engine' && <Check className="w-4 h-4 text-slate-900" />}
              </div>
              <div>
                <p className="text-xs font-bold">Local NLP Engine</p>
                <p className="text-[10px] text-slate-500">Client-Side (Free)</p>
              </div>
            </button>

            <button
              onClick={() => setActiveProvider('local-ollama')}
              className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                activeProvider === 'local-ollama'
                  ? 'bg-slate-100 border-slate-400 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Server className="w-4 h-4 text-slate-700" />
                {activeProvider === 'local-ollama' && <Check className="w-4 h-4 text-slate-900" />}
              </div>
              <div>
                <p className="text-xs font-bold">Local Ollama</p>
                <p className="text-[10px] text-slate-500">Local LLM</p>
              </div>
            </button>

            <button
              onClick={() => setActiveProvider('huggingface')}
              className={`p-3 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                activeProvider === 'huggingface'
                  ? 'bg-slate-100 border-slate-400 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Cpu className="w-4 h-4 text-slate-700" />
                {activeProvider === 'huggingface' && <Check className="w-4 h-4 text-slate-900" />}
              </div>
              <div>
                <p className="text-xs font-bold">Hugging Face</p>
                <p className="text-[10px] text-slate-500">Free Inference</p>
              </div>
            </button>
          </div>
        </div>

        {/* Dynamic Fields */}
        <div className="mt-4 space-y-3 text-xs">
          {activeProvider === 'local-smart-engine' && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-900 mb-1">Zero-Cost Client Heuristic Engine</p>
              Evaluates hook tension, brand voice lexicon, viral share triggers, CTA urgency, and Flesch readability deterministically inside the browser.
            </div>
          )}

          {activeProvider === 'local-ollama' && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Ollama Base URL</label>
                <input
                  type="text"
                  value={ollamaEndpoint}
                  onChange={(e) => setOllamaEndpoint(e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Model Name</label>
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  placeholder="llama3.2"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-mono text-xs"
                />
              </div>
            </div>
          )}

          {activeProvider === 'huggingface' && (
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Hugging Face Free Token (Optional)
                </label>
                <input
                  type="password"
                  value={hfToken}
                  onChange={(e) => setHfToken(e.target.value)}
                  placeholder="hf_..."
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Model ID</label>
                <input
                  type="text"
                  value={hfModel}
                  onChange={(e) => setHfModel(e.target.value)}
                  placeholder="meta-llama/Llama-3.2-3B-Instruct"
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-slate-900 font-mono text-xs"
                />
              </div>
            </div>
          )}

          {/* Test Status feedback */}
          {testingStatus !== 'idle' && (
            <div className={`p-2.5 rounded-lg text-xs flex items-start gap-2 ${
              testingStatus === 'success' 
                ? 'bg-slate-100 border border-slate-300 text-slate-800' 
                : testingStatus === 'failed' 
                ? 'bg-slate-100 border border-slate-300 text-slate-700' 
                : 'bg-slate-100 text-slate-700'
            }`}>
              {testingStatus === 'success' && <Check className="w-3.5 h-3.5 text-slate-800 shrink-0 mt-0.5" />}
              {testingStatus === 'failed' && <AlertCircle className="w-3.5 h-3.5 text-slate-700 shrink-0 mt-0.5" />}
              {testingStatus === 'testing' && <RefreshCw className="w-3.5 h-3.5 text-slate-600 animate-spin shrink-0 mt-0.5" />}
              <span>{testMessage || 'Testing connection...'}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            onClick={handleTestConnection}
            disabled={testingStatus === 'testing'}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors flex items-center gap-1"
          >
            <RefreshCw className={`w-3 h-3 ${testingStatus === 'testing' ? 'animate-spin' : ''}`} />
            Test Connection
          </button>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
