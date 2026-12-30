import { Stack } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { NumberInput } from './NumberInput';

const meta = {
  title: 'Atoms/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  args: { label: 'Seats', defaultValue: 5, min: 1, max: 20, onChange: fn() },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByRole('spinbutton', { name: 'Seats' });
    await userEvent.click(canvas.getByRole('button', { name: 'Increase' }));
    await expect(input).toHaveValue('6');
    await userEvent.clear(input);
    await userEvent.type(input, '99');
    await userEvent.tab();
    await expect(input).toHaveValue('20');
    await expect(args.onChange).toHaveBeenLastCalledWith(20);
  },
};

export const Price: Story = {
  args: { label: 'Price', defaultValue: 19.5, min: 0, max: 999, step: 0.25, precision: 2 },
};

export const Variants: Story = {
  render: (args) => (
    <Stack spacing={2} sx={{ width: 260 }}>
      {(['solid', 'soft', 'outlined', 'ghost', 'plain'] as const).map((variant) => (
        <NumberInput key={variant} {...args} variant={variant} label={variant} />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack spacing={2} sx={{ width: 260 }}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <NumberInput key={size} {...args} size={size} label={size} />
      ))}
    </Stack>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack spacing={2} sx={{ width: 260 }}>
      <NumberInput {...args} label="Disabled" disabled />
      <NumberInput {...args} label="Error" error helperText="Not enough in stock" />
      <NumberInput {...args} label="Without buttons" hideControls />
    </Stack>
  ),
};
