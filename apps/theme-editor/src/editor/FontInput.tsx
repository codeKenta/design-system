'use client';

import { Combobox, Input, type ComboboxOption, type ComboboxProps } from '@ds/react';
import { useMemo } from 'react';
import { firstFamily, fontStack, type FontIndex } from '../fonts/fonts';
import { FontSample } from './FontSample';

/** Props FormField puts on its control, passed on to whichever input is shown. */
type ControlProps = Pick<
  ComboboxProps,
  'id' | 'aria-describedby' | 'aria-invalid' | 'required' | 'disabled'
>;

export interface FontInputProps extends ControlProps {
  path: string;
  /** The stack in effect. */
  stack: string | undefined;
  fonts: FontIndex | undefined;
  /** Show the stack as text instead of the font list. */
  editStack: boolean;
  optional: boolean;
  onChange: (path: string, value: string | null) => void;
}

const optionsFor = new WeakMap<FontIndex, ComboboxOption[]>();
function fontOptions(fonts: FontIndex): ComboboxOption[] {
  let options = optionsFor.get(fonts);
  if (!options) {
    options = fonts.fonts.map((font) => ({
      value: font.id,
      label: font.family,
      description: font.category,
    }));
    optionsFor.set(fonts, options);
  }
  return options;
}

/**
 * A font field: a searchable list of Fontsource fonts, each drawn in its own font, that writes a
 * stack with fallbacks for the field. The stack itself can be edited as text, for system fonts
 * or a hand-made stack; that is also what shows while the list loads or when it cannot load.
 */
export function FontInput({
  path,
  stack,
  fonts,
  editStack,
  optional,
  onChange,
  ...control
}: FontInputProps) {
  const options = useMemo(() => (fonts ? fontOptions(fonts) : []), [fonts]);
  const font = fonts?.forStack(stack);

  if (!fonts || editStack)
    return (
      <Input
        {...control}
        value={stack ?? ''}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => {
          const next = event.target.value;
          onChange(path, next === '' && optional ? null : next);
        }}
      />
    );

  return (
    <Combobox
      {...control}
      options={options}
      emptyMessage="No Fontsource font matches"
      // A stack that starts with a system font (Georgia, say) keeps it until a font is picked.
      placeholder={
        font || !stack ? 'Pick a font' : `${firstFamily(stack)} (system font, not on Fontsource)`
      }
      value={font?.id ?? ''}
      renderOption={(option) => {
        const match = fonts.byId(option.value);
        return match ? <FontSample font={match} /> : option.label;
      }}
      onValueChange={(id) => {
        const picked = fonts.byId(id);
        if (picked) onChange(path, fontStack(picked, path));
      }}
    />
  );
}
