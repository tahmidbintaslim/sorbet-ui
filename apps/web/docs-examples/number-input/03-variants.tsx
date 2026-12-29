'use client';
// @example {"title":"Variants","description":"Tinted, filled, outlined, borderless or underlined."}
import { Box } from '@mui/material';
import { NumberInput } from '@sorbet-ui/react';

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
        <NumberInput key={variant} variant={variant} label={variant} defaultValue={5} />
      ))}
    </Box>
  );
}
