export type CardStatus = 'draft' | 'published';

export interface CardElement {
  id: string;
  type: 'text' | 'photo' | 'sticker' | 'audio';
  content: Record<string, unknown>;
  styleConfig: Record<string, unknown>;
  orderIndex: number;
}

export interface CardPage {
  id: string;
  cardId: string;
  orderIndex: number;
  layoutType: string;
  backgroundConfig: Record<string, unknown>;
  elements: CardElement[];
}

export interface Card {
  id: string;
  creatorId: string;
  title: string;
  sharingToken: string;
  templateId?: string;
  status: CardStatus;
  version: number;
  lastAutoSavedAt?: string;
  envelopeConfig: Record<string, unknown>;
  musicUrl?: string;
  environmentalEffect?: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ColorToken {
  butter: string;
  forest: string;
  pink: string;
}

export const COLOR_TOKENS: ColorToken = {
  butter: '#FFFDD0',
  forest: '#2D5A27',
  pink: '#FF3EA5',
};
