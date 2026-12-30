'use client';
// @example {"title":"Variants","description":"Tinted, filled, dashed outline, or no box at all."}
import { Box } from '@mui/material';
import { EmptyState } from '@sorbet-ui/react';

const VARIANTS = ['solid', 'soft', 'outlined', 'ghost', 'plain'] as const;

export default function Variants() {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gap: 2.5,
        width: '100%',
        maxWidth: 420,
      }}
    >
      {VARIANTS.map((variant) => (
        <EmptyState
          key={variant}
          variant={variant}
          title={variant}
          description="Nothing here yet."
        />
      ))}
    </Box>
  );
}
