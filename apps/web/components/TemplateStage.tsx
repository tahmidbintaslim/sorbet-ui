'use client';
// The box a template runs in: preview frames, the full-screen route and the demo.
// - The site theme, following the page's scheme or forcing its own (`mode`), all in
//   CSS, so the static HTML is right before hydration (see scheme-scope.ts).
// - It is the containing block for the template's dialogs, drawers and toasts
//   (`transform` scopes position: fixed), so overlays stay inside the frame.
// - Optional radius preset for the demo's theme control.
import * as React from 'react';
import { Box, ThemeProvider, type SxProps, type Theme } from '@mui/material';
import { radiusVarsSx, schemeAttr, scopedTheme } from './scheme-scope';
import { useColorMode } from './ColorMode';

export type StageMode = 'light' | 'dark';
export type StageRadius = 'sharp' | 'soft' | 'round';

// Sorbet components take their corners from tokens, so the presets restyle them by
// class here. 'soft' is the library default and changes nothing.
const RADIUS: Record<StageRadius, { shape: number; control: string; surface: string } | null> = {
  sharp: { shape: 2, control: '4px', surface: '6px' },
  soft: null,
  round: { shape: 6, control: '999px', surface: '22px' },
};

const radiusSx = (r: StageRadius) => {
  const p = RADIUS[r];
  if (!p) return {};
  return {
    '& .MuiButton-root, & .MuiChip-root, & .MuiToggleButton-root, & .MuiTab-root, & .MuiPaginationItem-root, & .MuiButtonBase-root.MuiIconButton-root': { borderRadius: p.control },
    '& .MuiOutlinedInput-root, & .MuiFilledInput-root, & .MuiInputBase-root': { borderRadius: r === 'round' ? '14px' : p.control },
    '& .MuiTabs-root': { borderRadius: r === 'round' ? '999px' : p.control },
    '& .MuiCard-root, & .MuiDialog-paper, & .MuiAlert-root, & .MuiTableContainer-root, & .MuiAccordion-root': { borderRadius: p.surface },
  };
};

export default function TemplateStage({
  mode,
  radius = 'soft',
  scroll = true,
  children,
  sx,
  ...rest
}: {
  /** Force a scheme; leave out to follow the page. */
  mode?: StageMode;
  radius?: StageRadius;
  /** Page templates scroll inside the stage; app templates manage their own scrolling. */
  scroll?: boolean;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>) {
  // Dialogs and drawers mount here instead of <body>.
  const [host, setHost] = React.useState<HTMLDivElement | null>(null);
  const site = useColorMode();
  const theme = React.useMemo(
    () => scopedTheme({ host, radius: RADIUS[radius] ? RADIUS[radius]!.shape * 2 : undefined, mode }),
    [radius, host, mode],
  );
  return (
    <ThemeProvider theme={theme}>
      <Box
        {...rest}
        {...schemeAttr(mode)}
        // The effective mode, for tests and tooling; styling uses the scheme attribute.
        data-stage-mode={mode ?? site.mode}
        sx={[
          {
            position: 'relative',
            overflow: 'hidden',
            transform: 'translateZ(0)',
            bgcolor: 'background.default',
            color: 'text.primary',
          },
          radiusSx(radius),
          radiusVarsSx(RADIUS[radius] ? RADIUS[radius]!.shape * 2 : undefined),
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <Box data-stage-scroll sx={{ height: '100%', overflowY: scroll ? 'auto' : 'hidden', overflowX: 'hidden' }}>{children}</Box>
        <div ref={setHost} />
      </Box>
    </ThemeProvider>
  );
}
