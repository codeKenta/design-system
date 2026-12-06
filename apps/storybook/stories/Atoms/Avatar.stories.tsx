import { Avatar, type AvatarProps } from '@ds/react';
import { avatarSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { samplePortrait } from '../../foundations/sampleImage';
import { avatarMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(avatarSchema);

const meta = {
  title: 'Components/Atoms/Avatar',
  component: Avatar,
  parameters: { docs: { description: { component: avatarSchema.description ?? '' } } },
  args: {
    ...args,
    src: samplePortrait,
    alt: avatarMock.alt,
    fallback: avatarMock.fallback,
    size: 'lg',
  } as Partial<AvatarProps>,
  argTypes,
  render: (props: AvatarProps) => <Avatar {...props} />,
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Public story: an avatar image, named by `alt`. */
export const Default: Story = {};

/** Fallback: no image, so initials show on the neutral tint (its own token pair). */
export const Fallback: Story = {
  args: { src: undefined },
};
