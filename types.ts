
export type AIAction = 'summarize' | 'elaborate' | 'fix_grammar' | 'change_tone' | 'translate';

export interface DocumentState {
  title: string;
  content: string;
  wordCount: number;
}

export interface AIRenderingState {
  isLoading: boolean;
  error: string | null;
  suggestion: string | null;
}

export interface ShortCode {
  id: string;
  name: string;
  code: string;
  content: string;
  category: 'General' | 'Template' | 'Contact' | 'Formatting';
  description: string;
}
