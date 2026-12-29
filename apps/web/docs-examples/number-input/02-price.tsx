'use client';
// @example {"title":"Decimals","description":"precision keeps two decimals and step sets how much each press adds."}
import { NumberInput } from '@sorbet-ui/react';

export default function Price() {
  return (
    <NumberInput
      label="Price"
      defaultValue={19.5}
      min={0}
      step={0.25}
      precision={2}
      startIcon="$"
    />
  );
}
