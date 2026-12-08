import { describe, expect, it } from 'vitest';
import { mergeColorValue, mergeSchemes, schemeColor, schemeStyles, schemeSx } from './scheme';
import { createSorbetTheme, darkTheme, lightTheme, sorbetTheme } from './theme';

const DARK = '*:where(.dark) &';

describe('mergeColorValue', () => {
  it('wraps differing colors in light-dark()', () => {
    expect(mergeColorValue('#0369a1', '#38bdf8')).toBe('light-dark(#0369a1, #38bdf8)');
  });
  it('keeps the rest of a compound value and only wraps the colors that differ', () => {
    expect(mergeColorValue('1px solid #e5e7eb', '1px solid #374151')).toBe(
      '1px solid light-dark(#e5e7eb, #374151)'
    );
    expect(
      mergeColorValue(
        '0 0 0 3px rgba(14, 165, 233, 0.4), 0 1px #fff',
        '0 0 0 3px rgba(56, 189, 248, 0.4), 0 1px #fff'
      )
    ).toBe('0 0 0 3px light-dark(rgba(14, 165, 233, 0.4), rgba(56, 189, 248, 0.4)), 0 1px #fff');
  });
  it('refuses values whose non-color parts differ', () => {
    expect(mergeColorValue('1px solid #000', '2px solid #fff')).toBeNull();
    expect(mergeColorValue('none', '0 1px #000')).toBeNull();
    expect(mergeColorValue('0.6', '0.4')).toBeNull();
  });
});

describe('mergeSchemes', () => {
  it('keeps equal values, merges colors, and recurses into selectors', () => {
    const out = mergeSchemes(
      { display: 'flex', color: '#111', '&:hover': { backgroundColor: '#eee', opacity: 1 } },
      { display: 'flex', color: '#fff', '&:hover': { backgroundColor: '#333', opacity: 1 } },
      DARK
    );
    expect(out).toEqual({
      display: 'flex',
      color: 'light-dark(#111, #fff)',
      '&:hover': { backgroundColor: 'light-dark(#eee, #333)', opacity: 1 },
    });
  });
  it('puts values light-dark() cannot express under the dark selector, at the same level', () => {
    const out = mergeSchemes(
      { opacity: 0.6, '&:hover': { boxShadow: 'none' } },
      { opacity: 0.4, '&:hover': { boxShadow: '0 0 0 1px #fff' } },
      DARK
    );
    expect(out).toEqual({
      opacity: 0.6,
      '&:hover': { boxShadow: 'none', [DARK]: { boxShadow: '0 0 0 1px #fff' } },
      [DARK]: { opacity: 0.4 },
    });
  });
  it('unsets in dark a value only light sets, and adds a value only dark sets', () => {
    expect(mergeSchemes({ boxShadow: '0 1px #000' }, {}, DARK)).toEqual({
      boxShadow: '0 1px #000',
      [DARK]: { boxShadow: 'unset' },
    });
    expect(mergeSchemes({}, { outline: '1px solid #fff' }, DARK)).toEqual({
      [DARK]: { outline: '1px solid #fff' },
    });
  });
});

describe('schemeStyles', () => {
  const callback = schemeStyles(({ theme }: { theme: typeof lightTheme }) => ({
    color: theme.palette.primary.main,
    padding: 8,
  }));

  it('is a pass-through with classic themes', () => {
    expect(callback({ theme: lightTheme })).toEqual({
      color: lightTheme.palette.primary.main,
      padding: 8,
    });
    expect(callback({ theme: darkTheme })).toEqual({
      color: darkTheme.palette.primary.main,
      padding: 8,
    });
  });

  it('resolves both schemes with a CSS-variables theme, from the raw palettes', () => {
    expect(callback({ theme: sorbetTheme })).toEqual({
      color: `light-dark(${lightTheme.palette.primary.main}, ${darkTheme.palette.primary.main})`,
      padding: 8,
    });
  });

  it('sees palette.mode per scheme, so isDark branches work unchanged', () => {
    const cb = schemeStyles(({ theme }: { theme: typeof lightTheme }) => ({
      opacity: theme.palette.mode === 'dark' ? 0.4 : 0.6,
    }));
    expect(cb({ theme: sorbetTheme })).toEqual({ opacity: 0.6, [DARK]: { opacity: 0.4 } });
  });

  it('uses the configured scheme selector', () => {
    const theme = createSorbetTheme({ colorSchemeSelector: 'data-mode' });
    const cb = schemeStyles(({ theme: t }: { theme: typeof lightTheme }) => ({
      opacity: t.palette.mode === 'dark' ? 0.4 : 0.6,
    }));
    expect(Object.keys(cb({ theme }))).toContain('*:where([data-mode="dark"]) &');
  });
});

