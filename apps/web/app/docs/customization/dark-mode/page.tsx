import type { Metadata } from 'next';
import { pageMeta } from '@/lib/seo';
import CodeBlock from '@/components/CodeBlock';
import ExampleViewer from '@/components/docs/ExampleViewer';
import GuidePage, { H3, Section, type TocItem } from '@/components/docs/GuidePage';
import { Callout, NextLinks } from '../../_shared/parts';
import A from '../../_shared/A';
import { DarkModePreview } from '../demos';
import { COLOR_MODE_KEY } from '@/lib/site';

export const metadata: Metadata = pageMeta({
  title: 'Dark mode',
  description: 'One theme with both schemes as CSS variables: right from the first paint, a toggle that remembers, and no flash of the wrong theme.',
  path: '/docs/customization/dark-mode',
});

const toc: TocItem[] = [
  { id: 'css-variables', label: 'One theme for both schemes', depth: 2 },
  { id: 'toggle', label: 'A toggle that remembers', depth: 3 },
  { id: 'force-a-scheme', label: 'Force a scheme on part of a page', depth: 3 },
  { id: 'own-styles', label: 'Your own styles in both schemes', depth: 2 },
  { id: 'switch-in-one-step', label: 'Switch in one step', depth: 2 },
  { id: 'classic', label: 'Classic themes', depth: 2 },
  { id: 'try-it', label: 'Try it', depth: 3 },
  { id: 'follow-system', label: 'Follow the system setting', depth: 3 },
  { id: 'how-this-site-does-it', label: 'How this site does it', depth: 2 },
  { id: 'check-components', label: 'Check each component in dark mode', depth: 2 },
  { id: 'next', label: 'Where to go next', depth: 2 },
];

const SETUP = `// app/layout.tsx (Next.js App Router; the same two pieces work in any React app)
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import Providers from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* Before first paint: <html class="dark"> from the saved choice or the OS. */}
        <InitColorSchemeScript attribute="class" />
        <AppRouterCacheProvider>
          <Providers>{children}</Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}

// app/providers.tsx
'use client';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { sorbetTheme } from '@sorbet-ui/theme';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={sorbetTheme} defaultMode="system" disableTransitionOnChange>
      <CssBaseline enableColorScheme />
      {children}
    </ThemeProvider>
  );
}`;

const VARS_TOGGLE = `'use client';
import { useColorScheme } from '@mui/material';
import { Button } from '@sorbet-ui/react';

export function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  const current = mode === 'system' ? systemMode : mode;
  if (!current) return null; // not known until hydration
  const next = current === 'dark' ? 'light' : 'dark';
  return (
    <Button variant="ghost" color="neutral" size="sm" onClick={() => setMode(next)} aria-label={\`Switch to \${next} theme\`}>
      {next === 'dark' ? 'Dark' : 'Light'}
    </Button>
  );
}`;

const FORCE = `// sorbetTheme selects the dark scheme with the .dark class, on any element:
<Box className="dark" sx={{ bgcolor: 'background.default', color: 'text.primary', p: 3 }}>
  <Card>Always dark, whatever the page uses.</Card>
</Box>

// With createSorbetTheme({ colorSchemeSelector: 'data-mode' }) it is an attribute:
<Box data-mode="light">...</Box>`;

const PICK = `import { ThemeProvider } from '@mui/material';
import { darkTheme, lightTheme } from '@sorbet-ui/theme';

<ThemeProvider theme={mode === 'dark' ? darkTheme : lightTheme}>{children}</ThemeProvider>`;

const PREVIEW_SOURCE = `'use client';
import * as React from 'react';
import { Box, ThemeProvider } from '@mui/material';
import { darkTheme, lightTheme } from '@sorbet-ui/theme';
import { Alert, Button, Switch, TextField } from '@sorbet-ui/react';

export default function DarkModePreview() {
  const [dark, setDark] = React.useState(false);
  return (
    <>
      <Switch label="Dark preview" checked={dark} onChange={(_e, v) => setDark(v)} />
      {/* A nested ThemeProvider themes only what is inside it. */}
      <ThemeProvider theme={dark ? darkTheme : lightTheme}>
        <Box sx={{ p: 3, bgcolor: 'background.default', color: 'text.primary' }}>
          <TextField label="Email" type="email" size="sm" fullWidth />
          <Alert color="info" size="sm">Invites expire after 7 days.</Alert>
          <Button size="sm">Send invite</Button>
        </Box>
      </ThemeProvider>
    </>
  );
}`;

