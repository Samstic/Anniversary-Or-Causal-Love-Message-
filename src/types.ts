export type PageIndex = 0 | 1 | 2;

export interface PageMeta {
  index: PageIndex;
  id: 'intro' | 'message' | 'reply';
  label: string;
  chapterTitle: string;
  subtitle: string;
}

export interface HeartParticle {
  id: number;
  kind: 'heart' | 'outline-heart' | 'petal' | 'glow';
  x: number;
  size: number;
  duration: number;
  delay: number;
  driftX: number;
  opacity: number;
  color: string;
  rotateStart: number;
  rotateEnd: number;
}

export interface SavedReply {
  feeling: string;
  message: string;
  sentAt: string;
}

export interface LoveLetterContent {
  recipientSalutation: string;
  senderSignature: string;
  introTitle: string;
  introLead: string;
  introQuote: string;
  introButton: string;
  messageKicker: string;
  messageTitle: string;
  messageGreeting: string;
  messageParagraphs: string[];
  messageClosing: string;
  messageButton: string;
  replyKicker: string;
  replyTitle: string;
  replySubtitle: string;
  feelingOptions: string[];
  replyPlaceholder: string;
  replyButton: string;
  confirmationTitle: string;
  confirmationSubtitle: string;
}
