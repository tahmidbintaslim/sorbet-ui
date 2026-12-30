import { Stack } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { Button } from './Button';
import { toast, Toaster } from './Toast';

const meta = {
  title: 'Molecules/Toast',
  component: Toaster,
  tags: ['autodocs'],
  beforeEach: () => () => toast.dismiss(),
  render: (args) => (
    <>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button onClick={() => toast('Link copied')}>Message</Button>
        <Button color="success" onClick={() => toast.success('Invoice sent')}>
          Success
        </Button>
        <Button
          color="danger"
          onClick={() => toast.error('Payment failed', { description: 'The card was declined.' })}
        >
          Error
        </Button>
        <Button
          variant="outlined"
          onClick={() =>
            toast('Invoice deleted', {
              action: { label: 'Undo', onClick: () => toast.success('Invoice restored') },
            })
          }
        >
          With undo
        </Button>
        <Button
          variant="outlined"
          onClick={() =>
            toast.promise(new Promise((resolve) => setTimeout(resolve, 1500)), {
              loading: 'Uploading',
              success: 'Uploaded',
              error: 'Upload failed',
            })
          }
        >
          Promise
        </Button>
      </Stack>
      <Toaster {...args} />
    </>
  ),
} satisfies Meta<typeof Toaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'With undo' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Undo' }));
    await expect(await screen.findByText('Invoice restored')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Invoice deleted')).toBeNull());
  },
};

export const Colors: Story = {
  args: { limit: 7, duration: Infinity },
  play: async () => {
    (['neutral', 'primary', 'secondary', 'info', 'success', 'warning', 'danger'] as const).forEach(
      (color) => toast(`A ${color} toast`, { color })
    );
    await expect(await screen.findByText('A danger toast')).toBeVisible();
  },
};

export const Variants: Story = {
  args: { limit: 5, duration: Infinity },
  play: async () => {
    (['solid', 'soft', 'outlined', 'ghost', 'plain'] as const).forEach((variant) =>
      toast.success(`${variant} toast`, {
        variant,
        action: { label: 'Undo', onClick: () => {} },
      })
    );
    await expect(await screen.findByText('plain toast')).toBeVisible();
  },
};

export const TopCenter: Story = { args: { position: 'top-center' } };
