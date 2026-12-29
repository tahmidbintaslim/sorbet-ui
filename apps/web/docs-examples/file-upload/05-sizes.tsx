'use client';
// @example {"title":"Sizes","description":"Five sizes, from a compact row to a large target."}
import { Box } from '@mui/material';
import { FileUpload } from '@sorbet-ui/react';

const SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

export default function Sizes() {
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
      {SIZES.map((size) => (
        <FileUpload key={size} size={size} label={size} />
      ))}
    </Box>
  );
}
