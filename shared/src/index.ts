export type LetterStatus = 'draft' | 'published';

export type TemplateId = 'birthday' | 'apology';

export type LetterElementType = 'text' | 'photo' | 'sticker' | 'audio';

export type EnvironmentalEffect = 'petals' | 'maple' | 'both' | 'none';

export type FontFamilyToken = 'display' | 'body' | 'script';

export type PageLayoutType = 'centered' | 'scrapbook' | 'split';

export interface EnvelopeConfig {
  envelopeColor: string;
  waxSealColor: string;
  waxSealType: 'heart' | 'flower' | 'envelope';
}

export interface PageBackgroundConfig {
  color: string;
  texture: 'none' | 'paper-dots' | 'parchment';
  botanicalTrim?: boolean;
}

export interface LetterElementContent {
  text?: string;
  url?: string;
  caption?: string;
  stickerId?: string;
}

export interface LetterElementStyle {
  fontFamily?: FontFamilyToken;
  fontSize?: 'sm' | 'md' | 'lg' | 'xl';
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  italic?: boolean;
  x?: number;
  y?: number;
  rotation?: number;
  scale?: number;
}

export interface LetterElement {
  id: string;
  pageId: string;
  type: LetterElementType;
  content: LetterElementContent;
  styleConfig: LetterElementStyle;
  orderIndex: number;
}

export interface LetterPage {
  id: string;
  letterId: string;
  orderIndex: number;
  layoutType: PageLayoutType;
  backgroundConfig: PageBackgroundConfig;
  elements: LetterElement[];
}

export interface Letter {
  id: string;
  creatorId: string;
  title: string;
  recipientName: string;
  closingSignature?: string;
  sharingToken: string;
  templateId?: TemplateId;
  status: LetterStatus;
  version: number;
  lastAutoSavedAt?: string;
  envelopeConfig: EnvelopeConfig;
  musicUrl?: string | null;
  environmentalEffect: EnvironmentalEffect;
  pages: LetterPage[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  category: string;
  description: string;
  primaryColor: string;
  accentColor: string;
  defaultEnvelopeConfig: EnvelopeConfig;
  defaultEnvironmentalEffect: EnvironmentalEffect;
  defaultBackgroundConfig: PageBackgroundConfig;
  defaultFontFamily: FontFamilyToken;
  defaultItalic: boolean;
  previewImageUrl: string;
}

export interface ColorToken {
  cream: string;
  creamLight: string;
  parchment: string;
  forest: string;
  forestDeep: string;
  hotPink: string;
  sage: string;
  antiqueGold: string;
  ink: string;
  muted: string;
}

export const COLOR_TOKENS: ColorToken = {
  cream: '#FFF6D0',
  creamLight: '#FFF9E8',
  parchment: '#F5E9D5',
  forest: '#2D5A27',
  forestDeep: '#1F421C',
  hotPink: '#FF3EA5',
  sage: '#D8E3D1',
  antiqueGold: '#C9A86A',
  ink: '#3C3325',
  muted: '#756B58',
};

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  requestId?: string;
}

export interface ApiErrorDetails {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorDetails;
  requestId?: string;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  timestamp: string;
  database: 'configured' | 'unconfigured';
}

export interface AuthMeResponse {
  user: UserProfile;
}
