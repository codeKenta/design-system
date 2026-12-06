import { Stack, Switch, type SwitchProps } from '@ds/react';
import { switchSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { switchMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(switchSchema);

const meta = {
  title: 'Components/Atoms/Switch',
  component: Switch,
  parameters: { docs: { description: { component: switchSchema.description ?? '' } } },
  args: { ...args, label: switchMock.label, onChange: fn() } as Partial<SwitchProps>,
  argTypes: {
    ...argTypes,
    onChange: {
      description: 'Called when the switch is turned on or off.',
      table: { type: { summary: '(event) => void' } },
    },
  },
  render: (props: SwitchProps) => <Switch {...props} />,
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story. Keyboard: Tab focuses the switch; Space toggles it. */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const toggle = within(canvasElement).getByRole('switch', { name: 'Dark mode' });
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(toggle).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledOnce();
  },
};

/** On (fill + light thumb) and disabled: each its own colours. */
export const States: Story = {
  render: (props: SwitchProps) => (
    <Stack gap="xs">
      <Switch {...props} label="On" defaultChecked />
      <Switch {...props} label="Disabled" disabled />
      <Switch {...props} label="Disabled and on" disabled defaultChecked />
    </Stack>
  ),
};
