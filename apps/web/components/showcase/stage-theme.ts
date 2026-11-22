// Settings for the showcase stage. The stage narrows the site theme in CSS (flavor,
// radius, forced scheme: see ../scheme-scope.ts); `stageCode` shows the equivalent
// theme a visitor would write with the published Sorbet themes.
import { colorPalette } from '@sorbet-ui/tokens';
import type { Color } from '@/lib/site';

export type StageMode = 'light' | 'dark';
export type Density = 'compact' | 'comfortable';
export type StageSettings = { flavor: Color; radius: number; density: Density; mode: StageMode };

/** Accent choices: the six scoops plus neutral, by their shop names. */
export const FLAVORS: { id: Color; name: string }[] = [
  { id: 'danger', name: 'Raspberry' },
  { id: 'warning', name: 'Mango' },
  { id: 'success', name: 'Mint' },
  { id: 'primary', name: 'Sky' },
  { id: 'secondary', name: 'Violet' },
  { id: 'info', name: 'Cyan' },
  { id: 'neutral', name: 'Slate' },
];

export const DEFAULT_SETTINGS: Omit<StageSettings, 'mode'> = { flavor: 'danger', radius: 12, density: 'comfortable' };

/** The source for the current settings: what a visitor would write to get this look. */
export function stageCode({ flavor, radius, density, mode }: StageSettings) {
  const base = mode === 'dark' ? 'darkTheme' : 'lightTheme';
  const scale = mode === 'dark' ? `darkModeColorPalette.${flavor}` : `colorPalette.${flavor}`;
  const size = density === 'compact' ? 'sm' : 'md';
  return [
    `const theme = createTheme(${base}, {`,
    `  palette: { primary: ${scale} },`,
    `  shape: { borderRadius: ${radius} },`,
    `});`,
    ``,
    `// Sorbet components take the same choices as props:`,
    `<Chip color="${flavor}" size="${size}" />`,
  ].join('\n');
}

/** Swatch fill for a flavor (decorative; the radio carries the name). */
export const swatch = (c: Color) => colorPalette[c][500];
