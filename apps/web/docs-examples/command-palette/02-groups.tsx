'use client';
// @example {"title":"Groups, icons and shortcuts","description":"group adds headings, and keywords help people find a command by another word: try “dark”."}
import * as React from 'react';
import AddOutlined from '@mui/icons-material/AddOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import { Button, CommandPalette, type CommandItem } from '@sorbet-ui/react';

const commands: CommandItem[] = [
  { id: 'new', label: 'New invoice', group: 'Actions', icon: <AddOutlined />, shortcut: ['N'] },
  {
    id: 'theme',
    label: 'Change theme',
    group: 'Actions',
    icon: <DarkModeOutlined />,
    keywords: 'dark light',
  },
  {
    id: 'invoices',
    label: 'Invoices',
    group: 'Go to',
    icon: <ReceiptLongOutlined />,
    description: 'Sent, paid and overdue',
  },
  { id: 'team', label: 'Team', group: 'Go to', icon: <PeopleOutlined />, disabled: true },
];

export default function Groups() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Search
      </Button>
      <CommandPalette items={commands} open={open} onOpenChange={setOpen} />
    </>
  );
}
