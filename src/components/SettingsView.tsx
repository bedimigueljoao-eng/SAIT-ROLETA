import React, { useState } from 'react';
import { Settings, Download, Upload, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { SpinRecord, PredictionRecord } from '../types/roulette';

interface SettingsViewProps {
  spins: SpinRecord[];
  predictions: PredictionRecord[];
  onLoadInitial500: () => void;
  onClearAll: () => void;
  onImportData: (data: { spins: SpinRecord[]; predictions: PredictionRecord[] }) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  spins,
  predictions,
  onLoadInitial500,
  onClearAll,
  onImportData,
}) => {
  const [importText, setImportText] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleExport = () => {
    const data = {
      spins,
      predictions,
      exportedAt: new Date().toISOString(),
      app: 'Roulette AI Pro',
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roulette-ai-pro-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importText);
      if (parsed.spins && Array.isArray(parsed.spins)) {
        onImportData({ spins: parsed.spins, predictions: parsed.predictions || [] });
        setSuccessMsg('Successfully imported backup data!');
        setImportText('');
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        alert('Invalid JSON format. Missing spins array.');
      }
    } catch (err) {
      alert('Failed to parse JSON backup file.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">Settings & Data Management</h2>
            <p className="text-xs text-slate-400">Export backups, import historical rotation datasets, and manage local storage</p>
          </div>
        </div>

        {successMsg && (
          <div className="p-4 bg-emerald-500/20 border border-emerald-500/30 rounded-xl flex items-center space-x-2 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Export / Initial Data */}
          <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
            <h3 className="text-white font-bold text-sm">Backup & Preset Data</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download a complete JSON backup of all recorded rotations and prediction tracker logs, or load the default 500 European roulette rotation benchmark.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={handleExport}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-4 py-2.5 rounded-xl border border-slate-700 text-xs transition-all flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export JSON Backup</span>
              </button>

              <button
                onClick={onLoadInitial500}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold px-4 py-2.5 rounded-xl border border-slate-700 text-xs transition-all flex items-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Load 500 Preset Spins</span>
              </button>
            </div>
          </div>

          {/* Import JSON */}
          <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
            <h3 className="text-white font-bold text-sm">Import Backup JSON</h3>
            <form onSubmit={handleImportJSON} className="space-y-3">
              <textarea
                rows={3}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Paste backup JSON string here..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-600 focus:outline-none focus:border-red-500 font-mono text-xs"
              ></textarea>
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>Restore Backup</span>
              </button>
            </form>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-white font-bold text-sm">Danger Zone</h4>
            <p className="text-xs text-slate-400">Permanently clear all historical spins and prediction logs from local storage.</p>
          </div>
          <button
            onClick={onClearAll}
            className="bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center space-x-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset All Data</span>
          </button>
        </div>
      </div>
    </div>
  );
};
