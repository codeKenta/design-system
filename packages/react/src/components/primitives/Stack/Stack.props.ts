export const STACK_ALIGN = ['stretch', 'start', 'center', 'end'] as const;
export const STACK_JUSTIFY = ['start', 'center', 'end', 'between'] as const;

export const stackDefaults = { as: 'div', gap: 'md', align: 'stretch', justify: 'start' } as const;
