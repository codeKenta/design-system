'use client';

import { Check, ChevronDown } from 'lucide-react';
import { Popover } from 'radix-ui';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { usePortalContainer } from '../../../internal/PortalContainer';
import { cx } from '../../../internal/cx';
import { isInvalid } from '../../../internal/invalid';
import { field } from '../../../styles/field.css';
import * as s from './Combobox.css';
import type { ComboboxOption, ComboboxOwnProps } from './Combobox.schema';
import { filterOptions } from './filter';

const OFFSET = 4;

export type ComboboxProps = ComboboxOwnProps &
  Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'value' | 'defaultValue' | 'onChange' | 'size' | 'color' | 'children' | 'list'
  > & {
    /** Chosen value (controlled). */
    value?: string;
    /** Called with the value of the chosen option. */
    onValueChange?: (value: string) => void;
    /** Custom content for an option, e.g. a font name drawn in that font. Defaults to the label. */
    renderOption?: (option: ComboboxOption) => ReactNode;
    ref?: Ref<HTMLInputElement>;
  };

/**
 * Pick one value from a list you can search: typing filters the options, the arrow keys move
 * through them, Enter chooses and Escape closes. Follows the WAI-ARIA combobox pattern with a
 * list popup; focus stays in the text field and `aria-activedescendant` points at the active
 * option. FormField labels the text field.
 */
export function Combobox({
  options,
  emptyMessage,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  renderOption,
  name,
  invalid = false,
  'aria-invalid': ariaInvalid,
  disabled = false,
  required = false,
  className,
  style,
  onKeyDown,
  onBlur,
  ...rest
}: ComboboxProps) {
  const container = usePortalContainer();
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const chosen = value ?? own;
  const chosenOption = options.find((option) => option.value === chosen);
  const [open, setOpen] = useState(false);
  /** What was typed since the list opened; `null` shows every option. */
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState<string | undefined>(undefined);

  const visible = useMemo(
    () => (query === null ? options : filterOptions(options, query)),
    [options, query],
  );
  const enabled = visible.filter((option) => !option.disabled);
  const optionId = (option: ComboboxOption) => `${listId}-${String(options.indexOf(option))}`;
  const activeOption = enabled.find((option) => option.value === active);

  useEffect(() => {
    if (!open || !activeOption) return;
    const element = listRef.current?.querySelector(`[id="${optionId(activeOption)}"]`);
    element?.scrollIntoView({ block: 'nearest' });
    // optionId depends only on options and listId, which activeOption already reflects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeOption]);

  const close = () => {
    setOpen(false);
    setQuery(null);
    setActive(undefined);
  };

  const openList = (start?: 'first' | 'last') => {
    setOpen(true);
    const initial =
      start === 'last'
        ? enabled.at(-1)
        : start === 'first'
          ? enabled[0]
          : (enabled.find((option) => option.value === chosen) ?? enabled[0]);
    setActive(initial?.value);
  };

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (value === undefined) setOwn(option.value);
    onValueChange?.(option.value);
    close();
  };

  const move = (by: 1 | -1) => {
    if (enabled.length === 0) return;
    const index = enabled.findIndex((option) => option.value === active);
    const next = index === -1 ? (by === 1 ? 0 : enabled.length - 1) : index + by;
    setActive(enabled[(next + enabled.length) % enabled.length]?.value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openList();
        else if (!event.altKey) move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList();
        else move(-1);
        break;
      case 'Enter':
        if (open) {
          event.preventDefault();
          if (activeOption) choose(activeOption);
        }
        break;
      case 'Escape':
        if (open || query !== null) {
          event.preventDefault();
          close();
        }
        break;
      case 'Tab':
        if (open) close();
        break;
    }
  };

  return (
    <Popover.Root open={open && !disabled}>
      <Popover.Anchor asChild>
        <span ref={wrapperRef} className={s.wrapper} style={style}>
          <input
            {...rest}
            type="text"
            role="combobox"
            autoComplete="off"
            spellCheck={false}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listId}
            aria-activedescendant={open && activeOption ? optionId(activeOption) : undefined}
            aria-invalid={isInvalid(invalid, ariaInvalid) || undefined}
            aria-required={required || undefined}
            disabled={disabled}
            placeholder={placeholder}
            value={query ?? chosenOption?.label ?? ''}
            className={cx(field, s.input, className)}
            onChange={(event) => {
              const text = event.target.value;
              setQuery(text);
              setOpen(true);
              setActive(filterOptions(options, text).find((option) => !option.disabled)?.value);
            }}
            onClick={() => {
              if (!open) openList();
            }}
            onKeyDown={handleKeyDown}
            onBlur={(event) => {
              onBlur?.(event);
              close();
            }}
          />
          <ChevronDown className={s.chevron} aria-hidden="true" focusable={false} />
          {name !== undefined && (
            <input type="hidden" name={name} value={chosen ?? ''} disabled={disabled} />
          )}
        </span>
      </Popover.Anchor>
      <Popover.Portal container={container}>
        <Popover.Content
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={typeof rest['aria-label'] === 'string' ? rest['aria-label'] : undefined}
          align="start"
          sideOffset={OFFSET}
          collisionPadding={OFFSET * 2}
          className={s.listbox}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
          }}
          onEscapeKeyDown={close}
          onInteractOutside={(event) => {
            if (wrapperRef.current?.contains(event.target as Node)) event.preventDefault();
            else close();
          }}
        >
          {visible.length === 0 ? (
            <div role="option" aria-disabled="true" aria-selected="false" className={s.empty}>
              {emptyMessage}
            </div>
          ) : (
            visible.map((option) => {
              const selected = option.value === chosen;
              return (
                <div
                  key={option.value}
                  id={optionId(option)}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={option.disabled || undefined}
                  data-active={option.value === active ? '' : undefined}
                  className={s.option}
                  // Keep focus in the text field: choosing happens on click.
                  onMouseDown={(event) => {
                    event.preventDefault();
                  }}
                  onMouseMove={() => {
                    if (!option.disabled && active !== option.value) setActive(option.value);
                  }}
                  onClick={() => {
                    choose(option);
                  }}
                >
                  <span className={s.optionText}>
                    {renderOption ? renderOption(option) : option.label}
                    {option.description && (
                      <span className={s.description}>{option.description}</span>
                    )}
                  </span>
                  {selected && <Check className={s.check} aria-hidden="true" focusable={false} />}
                </div>
              );
            })
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
