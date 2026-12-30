'use client';
// @example {"title":"No results","description":"emptyText can point people somewhere useful."}
import * as React from 'react';
import { Button, CommandPalette } from '@sorbet-ui/react';

export default function Empty() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="soft" onClick={() => setOpen(true)}>
        Find a flavor
      </Button>
      <CommandPalette
        label="Flavors"
        placeholder="Search flavors"
        emptyText="No such flavor. Try mango or mint."
        items={[
          { id: 'mango', label: 'Mango' },
          { id: 'mint', label: 'Mint' },
        ]}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
