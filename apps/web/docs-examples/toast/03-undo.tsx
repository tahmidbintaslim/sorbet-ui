'use client';
// @example {"title":"Undo","description":"A toast with an action stays until it is used or closed."}
import * as React from 'react';
import { Button, toast, Toaster } from '@sorbet-ui/react';

export default function Undo() {
  const [deleted, setDeleted] = React.useState(false);
  return (
    <>
      <Button
        color="danger"
        variant="soft"
        disabled={deleted}
        onClick={() => {
          setDeleted(true);
          toast('Draft deleted', { action: { label: 'Undo', onClick: () => setDeleted(false) } });
        }}
      >
        Delete draft
      </Button>
      <Toaster />
    </>
  );
}
