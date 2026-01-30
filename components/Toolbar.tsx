
import React, { useState } from 'react';
import { 
  Bold, Italic, Underline, List, ListOrdered, AlignLeft, 
  AlignCenter, AlignRight, Heading1, Heading2, Type, 
  Sparkles, Download, PanelRightOpen, PanelRightClose,
  Eye, EyeOff, FileText, Upload, ChevronDown, Printer
} from 'lucide-react';

interface ToolbarProps {
  onFormat: (command: string, value?: string) => void;
  onAIAction: (action: any) => void;
  onExportPDF: () => void;
  onExportWord: () => void;
  onImport: () => void;
  onToggleShortCodes: () => void;
  onTogglePreview: () => void;
  activeStates: any;
  isShortCodesOpen: boolean;
  isPreviewOpen: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  onFormat, onAIAction, onExportPDF, onExportWord, onImport,
  onToggleShortCodes, onTogglePreview, activeStates, isShortCodesOpen, isPreviewOpen
}) => {
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);

  const formatButton = (cmd: string, icon: React.ReactNode, label: string, isActive: boolean = false, value: string = '') => (
    <button
      onClick={() => onFormat(cmd, value)}
      className={`p-1.5 rounded transition-all flex items-center gap-2 border border-transparent ${
        isActive ? 'bg-blue-100 text-blue-700 border-blue-200' : 'text-slate-600 hover:bg-slate-100'
      }`}
      title={label}
    >
      {icon}
    </button>
  );

  return (
    <div className="bg-white border-b border-slate-300 sticky top-0 z-50 px-4 py-1.5 flex flex-wrap items-center gap-1 shadow-sm no-print select-none">
      
      {/* File Menu */}
      <div className="relative border-r border-slate-200 pr-2 mr-1">
        <button 
          onClick={() => setIsFileMenuOpen(!isFileMenuOpen)}
          className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 rounded text-sm font-bold text-slate-800"
        >
          File <ChevronDown size={14} />
        </button>
        
        {isFileMenuOpen && (
          <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-slate-300 rounded-lg shadow-2xl z-[100] p-1.5 animate-in fade-in zoom-in-95 duration-100">
            <button 
              onClick={() => { onImport(); setIsFileMenuOpen(false); }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 rounded flex items-center gap-2 transition-colors"
            >
              <Upload size={16} className="text-slate-500" /> Import File
            </button>
            <div className="h-px bg-slate-200 my-1"></div>
            <button 
              onClick={() => { onExportPDF(); setIsFileMenuOpen(false); }}
              className="w-full text-left px-3 py-2.5 text-sm font-semibold text-slate-950 hover:bg-slate-100 rounded flex items-center gap-2 transition-colors"
            >
              <Printer size={16} className="text-blue-600" /> Print / Export PDF
            </button>
            <button 
              onClick={() => { onExportWord(); setIsFileMenuOpen(false); }}
              className="w-full text-left px-3 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-100 rounded flex items-center gap-2 transition-colors"
            >
              <Download size={16} className="text-slate-500" /> Export to Word
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-slate-200">
        <button 
          onClick={onExportPDF}
          className="p-1.5 rounded transition-all flex items-center gap-2 bg-slate-900 text-white hover:bg-black border border-slate-900 shadow-md px-3"
          title="Export to PDF"
        >
          <FileText size={16} />
          <span className="text-xs font-black uppercase tracking-tight">Export PDF</span>
        </button>
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-slate-200">
        {formatButton('bold', <Bold size={16} />, 'Bold', activeStates.bold)}
        {formatButton('italic', <Italic size={16} />, 'Italic', activeStates.italic)}
        {formatButton('underline', <Underline size={16} />, 'Underline', activeStates.underline)}
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-slate-200">
        {formatButton('formatBlock', <Heading1 size={16} />, 'Heading 1', activeStates.heading1, 'h1')}
        {formatButton('formatBlock', <Heading2 size={16} />, 'Heading 2', activeStates.heading2, 'h2')}
        {formatButton('formatBlock', <Type size={16} />, 'Normal', !activeStates.heading1 && !activeStates.heading2, 'p')}
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-slate-200">
        {formatButton('insertUnorderedList', <List size={16} />, 'List', activeStates.listUnordered)}
        {formatButton('insertOrderedList', <ListOrdered size={16} />, 'Numbers', activeStates.listOrdered)}
      </div>

      <div className="flex items-center gap-1 px-2 border-r border-slate-200">
        {formatButton('justifyLeft', <AlignLeft size={16} />, 'Left', activeStates.alignLeft)}
        {formatButton('justifyCenter', <AlignCenter size={16} />, 'Center', activeStates.alignCenter)}
        {formatButton('justifyRight', <AlignRight size={16} />, 'Right', activeStates.alignRight)}
      </div>

      <div className="flex items-center gap-1 px-2">
        <button 
          onClick={onTogglePreview}
          className={`p-1.5 rounded transition-all flex items-center gap-2 border ${isPreviewOpen ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'text-slate-600 hover:bg-slate-100 border-transparent'}`}
        >
          {isPreviewOpen ? <EyeOff size={18} /> : <Eye size={18} />}
          <span className="text-xs font-bold">Preview</span>
        </button>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button 
          onClick={onToggleShortCodes}
          className={`p-1.5 rounded transition-all flex items-center gap-2 border ${isShortCodesOpen ? 'bg-blue-50 text-blue-700 border-blue-200' : 'text-slate-600 hover:bg-slate-100 border-transparent'}`}
        >
          {isShortCodesOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          <span className="text-xs font-bold">Templates</span>
        </button>

        <div className="relative group">
          <button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:shadow-lg transition-all">
            <Sparkles size={16} />
            <span>AI Assistant</span>
          </button>
          
          <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-slate-300 rounded-lg shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-1.5 z-[60]">
            <button onClick={() => onAIAction('summarize')} className="w-full text-left px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 rounded flex items-center gap-2"><Sparkles size={14} className="text-blue-500" /> Summarize</button>
            <button onClick={() => onAIAction('elaborate')} className="w-full text-left px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 rounded flex items-center gap-2"><Sparkles size={14} className="text-indigo-500" /> Elaborate</button>
            <button onClick={() => onAIAction('fix_grammar')} className="w-full text-left px-3 py-2 text-sm font-medium text-slate-900 hover:bg-slate-100 rounded flex items-center gap-2"><Sparkles size={14} className="text-emerald-500" /> Fix Grammar</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
