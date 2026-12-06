import { Tab, TabList, TabPanel, Tabs, Text, type TabsProps } from '@ds/react';
import { tabsSchema } from '@ds/react/schemas';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { controlsFromSchema } from '../../.storybook/schema-controls';
import { tabListMock, tabMock, tabPanelMock } from '@ds/react/mocks';

const { args, argTypes } = controlsFromSchema(tabsSchema);

const meta = {
  title: 'Components/Molecules/Tabs',
  component: Tabs,
  subcomponents: { TabList, Tab, TabPanel },
  parameters: { docs: { description: { component: tabsSchema.description ?? '' } } },
  args: { ...args, defaultValue: 'profile', onValueChange: fn() } as Partial<TabsProps>,
  argTypes: {
    ...argTypes,
    onValueChange: {
      description: 'Called with the value of the newly shown tab.',
      table: { type: { summary: '(value: string) => void' } },
    },
    children: {
      control: false,
      description: 'A TabList followed by one TabPanel per Tab.',
      table: { type: { summary: 'ReactNode' } },
    },
  },
  render: (props: TabsProps) => (
    <Tabs {...props}>
      <TabList label={tabListMock.label}>
        <Tab value="profile">{tabMock.children}</Tab>
        <Tab value="billing" disabled>
          Billing
        </Tab>
        <Tab value="security">Security</Tab>
        <Tab value="notifications">Notifications</Tab>
      </TabList>
      <TabPanel value="profile">
        <Text>{tabPanelMock.children}</Text>
      </TabPanel>
      <TabPanel value="billing">
        <Text>Plan, invoices and payment method.</Text>
      </TabPanel>
      <TabPanel value="security">
        <Text>Password, two-step verification and active sessions.</Text>
      </TabPanel>
      <TabPanel value="notifications">
        <Text>Which emails and alerts you get.</Text>
      </TabPanel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Public story, with a disabled tab. Keyboard: Tab focuses the selected tab, arrows move (skipping
 * the disabled one) and show the tab, Tab again moves into the panel.
 */
export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('tab', { name: 'Profile' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Security' })).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('security');
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel', { name: 'Security' })).toHaveFocus();
  },
};

/** Vertical: the list beside the panel, with the indicator on the inline end. */
export const Vertical: Story = { args: { orientation: 'vertical' } };
