'use client';
// @example {"title":"No results","description":"For a search or filter with no matches, offer a way back."}
import SearchOffOutlined from '@mui/icons-material/SearchOffOutlined';
import { Button, EmptyState } from '@sorbet-ui/react';

export default function NoResults() {
  return (
    <EmptyState
      variant="soft"
      color="neutral"
      icon={<SearchOffOutlined />}
      title="No match for “pistachio”"
      description="Check the spelling or clear the filters."
      action={<Button variant="outlined">Clear filters</Button>}
    />
  );
}
