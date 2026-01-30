
import React, { useEffect } from 'react';
import { useEditorViewModel } from './hooks/useEditorViewModel';
import Toolbar from './components/Toolbar';
import ShortCodesPanel from './components/ShortCodesPanel';
import { Loader2, X, Check, FileText, Sparkles, Globe, ZoomIn, ZoomOut, Layers } from 'lucide-react';
import ReactDOM from 'react-dom';

const App: React.FC = () => {
  const vm = useEditorViewModel();

  // Create a portal for the print container to sit outside the scaled UI
  const printContainer = document.getElementById('print-root');

  return (
    <div className="min-h-screen flex flex-col h-screen overflow-hidden bg-slate-900">
      
      <input 
        type="file" 
        ref={vm.fileInputRef} 
        onChange={vm.handleImport} 
        className="hidden" 
        accept=".txt,.html,.htm" 
      />

      {/* Header */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-2 flex items-center gap-4 no-print shadow-xl z-50 flex-shrink-0">
        <div className="bg-blue-600 p-2 rounded text-white shadow-lg">
          <FileText size={20} />
        </div>
        <div className="flex-1">
          <input
            type="text"
            value={vm.title}
            onChange={(e) => vm.setTitle(e.target.value)}
            className="text-base font-bold text-slate-100 bg-transparent border-none focus:outline-none w-full"
            placeholder="Document Name"
          />
        </div>
        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
           <div className="flex items-center gap-2">
              <Layers size={14} className="text-slate-500" />
              <span>{vm.pageCount} {vm.pageCount === 1 ? 'Page' : 'Pages'}</span>
           </div>
           <div className="h-4 w-px bg-slate-800"></div>
           <span>{vm.wordCount} words</span>
           <div className="h-4 w-px bg-slate-800"></div>
           <span className="text-blue-400">PDF Ready</span>
        </div>
      </header>

      {/* Main Toolbar */}
      <Toolbar 
        onFormat={vm.format} 
        onAIAction={vm.executeAIAction} 
        onExportPDF={vm.exportPDF}
        onExportWord={vm.exportWord}
        onImport={vm.triggerImport}
        onToggleShortCodes={vm.toggleShortCodes}
        onTogglePreview={vm.togglePreview}
        activeStates={vm.activeFormatting}
        isShortCodesOpen={vm.isShortCodesOpen}
        isPreviewOpen={vm.isPreviewOpen}
      />

      <div className="flex flex-1 overflow-hidden relative">
        <div className="flex-1 overflow-auto custom-scroll workspace-area no-print bg-slate-800/50">
          <div className="side-by-side-wrapper py-10">
            
            {/* The Editor Page */}
            <div className="paper-container">
                <div className="mb-4 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] select-none">Editor Canvas</span>
                </div>
                <main 
                  ref={vm.editorRef}
                  contentEditable
                  suppressContentEditableWarning={true}
                  onInput={vm.syncContent}
                  onPaste={vm.handlePaste}
                  onKeyDown={vm.handleKeyDown}
                  onKeyUp={vm.updateActiveFormatting}
                  onMouseUp={vm.updateActiveFormatting}
                  className="editor-paper"
                />
            </div>

            {/* The Preview Page (Side by Side) */}
            {vm.isPreviewOpen && (
              <div className="paper-container animate-in fade-in slide-in-from-right-10 duration-500">
                <div className="mb-4 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                   <span className="text-[10px] font-black text-emerald-500/80 uppercase tracking-[0.3em] select-none">Live Mirror</span>
                </div>
                <aside 
                  className="editor-paper pointer-events-none select-none opacity-90 ring-1 ring-white/10 shadow-2xl"
                  dangerouslySetInnerHTML={{ __html: vm.htmlContent }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Side Panel for Snippets */}
        <ShortCodesPanel onInsert={vm.insertHtml} isOpen={vm.isShortCodesOpen} />
      </div>

      {/* Portal to the top-level print container for PDF export */}
      {printContainer && ReactDOM.createPortal(
        <div className="print-paper" dangerouslySetInnerHTML={{ __html: vm.htmlContent }} />,
        printContainer
      )}

      {/* AI Suggestion Modal */}
      {(vm.aiState.isLoading || vm.aiState.suggestion || vm.aiState.error) && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] z-[100] animate-in slide-in-from-bottom-5 no-print">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 rounded-t-2xl">
            <div className="flex items-center gap-2 text-blue-600 font-bold">
              {vm.aiState.isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              <span>{vm.aiState.isLoading ? 'Gemini is drafting...' : 'AI Suggestion'}</span>
            </div>
            <button onClick={vm.discardAISuggestion} className="text-slate-400 hover:text-slate-600 bg-white p-1 rounded-full shadow-sm">
              <X size={16} />
            </button>
          </div>
          <div className="p-6 max-h-[300px] overflow-y-auto">
            {vm.aiState.error && <div className="text-red-600 font-medium text-sm">{vm.aiState.error}</div>}
            {vm.aiState.suggestion && <div className="text-slate-800 text-lg leading-relaxed italic font-serif border-l-4 border-blue-100 pl-4">{vm.aiState.suggestion}</div>}
          </div>
          {vm.aiState.suggestion && (
            <div className="p-4 border-t border-slate-100 flex gap-3 justify-end rounded-b-2xl bg-slate-50/30">
              <button onClick={vm.discardAISuggestion} className="px-5 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">Discard</button>
              <button onClick={vm.applyAISuggestion} className="bg-blue-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center gap-2">
                <Check size={18} /> Apply Change
              </button>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-500 px-6 py-2 text-[10px] font-bold uppercase tracking-widest flex justify-between items-center no-print z-50 shadow-[0_-4px_10px_-1px_rgba(0,0,0,0.3)]">
        <div className="flex gap-8 items-center">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]"></div>
            <span className="text-slate-400 tracking-[0.2em]">System Ready</span>
          </div>
          <span className="hidden sm:inline opacity-50 tracking-widest">ISO 216 • A4 Standard</span>
        </div>
        
        <div className="flex items-center gap-6 bg-slate-900 px-4 py-1.5 rounded-full border border-slate-800">
           <div className="flex items-center gap-3">
              <ZoomOut size={14} className="cursor-pointer hover:text-white transition-colors" onClick={() => vm.setZoom(Math.max(0.3, vm.zoom - 0.1))} />
              <input 
                type="range" 
                min="0.3" 
                max="1.5" 
                step="0.05" 
                value={vm.zoom} 
                onChange={(e) => vm.setZoom(parseFloat(e.target.value))}
                className="w-20 sm:w-32 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <ZoomIn size={14} className="cursor-pointer hover:text-white transition-colors" onClick={() => vm.setZoom(Math.min(1.5, vm.zoom + 0.1))} />
              <span className="w-10 text-center font-mono text-slate-300">{Math.round(vm.zoom * 100)}%</span>
           </div>
           <div className="hidden sm:block h-4 w-px bg-slate-800"></div>
           <div className="hidden sm:flex items-center gap-2">
            <Globe size={12} className="text-slate-600" />
            <span className="text-slate-600">ENG</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
