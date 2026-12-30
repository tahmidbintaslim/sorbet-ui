'use client';
// @example {"title":"Sizes","description":"Five sizes. Cells shrink to fit narrow screens."}
import { Box } from '@mui/material';
import { CodeInput } from '@sorbet-ui/react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default function Sizes() {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
        gap: 2.5,
        width: '100%',
        maxWidth: 480,
      }}
    >
      {SIZES.map((size) => (
        <CodeInput key={size} size={size} label={size} length={4} defaultValue="12" />
      ))}
    </Box>
  );
}
