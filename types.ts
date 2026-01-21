
export interface HeroData {
  name: string;
  description: string;
  imageUrl?: string;
}

export interface SuggestedName {
  name: string;
  reason: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  GENERATING_NAMES = 'GENERATING_NAMES',
  GENERATING_HERO = 'GENERATING_HERO',
  EDITING_HERO = 'EDITING_HERO',
  SURPRISING = 'SURPRISING',
  SUPPORT_THINKING = 'SUPPORT_THINKING',
  ERROR = 'ERROR'
}

export type ModalType = 'privacy' | 'terms' | 'support' | null;
