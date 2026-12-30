import { Stack } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { FileUpload } from './FileUpload';

const pdf = (name: string, size: number) =>
  new File(['x'.repeat(size)], name, { type: 'application/pdf', lastModified: 1 });

const meta = {
  title: 'Molecules/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],
  args: {
    label: 'Receipts',
    helperText: 'PDF or image, up to 5 MB',
    accept: 'application/pdf,image/*',
    maxSize: 5_000_000,
    multiple: true,
    onChange: fn(),
    onReject: fn(),
  },
} satisfies Meta<typeof FileUpload>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const input = canvasElement.querySelector('input[type="file"]') as HTMLInputElement;
    // Like a real pick. userEvent.upload would make input.files read-only.
    const picked = new DataTransfer();
    [pdf('march.pdf', 2400), pdf('april.pdf', 800)].forEach((file) => picked.items.add(file));
    input.files = picked.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    await canvas.findByText('march.pdf');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);
    await expect(input.files).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Remove march.pdf' }));
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1);
    // A native form submits what is on screen.
    await expect(Array.from(input.files ?? [], (file) => file.name)).toEqual(['april.pdf']);
  },
};

export const WithFiles: Story = {
  args: {
    value: [pdf('march.pdf', 2400), pdf('a-very-long-file-name-from-a-phone-camera-0001.pdf', 800)],
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack spacing={3}>
      {(['solid', 'soft', 'outlined', 'ghost', 'plain'] as const).map((variant) => (
        <FileUpload key={variant} {...args} variant={variant} label={variant} />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack spacing={3}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <FileUpload key={size} {...args} size={size} label={size} />
      ))}
    </Stack>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack spacing={3}>
      <FileUpload {...args} label="Error" error="The upload failed. Try again." />
      <FileUpload {...args} label="Disabled" disabled />
    </Stack>
  ),
};
