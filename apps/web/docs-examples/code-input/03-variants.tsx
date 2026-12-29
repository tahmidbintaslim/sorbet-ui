'use client';
// @example {"title":"Variants","description":"Tinted, filled, outlined, borderless or underlined."}
import { Box } from '@mui/material';
import { CodeInput } from '@sorbet-ui/react';

const VARIANTS = ['solid', 'soft', 'outlined', 'ghost', 'plain'] as const;

export default function Variants() {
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
      {VARIANTS.map((variant) => (
        <CodeInput key={variant} variant={variant} label={variant} length={4} defaultValue="12" />
      ))}
    </Box>
  );
}
