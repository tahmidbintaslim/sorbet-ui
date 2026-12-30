'use client';
// @example {"title":"In a form","description":"Set name and the files are submitted with the form, no state needed."}
import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { Button, FileUpload } from '@sorbet-ui/react';

export default function Form() {
  const [sent, setSent] = React.useState<string>();
  return (
    <Box
      component="form"
      sx={{ width: '100%', maxWidth: 420 }}
      onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const resume = new FormData(event.currentTarget).get('resume') as File;
        setSent(resume.name || 'nothing yet');
      }}
    >
      <FileUpload label="Resume" name="resume" accept=".pdf" helperText="PDF only" />
      <Button type="submit" sx={{ mt: 2 }}>
        Send
      </Button>
      <Typography role="status" variant="body2" sx={{ mt: 1 }}>
        {sent && `Would send: ${sent}`}
      </Typography>
    </Box>
  );
}
