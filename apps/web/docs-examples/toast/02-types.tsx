'use client';
// @example {"title":"Types","description":"Success, info, warning and error set the color and icon. description adds a second line."}
import { Box } from '@mui/material';
import { Button, toast, Toaster } from '@sorbet-ui/react';

export default function Types() {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      <Button color="success" onClick={() => toast.success('Invoice sent')}>
        Success
      </Button>
      <Button color="info" onClick={() => toast.info('A new version is ready')}>
        Info
      </Button>
      <Button color="warning" onClick={() => toast.warning('Your trial ends tomorrow')}>
        Warning
      </Button>
      <Button
        color="danger"
        onClick={() => toast.error('Payment failed', { description: 'The card was declined.' })}
      >
        Error
      </Button>
      <Toaster />
    </Box>
  );
}