describe('schemeSx and schemeColor', () => {
  it('schemeSx works as an sx callback', () => {
    const sx = schemeSx((t) => ({ borderColor: t.palette.divider }));
    expect(sx(lightTheme)).toEqual({ borderColor: lightTheme.palette.divider });
    expect(String((sx(sorbetTheme) as { borderColor?: unknown }).borderColor)).toMatch(/^light-dark\(/);
  });
  it('schemeSx resolves theme functions on single properties, per scheme', () => {
    const subtle = (t: typeof lightTheme) => (t.palette.mode === 'dark' ? '#1e293b' : '#f8fafc');
    const sx = schemeSx({ bgcolor: subtle, '&:hover': { borderColor: subtle } });
    expect(sx(lightTheme)).toEqual({ bgcolor: '#f8fafc', '&:hover': { borderColor: '#f8fafc' } });
    expect(sx(darkTheme)).toEqual({ bgcolor: '#1e293b', '&:hover': { borderColor: '#1e293b' } });
    expect(sx(sorbetTheme)).toEqual({
      bgcolor: 'light-dark(#f8fafc, #1e293b)',
      '&:hover': { borderColor: 'light-dark(#f8fafc, #1e293b)' },
    });
  });
  it('schemeColor picks by mode, or light-dark() with CSS variables', () => {
    expect(schemeColor(lightTheme, '#000', '#fff')).toBe('#000');
    expect(schemeColor(darkTheme, '#000', '#fff')).toBe('#fff');
    expect(schemeColor(sorbetTheme, '#000', '#fff')).toBe('light-dark(#000, #fff)');
  });
});

describe('createSorbetTheme', () => {
  it('applies scheme overrides before creation, so CSS variables and channels follow them', () => {
    const t = createSorbetTheme({
      colorSchemeSelector: 'data-mode',
      overrides: {
        colorSchemes: {
          light: { palette: { primary: { main: '#7c3aed' } } },
          dark: { palette: { primary: { main: '#a78bfa' } } },
        },
      },
    }) as typeof sorbetTheme & {
      colorSchemes: Record<
        'light' | 'dark',
        { palette: { primary: { main: string; mainChannel: string } } }
      >;
      generateStyleSheets: () => Record<string, Record<string, string>>[];
    };
    expect(t.colorSchemes.light.palette.primary.mainChannel).toBe('124 58 237');
    expect(t.colorSchemes.dark.palette.primary.mainChannel).toBe('167 139 250');
    const sheets = Object.assign({}, ...t.generateStyleSheets());
    expect(sheets['[data-mode="dark"]']['--mui-palette-primary-main']).toBe('#a78bfa');
    expect(sheets['[data-mode="dark"]']['--mui-palette-primary-mainChannel']).toBe('167 139 250');
  });

  it('has both schemes as CSS variables, with the classic palettes', () => {
    const t = sorbetTheme as typeof sorbetTheme & {
      colorSchemes: Record<'light' | 'dark', { palette: typeof lightTheme.palette } | undefined>;
    };
    expect(t.vars).toBeDefined();
    expect(t.colorSchemes.light?.palette.primary.main).toBe(lightTheme.palette.primary.main);
    expect(t.colorSchemes.dark?.palette.primary.main).toBe(darkTheme.palette.primary.main);
    expect(t.colorSchemes.dark?.palette.background.default).toBe(
      darkTheme.palette.background.default
    );
  });
});
