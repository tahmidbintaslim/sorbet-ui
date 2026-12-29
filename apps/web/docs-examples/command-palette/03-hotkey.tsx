'use client';
// @example {"title":"Keyboard shortcut","description":"With hotkey it needs no state. This one opens with Ctrl or Command and J; most apps use K, as this site does for its own search."}
import { Typography } from '@mui/material';
import { CommandPalette } from '@sorbet-ui/react';

const commands = [
  { id: 'home', label: 'Go to home' },
  { id: 'settings', label: 'Open settings' },
];

export default function Hotkey() {
  return (
    <>
      <Typography>Press Ctrl + J, or ⌘ J on a Mac.</Typography>
      <CommandPalette items={commands} hotkey="j" />
    </>
  );
}
