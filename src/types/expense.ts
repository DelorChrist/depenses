export type IconName =
  | 'car'
  | 'shopping-cart'
  | 'home'
  | 'utensils'
  | 'heart-pulse'
  | 'graduation-cap'
  | 'plane'
  | 'smartphone'
  | 'wallet'
  | 'wrench'
  | 'gift'
  | 'music';

export type AccentColor =
  | 'blue'
  | 'emerald'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'cyan';

export interface ExpenseTitle {
  id: string;
  name: string;
  icon: IconName;
  color: AccentColor;
  createdAt: string;
}

export interface ExpenseItem {
  id: string;
  titleId: string;
  amount: number;
  label: string;
  date: string; // Format YYYY-MM-DD
  createdAt: string;
  isVoiceNote?: boolean;
}

export interface ParsedVoiceExpense {
  amount: number | null;
  label: string;
  matchedTitleId: string | null;
  rawTranscript: string;
}
