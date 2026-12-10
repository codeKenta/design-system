'use client';

import {
  Badge,
  Button,
  ColorField,
  Combobox,
  FormField,
  Inline,
  Input,
  Slider,
  Stack,
} from '@ds/react';
import type { EditableField, FieldValue } from '@ds/tokens';
import { plainText, stepIndex } from './draft';

export interface FieldControlProps {
  field: EditableField;
  /** The value set in the brand (draft or saved), or undefined when it sets none. */
  value: string | undefined;
  /** The value in effect in the previewed theme, for overrides that are not set. */
  effective: FieldValue;
  /** Changed since the last save. */
  changed: boolean;
  error: string | undefined;
  onChange: (path: string, value: string | null) => void;
  onRevert: (path: string) => void;
}

/** What a field shows when it sets nothing: the theme's value and where it comes from. */
function hint(field: EditableField, effective: FieldValue, off: boolean): string {
  const parts = [plainText(field.description)];
  if (effective.source === 'default') {
    const from = effective.reference
      ? `follows ${effective.reference.slice(1, -1).replace('semantic.', '')}`
      : field.path.startsWith('overrides.')
        ? 'from the brand choices'
        : 'the default';
    parts.push(`Now ${effective.value ?? 'unset'}, ${from}.`);
  }
  if (off) parts.push(`${effective.value ?? ''} is between steps; moving the slider snaps it.`);
  return parts.join(' ');
}

/**
 * One editable field, with the control its metadata names: colour, slider on the core scale,
 * searchable dropdown, or text. Fonts are text until the font picker arrives.
 */
export function FieldControl({
  field,
  value,
  effective,
  changed,
  error,
  onChange,
  onRevert,
}: FieldControlProps) {
  const { control, path } = field;
  const shown = value ?? effective.value;
  const slider = control.kind === 'slider' ? stepIndex(control.steps, shown) : undefined;
  const isOverride = path.startsWith('overrides.');
  const canClear = !field.required && value !== undefined;

  let input;
  switch (control.kind) {
    case 'color':
      input = (
        <ColorField
          pickerLabel={`${field.label}: pick a colour`}
          value={shown ?? ''}
          onValueChange={(next) => {
            onChange(path, next);
          }}
        />
      );
      break;
    case 'slider': {
      const steps = control.steps;
      input = (
        <Slider
          min={0}
          max={steps.length - 1}
          step={1}
          value={slider?.index ?? 0}
          valueText={(index) => {
            const step = steps[index];
            return step ? `${step.name} · ${step.value}` : '';
          }}
          onValueChange={(index) => {
            const step = steps[index];
            if (step) onChange(path, step.value);
          }}
        />
      );
      break;
    }
    case 'select':
      input = (
        <Combobox
          options={[...control.options]}
          emptyMessage="No match"
          value={shown ?? ''}
          onValueChange={(next) => {
            onChange(path, next);
          }}
        />
      );
      break;
    case 'font':
    case 'text':
      input = (
        <Input
          value={shown ?? ''}
          placeholder={control.kind === 'text' ? control.placeholder : undefined}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => {
            const next = event.target.value;
            onChange(path, next === '' && !field.required ? null : next);
          }}
        />
      );
      break;
  }

  return (
    <Stack gap="2xs">
      <FormField
        label={field.label}
        hint={hint(field, effective, slider !== undefined && !slider.exact && shown !== undefined)}
        error={error}
      >
        {input}
      </FormField>
      {(changed || canClear) && (
        <Inline gap="xs" align="center" wrap>
          {changed && <Badge tone="info">Unsaved</Badge>}
          {changed && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                onRevert(path);
              }}
            >
              Undo change
            </Button>
          )}
          {canClear && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                onChange(path, null);
              }}
            >
              {isOverride ? 'Reset to brand default' : 'Use default'}
            </Button>
          )}
        </Inline>
      )}
    </Stack>
  );
}