const SYSTEM = `'use client';
import { CssBaseline, ThemeProvider, useMediaQuery } from '@mui/material';
import { darkTheme, lightTheme } from '@sorbet-ui/theme';

export default function Providers({ children }: { children: React.ReactNode }) {
  // noSsr reads the media query on the first client render instead of after it.
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  return (
    <ThemeProvider theme={prefersDark ? darkTheme : lightTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}`;

const TOGGLE = `'use client';
import * as React from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { darkTheme, lightTheme } from '@sorbet-ui/theme';
import { switchTheme } from './theme-switch';

type Mode = 'light' | 'dark';
const KEY = 'color-mode';
const ColorMode = React.createContext({ mode: 'light' as Mode, toggle: () => {} });
export const useColorMode = () => React.useContext(ColorMode);

// localStorage throws in some private windows and when site data is blocked.
function readStored(): Mode | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

export default function Providers({ children }: { children: React.ReactNode }) {
  // Start light so the server render and the first client render match.
  const [mode, setMode] = React.useState<Mode>('light');

  React.useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    setMode(readStored() ?? (mq.matches ? 'dark' : 'light'));
    // Follow OS changes until the visitor picks a mode.
    const onChange = (e: MediaQueryListEvent) => {
      if (!readStored()) setMode(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = React.useCallback(() => {
    setMode((m) => {
      const next = m === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(KEY, next);
      } catch {
        /* the choice just won't persist */
      }
      return next;
    });
  }, []);
  // Wrap the toggle so the whole page changes in one frame (see "Switch in one step").
  const toggleCleanly = React.useCallback(() => switchTheme(toggle), [toggle]);

  return (
    <ColorMode.Provider value={{ mode, toggle: toggleCleanly }}>
      <ThemeProvider theme={mode === 'dark' ? darkTheme : lightTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ColorMode.Provider>
  );
}`;

const SWITCH = `// theme-switch.ts
import { flushSync } from 'react-dom';

const NO_TRANSITIONS = '*,*::before,*::after{transition:none!important}';

// Turn transitions off until the next paint (used when adopting the mode on load).
export function suppressTransitions() {
  const style = document.createElement('style');
  style.textContent = NO_TRANSITIONS;
  document.head.appendChild(style);
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}

export function switchTheme(update: () => void) {
  const style = document.createElement('style');
  style.textContent = NO_TRANSITIONS;
  const apply = () => {
    document.head.appendChild(style);
    flushSync(update); // the new theme lands in a single render
    void getComputedStyle(document.body).backgroundColor; // recalc with transitions off
  };
  // Turn transitions back on after the new theme has painted.
  const restore = () => requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && document.startViewTransition) {
    document.startViewTransition(apply).finished.finally(restore); // short crossfade
  } else {
    apply();
    restore();
  }
}`;

const SCHEME_COLOR = `import { useTheme } from '@mui/material/styles';
import { schemeColor } from '@sorbet-ui/theme';

// Outside sx (an SVG fill, a color passed as a prop): one CSS color for both schemes.
const theme = useTheme();
const line = schemeColor(theme, '#0284c7', '#38bdf8'); // light-dark(#0284c7, #38bdf8)
<path d={d} fill="none" style={{ stroke: line }} />`;

const OWN = `'use client';
import { Box } from '@mui/material';
import { schemeSx } from '@sorbet-ui/theme';
import { colorScaleForMode, textColorsForMode } from '@sorbet-ui/tokens';

// schemeSx runs the callback for each color scheme, so this is right with
// lightTheme / darkTheme and with the CSS-variables theme.
export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={schemeSx((theme) => {
        const isDark = theme.palette.mode === 'dark';
        const scale = colorScaleForMode('info', isDark);
        return { bgcolor: isDark ? scale.alpha20 : scale.alpha12, color: textColorsForMode(isDark).primary };
      })}
    >
      {children}
    </Box>
  );
}`;

