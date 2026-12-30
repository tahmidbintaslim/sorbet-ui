'use client';
// @example {"title":"Basic","description":"Say what is missing and offer the one step that fills it."}
import AddOutlined from '@mui/icons-material/AddOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import { Button, EmptyState } from '@sorbet-ui/react';

export default function Basic() {
  return (
    <EmptyState
      icon={<ReceiptLongOutlined />}
      title="No invoices yet"
      description="Create your first invoice and it shows up here."
      action={<Button startIcon={<AddOutlined />}>New invoice</Button>}
    />
  );
}
