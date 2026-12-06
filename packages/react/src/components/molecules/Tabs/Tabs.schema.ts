import { z } from 'zod';
import { TABS_ACTIVATION, TABS_ORIENTATIONS, tabsDefaults } from './Tabs.props';

export const tabsSchema = z
  .object({
    defaultValue: z
      .string()
      .optional()
      .describe(
        'Value of the tab shown first (uncontrolled). Use `value` + `onValueChange` to control it.',
      ),
    value: z.string().optional().describe('Value of the shown tab (controlled).'),
    orientation: z
      .enum(TABS_ORIENTATIONS)
      .default(tabsDefaults.orientation)
      .describe('Tabs in a row (Left/Right arrows) or a column beside the panel (Up/Down arrows).'),
    activationMode: z
      .enum(TABS_ACTIVATION)
      .default(tabsDefaults.activationMode)
      .describe(
        '`automatic`: arrow keys show the tab they move to. `manual`: arrow keys only move focus, Enter or Space shows the tab (use when panels are slow to render).',
      ),
  })
  .describe(
    'Panels of related content, one shown at a time. Compose with TabList (named by `label`), Tab and TabPanel. Tab moves into the list and then to the panel; arrow keys, Home and End move between tabs.',
  );

export const tabListSchema = z
  .object({
    label: z
      .string()
      .describe('Accessible name of the tab list, e.g. "Account settings". Required.'),
  })
  .describe('The row (or column) of tabs inside Tabs. Holds the Tab elements.');

export const tabSchema = z
  .object({
    value: z.string().describe('Links the tab to the TabPanel with the same value.'),
    disabled: z.boolean().default(false).describe('The tab cannot be chosen.'),
  })
  .describe('One tab in a TabList. Its text is the visible label.');

export const tabPanelSchema = z
  .object({
    value: z.string().describe('Value of the Tab that shows this panel.'),
  })
  .describe('Content shown when the Tab with the same value is selected. One per Tab.');

export type TabsOwnProps = z.input<typeof tabsSchema>;
export type TabListOwnProps = z.input<typeof tabListSchema>;
export type TabOwnProps = z.input<typeof tabSchema>;
export type TabPanelOwnProps = z.input<typeof tabPanelSchema>;
