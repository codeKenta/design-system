---
'@ds/react': minor
---

Overlay organisms: Dialog (with DialogClose), DropdownMenu and Toast (ToastProvider, `useToast`).
All three use Radix, render into the nearest ThemeRoot's portal container and take every
accessible name as a prop. Alert and Toast share one icon per status tone.
