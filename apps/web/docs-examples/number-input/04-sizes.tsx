'use client';
// @example {"title":"Sizes","description":"Same heights as TextField and Select, so they line up in a form."}
import { Box } from '@mui/material';
import { NumberInput } from '@sorbet-ui/react';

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
        <NumberInput key={size} size={size} label={size} defaultValue={5} />
      ))}
    </Box>
  );
}
