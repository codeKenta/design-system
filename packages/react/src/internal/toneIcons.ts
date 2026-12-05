import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { StatusTone } from './statusTones';

/** One icon per status tone, so colour is never the only signal (Alert, Toast). */
export const TONE_ICONS: Record<StatusTone, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  neutral: Info,
};
