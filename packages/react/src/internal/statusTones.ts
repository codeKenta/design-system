/** Tones of status messages (Alert, Toast). No imports: schema files read it. */
export const STATUS_TONES = ['info', 'success', 'warning', 'danger', 'neutral'] as const;
export type StatusTone = (typeof STATUS_TONES)[number];
