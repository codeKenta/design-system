import { STATUS_TONES } from '../../../internal/statusTones';

export const TOAST_TONES = STATUS_TONES;
export const TOAST_LIVE = ['polite', 'assertive'] as const;
export const toastDefaults = { tone: 'info', live: 'polite', duration: 6000 } as const;
