import type { AccentColor, IconName } from '../types/expense';

export interface IconOption {
  name: IconName;
  label: string;
}

export const ICON_OPTIONS: IconOption[] = [
  { name: 'car', label: 'Voiture et Permis' },
  { name: 'shopping-cart', label: 'Courses' },
  { name: 'home', label: 'Logement' },
  { name: 'utensils', label: 'Repas' },
  { name: 'heart-pulse', label: 'Santé' },
  { name: 'graduation-cap', label: 'Formation' },
  { name: 'plane', label: 'Voyage' },
  { name: 'smartphone', label: 'Abonnements' },
  { name: 'wallet', label: 'Finances' },
  { name: 'wrench', label: 'Entretien' },
  { name: 'gift', label: 'Cadeaux' },
  { name: 'music', label: 'Loisirs' },
];

export interface ColorStyle {
  name: AccentColor;
  label: string;
  badgeBg: string;
  badgeText: string;
  barBg: string;
  ring: string;
}

export const COLOR_OPTIONS: Record<AccentColor, ColorStyle> = {
  blue: {
    name: 'blue',
    label: 'Bleu',
    badgeBg: 'bg-blue-500/15',
    badgeText: 'text-blue-400',
    barBg: 'bg-blue-500',
    ring: 'ring-blue-500/40',
  },
  emerald: {
    name: 'emerald',
    label: 'Émeraude',
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-400',
    barBg: 'bg-emerald-500',
    ring: 'ring-emerald-500/40',
  },
  violet: {
    name: 'violet',
    label: 'Violet',
    badgeBg: 'bg-violet-500/15',
    badgeText: 'text-violet-400',
    barBg: 'bg-violet-500',
    ring: 'ring-violet-500/40',
  },
  amber: {
    name: 'amber',
    label: 'Ambre',
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-400',
    barBg: 'bg-amber-500',
    ring: 'ring-amber-500/40',
  },
  rose: {
    name: 'rose',
    label: 'Rose',
    badgeBg: 'bg-rose-500/15',
    badgeText: 'text-rose-400',
    barBg: 'bg-rose-500',
    ring: 'ring-rose-500/40',
  },
  cyan: {
    name: 'cyan',
    label: 'Cyan',
    badgeBg: 'bg-cyan-500/15',
    badgeText: 'text-cyan-400',
    barBg: 'bg-cyan-500',
    ring: 'ring-cyan-500/40',
  },
};
