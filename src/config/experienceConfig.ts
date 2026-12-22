import { LoveLetterContent, PageMeta } from '../types';

export const PAGE_METAS: PageMeta[] = [
  {
    index: 0,
    id: 'intro',
    label: 'Beginning',
    chapterTitle: 'First Impression',
    subtitle: 'For you alone',
  },
  {
    index: 1,
    id: 'message',
    label: 'My Letter',
    chapterTitle: 'The Real Message',
    subtitle: 'From my heart',
  },
  {
    index: 2,
    id: 'reply',
    label: 'Your Reply',
    chapterTitle: 'Your Honest Reply',
    subtitle: 'Take your time',
  },
];

export const LOVE_LETTER_CONTENT: LoveLetterContent = {
  recipientSalutation: 'For someone truly unforgettable',
  senderSignature: 'With all my heart',

  introTitle: 'Every Quiet Moment Led Me Here',
  introLead:
    'I made this small, calm corner filled with music and warmth so you could read what I have been meaning to tell you—without rush, without noise, just us.',
  introQuote: 'Some people arrive softly and suddenly become the brightest part of every day.',
  introButton: 'Open My Message',

  messageKicker: 'Chapter Two · From My Heart',
  messageTitle: 'What I Truly Want You to Know',
  messageGreeting: 'My dearest,',
  messageParagraphs: [
    'Before anything else, I want you to know how deeply I appreciate the way you exist in this world. Your laugh softens even the heaviest days, and the quiet kindness you carry never goes unnoticed.',
    'Somewhere along the way, talking to you stopped being just a favorite part of my day and started feeling like home. I notice the small things—your warmth, your honesty, the way you make ordinary moments feel worth remembering.',
    'I did not want to send just another ordinary text that scrolls past in a second. You deserve words that pause time a little. So here is the simplest truth I know: I care for you more than words usually let me say, and I would love to keep building something real, gentle, and lasting with you.',
    'No pressure, no expectations—only honesty from a heart that is genuinely grateful it found you.',
  ],
  messageClosing: 'Whenever you are ready, I would truly love to hear what is on your mind.',
  messageButton: 'Write Your Honest Reply',

  replyKicker: 'Chapter Three · Your Voice',
  replyTitle: 'Tell Me Honestly What Your Heart Feels',
  replySubtitle:
    'Whatever you feel right now is completely welcome here. Take a breath, choose how it lands, and write in your own words.',
  feelingOptions: [
    'My heart smiled',
    'I feel the same',
    'Let us talk soon',
    'I need a little time',
  ],
  replyPlaceholder: 'Write your honest thoughts here... every word matters to me.',
  replyButton: 'Send My Honest Reply',

  confirmationTitle: 'Your Words Are Kept Safely Here',
  confirmationSubtitle:
    'Thank you for being honest with me. You can copy your reply below to send it directly, or return to read the letter anytime.',
};
