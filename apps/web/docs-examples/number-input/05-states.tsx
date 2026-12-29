'use client';
// @example {"title":"States","description":"Error, disabled, and without the buttons."}
import { Box } from '@mui/material';
import { NumberInput } from '@sorbet-ui/react';

export default function States() {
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
      <NumberInput label="Quantity" defaultValue={12} error helperText="Only 8 left" />
      <NumberInput label="Seats" defaultValue={3} disabled />
      <NumberInput label="Year" defaultValue={2027} hideControls />
    </Box>
  );
}
