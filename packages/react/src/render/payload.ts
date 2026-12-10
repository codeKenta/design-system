import type { ChangeEvent } from 'react';

/** JSON-safe data an event passes to its action. */
export type ActionPayload =
  | undefined
  | string
  | string[]
  | number
  | boolean
  | { value: string }
  | { checked: boolean; value: string }
  | { key: string; direction: 'ascending' | 'descending' };

const isChangeEvent = (value: unknown): value is ChangeEvent<HTMLInputElement> =>
  typeof value === 'object' && value !== null && 'target' in value;

/**
 * Turns an event's arguments into a JSON-safe payload, so actions never receive DOM events.
 * `onClick`, `onDismiss` and unknown events pass nothing.
 */
export function payloadOf(event: string, args: unknown[]): ActionPayload {
  const [first, second] = args;
  switch (event) {
    case 'onChange': {
      if (!isChangeEvent(first)) return undefined;
      const { target } = first;
      return target.type === 'checkbox' || target.type === 'radio'
        ? { checked: target.checked, value: target.value }
        : { value: target.value };
    }
    case 'onValueChange':
    case 'onSelect':
      return typeof first === 'string' || typeof first === 'number' || Array.isArray(first)
        ? (first as string | number | string[])
        : undefined;
    case 'onOpenChange':
      return typeof first === 'boolean' ? first : undefined;
    case 'onSortChange':
      return typeof first === 'string' && (second === 'ascending' || second === 'descending')
        ? { key: first, direction: second }
        : undefined;
    default:
      return undefined;
  }
}
