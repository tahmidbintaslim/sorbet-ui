'use client';
// @example {"title":"States","description":"Show your own upload error, or turn the field off."}
import { Box } from '@mui/material';
import { FileUpload } from '@sorbet-ui/react';

export default function States() {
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
      <FileUpload label="Invoice" error="The upload failed. Try again." />
      <FileUpload label="Contract" disabled helperText="Ask an admin for access" />
    </Box>
  );
}
