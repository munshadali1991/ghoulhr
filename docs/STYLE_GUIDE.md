# Style Guide

Verified design tokens, theming, and shared UI components in `ghoulhr`.

## 1. Styling & Theme Architecture

- **Framework**: MUI v7 (`@mui/material`) + Emotion `sx` props + [src/index.css](../src/index.css) base reset.
- **Theme Builder**: [src/shared/theme/createAppTheme.js](../src/shared/theme/createAppTheme.js) configures `createTheme` with CSS variables (`colorSchemeSelector: 'data'`, `defaultColorScheme: 'light'`), `shape.borderRadius: 8`, and `fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'`.
- **Color Schemes**: Light and dark token sets are defined in [src/shared/theme/tokens.js](../src/shared/theme/tokens.js) (`light` is active by default; no dark-mode toggle UI is currently wired).

## 2. Design Tokens (`src/shared/theme/tokens.js` & `surfaces.js`)

### Core Palette

| Token | Light | Dark |
| --- | --- | --- |
| `palette.primary` | `#0F172A` (`light: #1E293B`, `dark: #020617`) | `#F8FAFC` (`light: #FFFFFF`, `dark: #E2E8F0`) |
| `palette.secondary.main` | `#3B82F6` | `#60A5FA` |
| `palette.success.main` | `#10B981` | `#34D399` |
| `palette.warning` | `#F59E0B` (`light: #FCD34D`, `dark: #D97706`) | `#FBBF24` |
| `palette.error.main` | `#EF4444` | `#F87171` |
| `palette.background` | `default: #F8FAFC`, `paper: #FFFFFF` | `default: #0F172A`, `paper: #1E293B` |
| `palette.text` | `primary: #0F172A`, `secondary: #64748B` | `primary: #F8FAFC`, `secondary: #94A3B8` |
| `palette.divider` | `#E2E8F0` | `#334155` |

### Custom Theme Tokens (`theme.palette.custom.*`)

- `brand`: `gradientPrimary` (`135deg, #667eea → #764ba2` light), `gradientLogin`, `gradientLoginButton`, `gradientOnboarding` (`135deg, #2563eb → #1e3a5f` light), `onBrand` (`#FFFFFF`).
- `surfaces`: `subtle` (`#F9FAFB` light / `#1E293B` dark), `muted`, `inset`, `progressTrack`, `wash`, `draftBarShadow`. Also exposed as `surface.*` `sx` callbacks in [src/shared/theme/surfaces.js](../src/shared/theme/surfaces.js), alongside `shiftBarGradient` and `sectionPanelGradient`.
- `card`: `border` (`#E2E8F0` / `#334155`), `shadow`. `MuiCard` applies these via `styleOverrides.root`.
- `crud`: `create` (`#10B981`), `view` (`#3B82F6`), `update` (`#F59E0B`), `delete` (`#EF4444`).
- `accent`, `chart`, `attendance`, `metrics`, `login`: feature-specific color tokens.

### Typography Scale (`typographyScale`)

Desktop `sm` sizes activate at `@media (min-width:600px)`:

- Standard variants: `h4` (`1.375rem` / `1.625rem`, 600), `h5` (`1.125rem` / `1.375rem`, 600), `h6` (`1.125rem` / `1.25rem`, 600), `subtitle1` (`1rem`, 500), `subtitle2` (`0.875rem` / `0.9375rem`, 600), `body1` (`0.875rem`), `body2` (`0.8125rem` / `0.875rem`), `caption` (`0.75rem`), `overline` (`0.6875rem` / `0.75rem`, uppercase).
- Custom variants: `metric` (`1.25rem` / `1.5rem`, bold `tabular-nums`, `<p>`), `metricLarge` (`1.5rem` / `1.75rem`, bold `tabular-nums`, `<p>`), `micro` (`0.625rem` / `0.6875rem`, `<span>`).

### Buttons & Layout Dimensions

- `MuiButton` defaults: `size="medium"`, `textTransform: 'none'`, `fontWeight: 500`.
- `buttonSizes`: `small` (`height: 32`, `px: 12`), `medium` (`height: 40`, `px: 16`), `large` (`height: 48`, `px: 24`).
- `MuiIconButton` defaults to `size="small"`.
- Sidebar drawer widths ([src/shared/components/layout/sidebarLayout.js](../src/shared/components/layout/sidebarLayout.js)): `DRAWER_WIDTH = 280`, `DRAWER_WIDTH_COLLAPSED = 72`.
- Settings container widths ([src/shared/components/settings/settingsLayout.js](../src/shared/components/settings/settingsLayout.js)): `SETTINGS_PAGE_MAX_WIDTH = 1200`, `SETTINGS_PAGE_WIDE_MAX_WIDTH = 1320`.

## 3. Shared Component Primitives (`src/shared/components/`)

| Category | Component | Purpose & Key Behavior |
| --- | --- | --- |
| `ui` | `PageHeader` | Standard page `<h1>` (`h4`), optional `subtitle`, `primaryAction`, `secondaryActions`. |
| `ui` | `PageCard` | Bordered `Card` (`elevation={0}`, `1px solid divider`). |
| `ui` | `CrudButton` | Semantic CRUD CTA (`create`/`save` → contained `success`, `view` → outlined `secondary`, `edit` → contained `warning`, `delete` → contained `error`). |
| `ui` | `BrandedButton` | Gradient CTA for auth/onboarding surfaces only (`brandVariant`: `'brand' \| 'login' \| 'onboarding'`). |
| `ui` | `HeroBanner` | Gradient banner card (`custom.brand.gradientPrimary`). |
| `ui` | `DashboardWidgetCard` | Full-height `PageCard` shell with optional `title`, `icon`, `action`. |
| `ui` | `StickySaveBar` | Sticky footer card with status text, `Discard` outlined button, and `CrudButton intent="save"`. |
| `data` | `ResponsiveDataTable` | Switches between MUI `<Table size="small">` on desktop and `MobileDataCard` stack below mobile breakpoint (`useIsMobileLayout`). |
| `data` | `MobileDataCard` | Key/value stacked card for mobile lists. |
| `data` | `TableRowActions` | Icon-only View (`secondary`), Edit (`warning`), Delete (`error`) buttons with tooltips and `readOnly` mode. |
| `data` | `ActiveSwitchCell` | Small `Switch` with Active/Inactive tooltip and `stopPropagation`. |
| `layout` | `SidebarContent` | Collapsible desktop/mobile nav drawer with brand header, submenu collapse, and collapsed hover flyout. |
| `layout` | `PageToolbar` / `ToolbarButtonGroup` | Responsive action bar above tables/calendars. |
| `layout` | `SettingsPageToolbar` | Settings header toolbar (`h4`, subtitle, action slots). |
| `settings` | `SettingsSection` / `SettingsField` | Settings card wrapper with icon header + divider; labeled field wrapper with required asterisk & error caption. |
| `forms` | `RhfDesktopTimePicker` | MUI X `DesktopTimePicker` wired to `react-hook-form` storing `"HH:mm"` strings (`12` or `24` hour). |
| `feedback` | `AppSnackbar` / `FormStatusAlerts` | Page-local toast (`useAppSnackbar`) and inline load/form/success/warning `<Alert>` stack. |
