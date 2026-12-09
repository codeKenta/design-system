import type { ComponentType } from 'react';
import * as ds from '../index';
import type { ManifestName } from '../manifest/composition';

/** Props as the renderer builds them: validated against the schema, so loosely typed here. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each component checks its own props
type AnyComponent = ComponentType<any>;

/**
 * The React component for every name a tree may use. Toast is left out: it cannot be placed in a
 * tree (`inTree: false`) and is shown with `useToast()`.
 */
export const COMPONENTS: Record<Exclude<ManifestName, 'Toast'>, AnyComponent> = {
  Box: ds.Box,
  Stack: ds.Stack,
  Inline: ds.Inline,
  Grid: ds.Grid,
  Container: ds.Container,
  ThemeRoot: ds.ThemeRoot,
  VisuallyHidden: ds.VisuallyHidden,
  Text: ds.Text,
  Heading: ds.Heading,
  Link: ds.Link,
  Icon: ds.Icon,
  Button: ds.Button,
  IconButton: ds.IconButton,
  Label: ds.Label,
  Input: ds.Input,
  Textarea: ds.Textarea,
  Checkbox: ds.Checkbox,
  Radio: ds.Radio,
  Switch: ds.Switch,
  Badge: ds.Badge,
  Avatar: ds.Avatar,
  Spinner: ds.Spinner,
  Separator: ds.Separator,
  FormField: ds.FormField,
  Select: ds.Select,
  Combobox: ds.Combobox,
  ColorField: ds.ColorField,
  Slider: ds.Slider,
  RadioGroup: ds.RadioGroup,
  Card: ds.Card,
  Alert: ds.Alert,
  Tooltip: ds.Tooltip,
  Tabs: ds.Tabs,
  Breadcrumb: ds.Breadcrumb,
  Dialog: ds.Dialog,
  DropdownMenu: ds.DropdownMenu,
  Accordion: ds.Accordion,
  Table: ds.Table,
  Header: ds.Header,
  TabList: ds.TabList,
  Tab: ds.Tab,
  TabPanel: ds.TabPanel,
  AccordionItem: ds.AccordionItem,
  DialogClose: ds.DialogClose,
};
