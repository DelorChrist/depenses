import {
  Car,
  ShoppingCart,
  Home,
  Utensils,
  HeartPulse,
  GraduationCap,
  Plane,
  Smartphone,
  Wallet,
  Wrench,
  Gift,
  Music,
} from 'lucide-react';
import type { IconName } from '../types/expense';

interface TitleIconProps {
  name: IconName;
  className?: string;
}

export function TitleIcon({ name, className = 'w-5 h-5' }: TitleIconProps) {
  switch (name) {
    case 'car':
      return <Car className={className} aria-hidden="true" />;
    case 'shopping-cart':
      return <ShoppingCart className={className} aria-hidden="true" />;
    case 'home':
      return <Home className={className} aria-hidden="true" />;
    case 'utensils':
      return <Utensils className={className} aria-hidden="true" />;
    case 'heart-pulse':
      return <HeartPulse className={className} aria-hidden="true" />;
    case 'graduation-cap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'plane':
      return <Plane className={className} aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'wallet':
      return <Wallet className={className} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'gift':
      return <Gift className={className} aria-hidden="true" />;
    case 'music':
      return <Music className={className} aria-hidden="true" />;
  }
}
