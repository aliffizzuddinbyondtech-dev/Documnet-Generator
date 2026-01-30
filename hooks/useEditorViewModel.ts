
import { useState, useRef, useCallback, useEffect } from 'react';
import { processAIAssistance } from '../services/geminiService';
import { AIAction, AIRenderingState } from '../types';

export interface FormattingState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  listUnordered: boolean;
  listOrdered: boolean;
  alignLeft: boolean;
  alignCenter: boolean;
  alignRight: boolean;
  heading1: boolean;
  heading2: boolean;
}

const INITIAL_CONTENT = `<h1>Professional Document</h1><p>This editor now supports <b>multi-page layouts</b>. As you type more content, the canvas will grow, and you will see dashed lines indicating where the A4 page breaks will occur in your final PDF.</p><p>Try adding several paragraphs of text to see the pagination in action.</p><h2>How it works</h2><ul><li><b>Page Breaks:</b> Dashed lines appear every 297mm.</li><li><b>Page Counter:</b> Look at the bottom left status bar.</li><li><b>Export:</b> Printing will automatically split content across pages.</li></ul><p>${"This is placeholder text to test multi-page flow. ".repeat(60)}</p>`;

export const useEditorViewModel = () => {
  const [title, setTitle] = useState('Untitled Document');
  const [wordCount, setWordCount] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [isShortCodesOpen, setIsShortCodesOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(true); 
  const [htmlContent, setHtmlContent] = useState(INITIAL_CONTENT);
  const [zoom, setZoom] = useState(0.8); 
  const [activeFormatting, setActiveFormatting] = useState<FormattingState>({
    bold: false, italic: false, underline: false,
    listUnordered: false, listOrdered: false,
    alignLeft: true, alignCenter: false, alignRight: false,
    heading1: false, heading2: false,
  });

  const [aiState, setAiState] = useState<AIRenderingState>({
    isLoading: false, error: null, suggestion: null
  });

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const syncContent = useCallback(() => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const text = editorRef.current.innerText || '';
      const height = editorRef.current.scrollHeight;
      
      const mmInPx = 3.7795275591;
      const pageHeightPx = 297 * mmInPx;
      const estimatedPages = Math.max(1, Math.ceil(height / pageHeightPx));
      
      setHtmlContent(html);
      setPageCount(estimatedPages);
      
      const words = text.trim().split(/\s+/).filter(w => w.length > 0);
      setWordCount(words.length);
    }
  }, []);

  const updateActiveFormatting = useCallback(() => {
    setActiveFormatting({
      bold: document.queryCommandState('bold'),
      italic: document.queryCommandState('italic'),
      underline: document.queryCommandState('underline'),
      listUnordered: document.queryCommandState('insertUnorderedList'),
      listOrdered: document.queryCommandState('insertOrderedList'),
      alignLeft: document.queryCommandState('justifyLeft'),
      alignCenter: document.queryCommandState('justifyCenter'),
      alignRight: document.queryCommandState('justifyRight'),
      heading1: document.queryCommandValue('formatBlock') === 'h1',
      heading2: document.queryCommandValue('formatBlock') === 'h2',
    });
    syncContent();
  }, [syncContent]);

  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML) {
      editorRef.current.innerHTML = INITIAL_CONTENT;
      syncContent();
    }
  }, []); 

  useEffect(() => {
    document.documentElement.style.setProperty('--zoom-level', zoom.toString());
  }, [zoom]);

  const format = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    syncContent();
    updateActiveFormatting();
    editorRef.current?.focus();
  };

  const exportPDF = () => {
    // 1. Force state synchronization
    syncContent(); 
    
    // 2. Open print dialog
    // The App component will have already mirrored htmlContent to the print-root via Portal
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b') { e.preventDefault(); format('bold'); }
      if (e.key === 'i') { e.preventDefault(); format('italic'); }
      if (e.key === 'u') { e.preventDefault(); format('underline'); }
      if (e.key === 'p') { e.preventDefault(); exportPDF(); }
    }
    setTimeout(updateActiveFormatting, 10);
  };

  const insertHtml = (content: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editorRef.current.contains(range.commonAncestorContainer)) {
        document.execCommand('insertHTML', false, content);
        syncContent();
        return;
      }
    }
    editorRef.current.innerHTML += content;
    syncContent();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    
    if (html) {
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = html;
      
      const elements = tempDiv.querySelectorAll('*');
      elements.forEach(el => {
        el.removeAttribute('id');
        el.removeAttribute('class');
        
        if (el instanceof HTMLElement) {
          el.style.fontFamily = '';
          el.style.lineHeight = '';
          
          if (el.tagName === 'TD' || el.tagName === 'TH' || el.tagName === 'TABLE') {
            if (!el.style.border) {
              el.style.border = '1px solid black';
            }
            // Preserve column widths if specifically set by Google Docs
            if (!el.style.width && el.getAttribute('width')) {
              el.style.width = el.getAttribute('width') + 'px';
            }
          }
        }
      });

      document.execCommand('insertHTML', false, tempDiv.innerHTML);
    }
    else if (text) {
      document.execCommand('insertText', false, text);
    }
    
    syncContent();
  };

  const exportWord = () => {
    if (!editorRef.current) return;
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><style>body { font-family: sans-serif; } table { border-collapse: collapse; width: 100%; } td { border: 1px solid black; padding: 5px; }</style></head><body>`;
    const footer = "</body></html>";
    const sourceHTML = header + editorRef.current.innerHTML + footer;
    const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title}.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const triggerImport = () => { fileInputRef.current?.click(); };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (editorRef.current) {
        editorRef.current.innerHTML = content;
        syncContent();
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const executeAIAction = async (action: AIAction) => {
    const selection = window.getSelection();
    const selectedText = selection?.toString() || '';
    const textToProcess = selectedText || editorRef.current?.innerText || '';
    if (!textToProcess.trim()) return;
    setAiState({ isLoading: true, error: null, suggestion: null });
    try {
      const result = await processAIAssistance(action, textToProcess);
      setAiState({ isLoading: false, error: null, suggestion: result });
    } catch (err: any) {
      setAiState({ isLoading: false, error: err.message, suggestion: null });
    }
  };

  const applyAISuggestion = () => {
    if (aiState.suggestion) {
      insertHtml(`<span style="color: #2563eb; background: #eff6ff; padding: 0 2px; border-radius: 2px;">${aiState.suggestion}</span>`);
      setAiState({ ...aiState, suggestion: null });
    }
  };

  const togglePreview = () => {
    syncContent();
    setIsPreviewOpen(!isPreviewOpen);
  };

  return {
    title, setTitle, wordCount, pageCount,
    isShortCodesOpen, setIsShortCodesOpen,
    isPreviewOpen, setIsPreviewOpen,
    htmlContent, activeFormatting,
    aiState, editorRef, fileInputRef,
    zoom, setZoom,
    syncContent, format, insertHtml, handlePaste, handleKeyDown, updateActiveFormatting,
    executeAIAction, applyAISuggestion, discardAISuggestion: () => setAiState({ ...aiState, suggestion: null, error: null }),
    exportPDF, exportWord, triggerImport, handleImport,
    toggleShortCodes: () => setIsShortCodesOpen(!isShortCodesOpen),
    togglePreview
  };
};
