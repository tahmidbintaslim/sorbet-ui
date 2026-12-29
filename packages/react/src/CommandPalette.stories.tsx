import AddOutlined from '@mui/icons-material/AddOutlined';
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined';
import PeopleOutlined from '@mui/icons-material/PeopleOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { Button } from './Button';
import { CommandPalette, type CommandPaletteProps } from './CommandPalette';

const meta = {
  title: 'Organisms/CommandPalette',
  component: CommandPalette,
  tags: ['autodocs'],
  args: {
    onSelect: fn(),
    items: [
      { id: 'new', label: 'New invoice', group: 'Actions', icon: <AddOutlined />, shortcut: ['N'] },
      {
        id: 'theme',
        label: 'Change theme',
        group: 'Actions',
        icon: <DarkModeOutlined />,
        keywords: 'dark light',
        shortcut: ['Ctrl', 'J'],
      },
      {
        id: 'invoices',
        label: 'Invoices',
        group: 'Go to',
        description: 'Sent, paid and overdue',
        icon: <ReceiptLongOutlined />,
      },
      { id: 'team', label: 'Team', group: 'Go to', icon: <PeopleOutlined />, disabled: true },
    ],
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

function Example(args: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        Search commands
      </Button>
      <CommandPalette {...args} open={open} onOpenChange={setOpen} />
    </>
  );
}

export const Default: Story = {
  render: (args) => <Example {...args} />,
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Search commands' });
    await userEvent.click(trigger);
    const input = await screen.findByRole('combobox');
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, 'dark{Enter}');
    await expect(args.onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: 'theme' }));
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Open: Story = { args: { open: true } };

export const NoResults: Story = {
  args: { open: true },
  play: async () => {
    await userEvent.type(await screen.findByRole('combobox'), 'zzz');
    await expect(screen.getByRole('status')).toHaveTextContent('No results');
  },
};
