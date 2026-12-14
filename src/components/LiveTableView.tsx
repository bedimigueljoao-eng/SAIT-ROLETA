import React, { useState } from 'react';
import { SpinRecord } from '../types/roulette';
import { parseSpinsInput, getSpinDetails } from '../utils/rouletteConstants';
import { PlayCircle, Trash2, Plus, Download, Upload, AlertCircle } from 'lucide-react';

interface LiveTableViewProps {
  spins: SpinRecord[];
  onAddSpin: (number: number) => void;
  onBulkAddSpins: (numbers: number[]) => void;
  onClearHistory: () => void;
  onDeleteSpin: (id: string) => void;
  onLoadInitial500: () => void;
}

export const LiveTableView: React.FC<LiveTableViewProps> = ({
  spins,
  onAddSpin,
  onBulkAddSpins,
  onClearHistory,
  onDeleteSpin,
  onLoadInitial500,
}) => {
  const [bulkInput, setBulkInput] = useState('');
  const [singleInput, setSingleInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(singleInput, 10);
    if (isNaN(num) || num < 0 || num > 36) {
      setErrorMsg('Please enter a valid roulette number between 0 and 36.');
      return;
    }
    setErrorMsg('');
    onAddSpin(num);
    setSingleInput('');
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numbers = parseSpinsInput(bulkInput);
    if (numbers.length === 0) {
      setErrorMsg('No valid numbers found in paste input. Use comma separation (e.g. 17, 0, 32, 5).');
      return;
    }
    setErrorMsg('');
    onBulkAddSpins(numbers);
    setBulkInput('');
  };

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Manual Keypad / Single Input */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Manual Spin Entry (0 - 36)</h3>
          
          <form onSubmit={handleSingleSubmit} className="space-y-4">
            <div className="flex space-x-2">
              <input
                type="number"
                min="0"
                max="36"
                value={singleInput}
                onChange={(e) => setSingleInput(e.target.value)}
                placeholder="Enter number (0-36)"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-red-500 font-mono text-lg"
              />
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-500 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-red-600/30 transition-all flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Add Spin</span>
              </button>
            </div>
          </form>

          {/* Quick Keypad Grid */}
          <div className="mt-6">
            <div className="text-xs text-slate-400 mb-2 font-medium">Quick Keypad:</div>
            <div className="grid grid-cols-7 gap-1.5">
              <button
                onClick={() => onAddSpin(0)}
                className="col-span-7 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-sm shadow"
              >
                0 (Zero)
              </button>
              {Array.from({ length: 36 }, (_, i) => i + 1).map((num) => {
                const isRed = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(num);
                return (
                  <button
                    key={num}
                    onClick={() => onAddSpin(num)}
                    className={`py-2 rounded-lg font-bold text-xs text-white shadow transition-all active:scale-95 ${
                      isRed ? 'bg-red-600 hover:bg-red-500' : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bulk Import / Paste Area */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Bulk Import (500+ Spins)</h3>
              <button
                onClick={onLoadInitial500}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 px-3 py-1.5 rounded-lg border border-slate-700 font-medium transition-all"
              >
                Load Default 500 History
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Paste comma-separated or space-separated results (e.g., <code className="text-red-400">17, 0, 32, 5, 21, 14, 8</code>). Order is preserved chronologically (oldest to newest).
            </p>

            <form onSubmit={handleBulkSubmit} className="space-y-4">
              <textarea
                rows={6}
                value={bulkInput}
                onChange={(e) => setBulkInput(e.target.value)}
                placeholder="17, 0, 32, 5, 21, 14, 8, 19, 27, 3..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-white placeholder-slate-600 focus:outline-none focus:border-red-500 font-mono text-xs leading-relaxed resize-none"
              ></textarea>

              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-6 py-2.5 rounded-xl border border-slate-700 text-xs transition-all flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Import History</span>
                </button>

                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-red-400 hover:text-red-300 text-xs font-medium flex items-center space-x-1 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear All History</span>
                </button>
              </div>
            </form>
          </div>

          {errorMsg && (
            <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center space-x-2 text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* History Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Rotation History Log ({spins.length} Total)</h3>
          <span className="text-xs text-slate-500">Chronological Order (Oldest first)</span>
        </div>

        <div className="overflow-x-auto max-h-96 scrollbar-thin">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-500 uppercase font-mono">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Number</th>
                <th className="py-3 px-4">Color</th>
                <th className="py-3 px-4">Dozen</th>
                <th className="py-3 px-4">Column</th>
                <th className="py-3 px-4">Parity</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
              {spins.slice().reverse().map((spin, idx) => {
                const actualIndex = spins.length - idx;
                return (
                  <tr key={spin.id || idx} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 text-slate-500">#{actualIndex}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex w-7 h-7 rounded-lg items-center justify-center font-bold text-white shadow-sm ${
                        spin.color === 'red' ? 'bg-red-600' : spin.color === 'black' ? 'bg-slate-800' : 'bg-emerald-600'
                      }`}>
                        {spin.number}
                      </span>
                    </td>
                    <td className="py-3 px-4 uppercase font-bold" style={{ color: spin.color === 'red' ? '#ef4444' : spin.color === 'black' ? '#94a3b8' : '#10b981' }}>
                      {spin.color}
                    </td>
                    <td className="py-3 px-4 text-slate-300">Dozen {spin.dozen || '-'}</td>
                    <td className="py-3 px-4 text-slate-300">Col {spin.column || '-'}</td>
                    <td className="py-3 px-4 uppercase text-slate-400">{spin.parity}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onDeleteSpin(spin.id)}
                        className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg transition-colors"
                        title="Delete spin"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
