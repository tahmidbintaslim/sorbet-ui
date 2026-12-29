'use client';
// @example {"title":"States","description":"Error, masked and disabled."}
import { Box } from '@mui/material';
import { CodeInput } from '@sorbet-ui/react';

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
      <CodeInput
        label="Wrong code"
        length={4}
        defaultValue="1234"
        error
        helperText="That code has expired"
      />
      <CodeInput label="PIN" length={4} defaultValue="12" mask />
      <CodeInput label="Disabled" length={4} defaultValue="12" disabled />
    </Box>
  );
}
