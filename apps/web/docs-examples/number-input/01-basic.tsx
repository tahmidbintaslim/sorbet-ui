'use client';
// @example {"title":"Basic","description":"Type, press the buttons or use the arrow keys. onChange gets a number, or null when the field is empty."}
import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { NumberInput } from '@sorbet-ui/react';

export default function Basic() {
  const [seats, setSeats] = React.useState<number | null>(3);
  return (
    <Box sx={{ width: 220 }}>
      <NumberInput label="Seats" value={seats} onChange={setSeats} min={1} max={10} />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {seats === null ? 'No number' : `${seats} of 10 seats`}
      </Typography>
    </Box>
  );
}
