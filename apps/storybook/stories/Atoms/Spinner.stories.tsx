import { Spinner, type SpinnerProps } from '@ds/react';
import { spinnerSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { spinnerMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(spinnerSchema);

const meta = {
  title: 'Components/Atoms/Spinner',
  component: Spinner,
  parameters: { docs: { description: { component: spinnerSchema.description ?? '' } } },
  args: { ...args, label: spinnerMock.label, size: 'lg' } as Partial<SpinnerProps>,
  argTypes,
  render: (props: SpinnerProps) => <Spinner {...props} />,
} satisfies Meta<typeof Spinner>;

export default meta;

/** Public story: announced as a status with its label. */
export const Default: StoryObj<typeof meta> = {};
