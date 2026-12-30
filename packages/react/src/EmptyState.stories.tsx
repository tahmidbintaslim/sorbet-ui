import InboxOutlined from '@mui/icons-material/InboxOutlined';
import { Stack } from '@mui/material';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Molecules/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    icon: <InboxOutlined />,
    title: 'No messages yet',
    titleComponent: 'h2',
    description: 'Messages from your customers show up here.',
    action: <Button>Write a message</Button>,
  },
  argTypes: { icon: { control: false }, action: { control: false } },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <Stack spacing={2}>
      {(['solid', 'soft', 'outlined', 'ghost', 'plain'] as const).map((variant) => (
        <EmptyState key={variant} {...args} variant={variant} title={variant} action={undefined} />
      ))}
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack spacing={2}>
      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
        <EmptyState key={size} {...args} size={size} title={size} action={undefined} />
      ))}
    </Stack>
  ),
};

export const Colors: Story = {
  render: (args) => (
    <Stack spacing={2}>
      {(['primary', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral'] as const).map(
        (color) => (
          <EmptyState
            key={color}
            {...args}
            variant="solid"
            color={color}
            title={color}
            action={undefined}
          />
        )
      )}
    </Stack>
  ),
};
