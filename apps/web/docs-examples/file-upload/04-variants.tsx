'use client';
// @example {"title":"Variants","description":"Tinted, filled, outlined, borderless or underlined."}
import { Box } from '@mui/material';
import { FileUpload } from '@sorbet-ui/react';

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
        <FileUpload key={variant} variant={variant} label={variant} />
      ))}
    </Box>
  );
}
