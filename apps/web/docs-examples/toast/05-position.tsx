'use client';
// @example {"title":"Position","description":"Set it for all toasts on Toaster, or for one toast."}
import { Box } from '@mui/material';
import { Button, toast, Toaster, type ToastPosition } from '@sorbet-ui/react';

const POSITIONS: ToastPosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

export default function Position() {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      {POSITIONS.map((position) => (
        <Button
          key={position}
          variant="outlined"
          size="sm"
          onClick={() => toast(`Shown at ${position}`, { position })}
        >
          {position}
        </Button>
      ))}
      <Toaster />
    </Box>
  );
}
