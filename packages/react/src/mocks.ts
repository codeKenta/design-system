import { textMock } from './components/atoms/Text/Text.mock';
import { headingMock } from './components/atoms/Heading/Heading.mock';
import { linkMock } from './components/atoms/Link/Link.mock';
import { iconMock } from './components/atoms/Icon/Icon.mock';
import { buttonMock } from './components/atoms/Button/Button.mock';
import { iconButtonMock } from './components/atoms/IconButton/IconButton.mock';
import { labelMock } from './components/atoms/Label/Label.mock';
import { inputMock } from './components/atoms/Input/Input.mock';
import { textareaMock } from './components/atoms/Textarea/Textarea.mock';
import { checkboxMock } from './components/atoms/Checkbox/Checkbox.mock';
import { radioMock } from './components/atoms/Radio/Radio.mock';
import { switchMock } from './components/atoms/Switch/Switch.mock';
import { badgeMock } from './components/atoms/Badge/Badge.mock';
import { avatarMock } from './components/atoms/Avatar/Avatar.mock';
import { spinnerMock } from './components/atoms/Spinner/Spinner.mock';
import { visuallyHiddenMock } from './components/primitives/VisuallyHidden/VisuallyHidden.mock';
import { formFieldMock } from './components/molecules/FormField/FormField.mock';
import { selectMock } from './components/molecules/Select/Select.mock';
import { sliderMock } from './components/atoms/Slider/Slider.mock';
import { colorFieldMock } from './components/molecules/ColorField/ColorField.mock';
import { comboboxMock } from './components/molecules/Combobox/Combobox.mock';
import { radioGroupMock } from './components/molecules/RadioGroup/RadioGroup.mock';
import { cardMock } from './components/molecules/Card/Card.mock';
import { alertMock } from './components/molecules/Alert/Alert.mock';
import { tooltipMock } from './components/molecules/Tooltip/Tooltip.mock';
import { breadcrumbMock } from './components/molecules/Breadcrumb/Breadcrumb.mock';
import { tabListMock, tabMock, tabPanelMock } from './components/molecules/Tabs/Tabs.mock';
import { dialogMock } from './components/organisms/Dialog/Dialog.mock';
import { dropdownMenuMock } from './components/organisms/DropdownMenu/DropdownMenu.mock';
import { toastMock } from './components/organisms/Toast/Toast.mock';
import { accordionItemMock } from './components/organisms/Accordion/Accordion.mock';
import { tableMock } from './components/organisms/Table/Table.mock';
import { headerMock } from './components/organisms/Header/Header.mock';
import type { ManifestName } from './manifest/composition';

export {
  accordionItemMock,
  alertMock,
  avatarMock,
  badgeMock,
  breadcrumbMock,
  buttonMock,
  cardMock,
  checkboxMock,
  dialogMock,
  dropdownMenuMock,
  formFieldMock,
  headerMock,
  headingMock,
  iconButtonMock,
  iconMock,
  inputMock,
  labelMock,
  linkMock,
  radioGroupMock,
  radioMock,
  selectMock,
  sliderMock,
  colorFieldMock,
  comboboxMock,
  spinnerMock,
  switchMock,
  tabListMock,
  tabMock,
  tabPanelMock,
  tableMock,
  textMock,
  textareaMock,
  toastMock,
  tooltipMock,
  visuallyHiddenMock,
};

/**
 * Placeholder copy for every component with text props, by manifest name. The single source for
 * stories and for previewing a generated layout before it has copy: fill a node's missing text
 * props from its entry. Values are plain JSON.
 */
export const componentMocks = {
  Text: textMock,
  Heading: headingMock,
  Link: linkMock,
  Icon: iconMock,
  Button: buttonMock,
  IconButton: iconButtonMock,
  Label: labelMock,
  Input: inputMock,
  Textarea: textareaMock,
  Checkbox: checkboxMock,
  Radio: radioMock,
  Switch: switchMock,
  Badge: badgeMock,
  Avatar: avatarMock,
  Spinner: spinnerMock,
  VisuallyHidden: visuallyHiddenMock,
  FormField: formFieldMock,
  Select: selectMock,
  Combobox: comboboxMock,
  ColorField: colorFieldMock,
  Slider: sliderMock,
  RadioGroup: radioGroupMock,
  Card: cardMock,
  Alert: alertMock,
  Tooltip: tooltipMock,
  Breadcrumb: breadcrumbMock,
  TabList: tabListMock,
  Tab: tabMock,
  TabPanel: tabPanelMock,
  Dialog: dialogMock,
  DropdownMenu: dropdownMenuMock,
  Toast: toastMock,
  AccordionItem: accordionItemMock,
  Table: tableMock,
  Header: headerMock,
} satisfies Partial<Record<ManifestName, Readonly<Record<string, unknown>>>>;

/** Names of the components that have a mock. */
export type MockedComponent = keyof typeof componentMocks;
