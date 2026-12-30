'use client';
// @example {"title":"Basic","description":"Open it from a button. Type to filter, move with the arrow keys and press Enter."}
import * as React from 'react';
import { Button, CommandPalette, toast, Toaster } from '@sorbet-ui/react';

const commands = [
  { id: 'new', label: 'New invoice', onSelect: () => toast('New invoice') },
  { id: 'export', label: 'Export as CSV', onSelect: () => toast('Export as CSV') },
  { id: 'invite', label: 'Invite a teammate', onSelect: () => toast('Invite a teammate') },
];

export default function Basic() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Search commands</Button>
      <CommandPalette items={commands} open={open} onOpenChange={setOpen} />
      <Toaster />
    </>
  );
}
