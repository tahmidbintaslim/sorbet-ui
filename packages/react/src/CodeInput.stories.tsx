import { Stack } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { CodeInput } from './CodeInput';

const meta = {
  title: 'Atoms/CodeInput',
  component: CodeInput,
  tags: ['autodocs'],
  args: { label: 'Verification code', onChange: fn(), onComplete: fn() },
} satisfies Meta<typeof CodeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    const input = canvas.getByLabelText('Verification code');
    await userEvent.click(input);
    await userEvent.paste('123 456');
    await expect(input).toHaveValue('123456');
    await expect(args.onComplete).toHaveBeenCalledWith('123456');
  },
};

export const EditOneDigit: Story = {
  args: { length: 4 },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Verification code');
    await userEvent.type(input, '1234');
    await userEvent.keyboard('{Home}{ArrowRight}9');
    await expect(input).toHaveValue('1934');
  },
};

export const Variants: Story = {
  render: (args) => (
    <Stack spacing={3}>
      {(['solid', 'soft', 'outlined', 'ghost', 'plain'] as const).map((variant) => (
        <CodeInput key={variant} {...args} variant={variant} label={variant} defaultValue="123" />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack spacing={3}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <CodeInput key={size} {...args} size={size} label={size} defaultValue="123" />
      ))}
    </Stack>
  ),
};

export const States: Story = {
  render: (args) => (
    <Stack spacing={3}>
      <CodeInput {...args} label="Masked" mask defaultValue="123" />
      <CodeInput
        {...args}
        label="Error"
        error
        helperText="That code is wrong"
        defaultValue="123456"
      />
      <CodeInput {...args} label="Disabled" disabled defaultValue="123" />
    </Stack>
  ),
};
