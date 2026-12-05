import { STATUS_TONES } from '../../../internal/statusTones';

export const ALERT_TONES = STATUS_TONES;
export const ALERT_LIVE = ['off', 'polite', 'assertive'] as const;
export const ALERT_HEADING_LEVELS = ['h2', 'h3', 'h4', 'h5', 'h6'] as const;
export const alertDefaults = { tone: 'info', live: 'off' } as const;