export default function Page() {
  return (
    <GuidePage href="/docs/customization/dark-mode" toc={toc} doodle="jar" aside="after hours">
      <p>
        Sorbet gives you one theme with both color schemes, <code>sorbetTheme</code>, built on Material UI&apos;s CSS
        theme variables. The server-rendered or static HTML is already right in light and dark, so the page never
        shows the wrong scheme first, and switching is a class change instead of a re-render. The classic{' '}
        <code>lightTheme</code> and <code>darkTheme</code> are still there for apps that pick a theme in React.
      </p>

      <Section id="css-variables" title="One theme for both schemes">
        <p>
          Two pieces: <code>InitColorSchemeScript</code> marks <code>&lt;html&gt;</code> before the first paint (the
          saved choice, else the OS setting), and the theme provider holds <code>sorbetTheme</code>.
        </p>
        <CodeBlock code={SETUP} title="app/layout.tsx and app/providers.tsx" label="CSS variables setup" />
        <ul>
          <li>
            Every Sorbet component and every restyled stock MUI component is right in both schemes from the static
            HTML: colors become <code>light-dark(light, dark)</code> in one CSS rule, which the browser resolves from
            the element&apos;s <code>color-scheme</code>.
          </li>
          <li>
            <code>defaultMode=&quot;system&quot;</code> follows the OS until the visitor picks a mode; MUI remembers the
            pick in <code>localStorage</code> and keeps tabs in sync.
          </li>
          <li>
            Pick another selector with{' '}
            <code>createSorbetTheme(&#123; colorSchemeSelector: &apos;data-mode&apos; &#125;)</code> (then{' '}
            <code>attribute=&quot;data-mode&quot;</code> on the script), or <code>&apos;media&apos;</code> to follow the OS
            only, with no toggle.
          </li>
        </ul>

        <H3 id="toggle">A toggle that remembers</H3>
        <CodeBlock code={VARS_TOGGLE} title="ThemeToggle.tsx" label="Theme toggle with useColorScheme" />
        <p>
          The button says what it will do, so its accessible name changes with the mode. The mode is not known on the
          server, so the button renders after hydration; if it must show before, draw both icons and hide one with CSS
          (<code>.dark &amp; .sun &#123; display: none &#125;</code>), as this site&apos;s header does.
        </p>

        <H3 id="force-a-scheme">Force a scheme on part of a page</H3>
        <p>
          The scheme selector works on any element, so a preview, a code panel or a marketing band can be always dark
          (or always light) with plain markup, before hydration too:
        </p>
        <CodeBlock code={FORCE} label="Force a scheme on a subtree" />
        <Callout title="Menus and dialogs">
          Overlays render at the end of <code>&lt;body&gt;</code>, outside the forced box. Pass{' '}
          <code>container</code> (or <code>slotProps.popper.container</code>) pointing inside the box when they should
          use its scheme.
        </Callout>
      </Section>

      <Section id="own-styles" title="Your own styles in both schemes">
        <p>
          With CSS variables, <code>sx=&quot;text.secondary&quot;</code> and other theme paths follow the scheme on
          their own. Code that computes a color from <code>theme.palette</code> or the mode in JavaScript runs once, so
          wrap it in <code>schemeSx</code>: it runs the callback for each scheme and merges the two. It also works with
          the classic themes, so components stay portable.
        </p>
        <CodeBlock code={OWN} title="Callout.tsx" label="A scheme-aware component" />
        <CodeBlock code={SCHEME_COLOR} label="One color for both schemes outside sx" />
        <p>
          <code>schemeStyles</code> does the same for <code>styled()</code> and theme <code>styleOverrides</code>{' '}
          callbacks.
        </p>
      </Section>

      <Section id="switch-in-one-step" title="Switch in one step">
        <p>
          Material UI components animate their color, background and border for about 250ms, while the page background
          changes at once. A plain switch therefore shows both schemes mixed for a few frames: dark text fading out on
          an already-dark page. <code>disableTransitionOnChange</code> on the provider turns transitions off for the
          switch. For a short crossfade as well, change the scheme inside a view transition:
        </p>
        <CodeBlock code={SWITCH} title="theme-switch.ts" label="Switch the theme without a half-way frame" />
      </Section>

      <Section id="classic" title="Classic themes">
        <p>
          <code>lightTheme</code> and <code>darkTheme</code> are one scheme each, with colors resolved in JavaScript.
          They suit client-rendered apps (Vite) and existing code that swaps themes. Pick one by mode:
        </p>
        <CodeBlock code={PICK} label="Pick a theme" />
        <p>
          Sorbet components (see the exceptions <A href="#check-components">below</A>) read{' '}
          <code>theme.palette.mode</code> and switch to their dark color scales on their own.
        </p>
        <H3 id="try-it">Try it</H3>
        <ExampleViewer id="dark-mode-preview" title="Light and dark preview" description="The same components under lightTheme and darkTheme. Only this preview switches, not the page." source={PREVIEW_SOURCE} file="DarkModePreview.tsx">
          <DarkModePreview />
        </ExampleViewer>
        <H3 id="follow-system">Follow the system setting</H3>
        <p>
          With <code>noSsr</code>, MUI&apos;s <code>useMediaQuery</code> reads <code>prefers-color-scheme</code> on the
          first client render, so a client-rendered app starts in the right theme:
        </p>
        <CodeBlock code={SYSTEM} title="providers.tsx" label="Follow the system setting" />
        <p>
          A toggle keeps the mode in state, saves the pick, and swaps the theme (wrap the swap in{' '}
          <code>switchTheme</code> above). With server rendering this approach has a limit: the server cannot know the
          visitor&apos;s mode, so the HTML is rendered light and a dark visitor sees it until hydration. Use the CSS
          variables theme there.
        </p>
        <CodeBlock code={TOGGLE} title="app/providers.tsx" label="Classic provider with a remembered toggle" />
      </Section>

      <Section id="how-this-site-does-it" title="How this site does it">
        <p>
          This site is a static export on the CSS variables theme. <code>app/layout.tsx</code> renders{' '}
          <code>InitColorSchemeScript</code> with <code>attribute=&quot;data-mode&quot;</code> and the storage key{' '}
          <code>{COLOR_MODE_KEY}</code>; <code>components/ColorMode.tsx</code> creates the theme with{' '}
          <code>createSorbetTheme(&#123; colorSchemeSelector: &apos;data-mode&apos; &#125;)</code> and wraps MUI&apos;s{' '}
          <code>useColorScheme</code> for the header toggle. Template previews force their scheme with{' '}
          <code>data-mode</code> on the preview box and override the accent with CSS variables on it, so they are right
          before hydration too.
        </p>
        <p>
          The Playwright suite checks it with React&apos;s bundles blocked: a dark visitor gets the finished dark page
          from the static HTML alone.
        </p>
      </Section>

      <Section id="check-components" title="Check each component in dark mode">
        <p>
          Most Sorbet components pick their colors with{' '}
          <code>colorScaleForMode(color, theme.palette.mode === &apos;dark&apos;)</code>, because the light-theme shades
          are too dark to read on the dark page. (<code>Progress</code>, <code>Rating</code> and <code>Slider</code> use
          the same shades in both modes.) Do the same in your own components:
        </p>
        <p>
          Wrap that in <code>schemeSx</code> (see <A href="#own-styles">above</A>) so it is right with both kinds of
          theme. Then check it in both modes:
        </p>
        <ul>
          <li>
            <strong>Storybook:</strong> the Theme toolbar switches between the classic themes and the CSS variables
            theme, and the Scheme toolbar between light and dark. CI runs every story with axe in all four
            combinations.
          </li>
          <li>
            <strong>Unit tests:</strong> <code>packages/react/src/dark-mode.test.tsx</code> renders components in both
            modes and checks they use the scale for that mode.
          </li>
          <li>
            <strong>End to end:</strong> the site&apos;s Playwright suite runs axe on every docs page with{' '}
            <code>colorScheme: &apos;light&apos;</code> and <code>&apos;dark&apos;</code>.
          </li>
        </ul>
        <p>
          Watch for colors that do not come from the theme or the tokens: a hard-coded <code>#fff</code> card or a gray
          border looks fine in light mode and breaks in dark mode.
        </p>
      </Section>

      <Section id="next" title="Where to go next">
        <NextLinks
          items={[
            { href: '/docs/guides/server-rendering', title: 'Server rendering', note: 'The provider in the App Router.' },
            { href: '/docs/customization/colors', title: 'Colors and tokens', note: 'The light and dark scales.' },
          ]}
        />
      </Section>
    </GuidePage>
  );
}
