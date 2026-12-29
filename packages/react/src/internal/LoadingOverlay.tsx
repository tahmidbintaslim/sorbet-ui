import type { ComponentType, HTMLAttributes } from 'react';
import { colors } from '@sorbet-ui/tokens';
import { alpha } from '@mui/material/styles';
import { styled } from './styled';

/** Covers a surface while it loads, in the surface color of the current scheme. */
export const LoadingOverlay: ComponentType<HTMLAttributes<HTMLDivElement>> = styled('div')(
  ({ theme }) => ({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: alpha(
      theme.palette.mode === 'dark' ? colors.neutral[900] : colors.neutral[50],
      0.7
    ),
    zIndex: 10,
  })
);
