'use client';
// @example {"title":"Sizes","description":"From a small panel to a whole page."}
import { Box } from '@mui/material';
import { EmptyState } from '@sorbet-ui/react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default function Sizes() {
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
      {SIZES.map((size) => (
        <EmptyState key={size} size={size} title={size} description="Nothing here yet." />
      ))}
    </Box>
  );
}
