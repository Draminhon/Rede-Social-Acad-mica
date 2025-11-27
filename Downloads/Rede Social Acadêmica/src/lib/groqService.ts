// Este arquivo agora apenas re-exporta as funções da API
// A moderação real acontece no backend
export { moderateContent, categorizeEvent } from './api';

export type ModerationResult = {
  category: 'acceptable' | 'spam' | 'mild-toxicity' | 'severe-toxicity';
  feedback?: string;
  confidence: number;
};

export type CategorizationResult = {
  tags: string[];
  confidence: number;
};
