import Close from '@mui/icons-material/Close';
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined';
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined';
import { IconButton } from '@mui/material';
import { srOnly, type SorbetColor, type SorbetSize, type SorbetVariant } from '@sorbet-ui/core';
import { colorScaleForMode, sizing, textColorsForMode, typography } from '@sorbet-ui/tokens';
import * as React from 'react';
import { styled } from './internal/styled';
import { REDUCED_MOTION, surfaceStyles } from './internal/surfaceStyles';

export interface FileRejection {
  file: File;
  /** Wrong type, over maxSize, or more than maxFiles */
  reason: 'type' | 'size' | 'count';
}

export interface FileUploadProps extends Omit<
  React.ComponentPropsWithRef<'div'>,
  'onChange' | 'color' | 'defaultValue' | 'prefix'
> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color of the icon, focus ring and drop highlight */
  color?: SorbetColor;
  /** Size of the drop zone */
  size?: SorbetSize;
  /** The chosen files. Makes the component controlled. */
  value?: File[];
  /** Called with the full list when files are added or removed */
  onChange?: (files: File[]) => void;
  /** Called with files that were refused */
  onReject?: (rejections: FileRejection[]) => void;
  /** Allowed types, as in the HTML accept attribute: "image/*,.pdf". Dropped files are checked too. */
  accept?: string;
  /** Allow more than one file */
  multiple?: boolean;
  /** Largest allowed file, in bytes */
  maxSize?: number;
  /** Most files allowed. Needs multiple. */
  maxFiles?: number;
  /** Visible label above the drop zone */
  label?: React.ReactNode;
  /** Text inside the drop zone */
  prompt?: React.ReactNode;
  /** Hint under the prompt, e.g. the allowed types and size */
  helperText?: React.ReactNode;
  /** Error from your own check or upload */
  error?: React.ReactNode;
  /** Field name, to submit the files with a native form */
  name?: string;
  /** Turn the input off */
  disabled?: boolean;
  /** Message for a refused file */
  getRejectionMessage?: (rejection: FileRejection) => string;
  /** Accessible name of a file's remove button */
  getRemoveLabel?: (file: File) => string;
}

const sizeConfig = {
  xs: { pad: sizing.spacing[3], icon: 20, text: typography.fontSize.xs },
  sm: { pad: sizing.spacing[4], icon: 24, text: typography.fontSize.sm },
  md: { pad: sizing.spacing[6], icon: 32, text: typography.fontSize.base },
  lg: { pad: sizing.spacing[8], icon: 40, text: typography.fontSize.lg },
  xl: { pad: sizing.spacing[10], icon: 48, text: typography.fontSize.xl },
};

const formatSize = (bytes: number) => {
  if (bytes < 1000) return `${bytes} B`;
  const units = ['kB', 'MB', 'GB', 'TB'];
  const i = Math.min(Math.floor(Math.log10(bytes) / 3), units.length) - 1;
  const n = bytes / 1000 ** (i + 1);
  return `${n < 10 ? Number(n.toFixed(1)) : Math.round(n)} ${units[i]}`;
};

const matchesAccept = (file: File, accept?: string) => {
  const rules = (accept ?? '')
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  const type = file.type.toLowerCase();
  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule === '*' || rule === '*/*') return true;
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
      return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : type === rule;
    })
  );
};

const fileKey = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

interface StyledProps {
  sorbetVariant: SorbetVariant;
  sorbetColor: SorbetColor;
  sorbetSize: SorbetSize;
}

const Root = styled('div', {
  shouldForwardProp: (prop) =>
    !['sorbetVariant', 'sorbetColor', 'sorbetSize'].includes(prop as string),
})<StyledProps>(({ theme, sorbetVariant, sorbetColor, sorbetSize }) => {
  const isDark = theme.palette.mode === 'dark';
  const scale = colorScaleForMode(sorbetColor, isDark);
  const danger = colorScaleForMode('danger', isDark);
  const text = textColorsForMode(isDark);
  const size = sizeConfig[sorbetSize];
  const lit = { borderColor: scale.main, backgroundColor: scale.alpha12 };
  return {
    width: '100%',
    fontFamily: typography.fontFamily.sans,
    fontSize: size.text,
    lineHeight: 1.5,
    color: text.primary,
    '& .SorbetFileUpload-label': {
      marginBottom: sizing.spacing[2],
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.medium,
    },
    '& .SorbetFileUpload-zone': {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: sizing.spacing[1],
      padding: size.pad,
      textAlign: 'center',
      borderRadius: sizing.radius.xl,
      cursor: 'pointer',
      transition: 'background-color 150ms ease-out, border-color 150ms ease-out',
      ...surfaceStyles(sorbetVariant, sorbetColor, isDark, 'dashed'),
      '& svg': {
        fontSize: size.icon,
        color: isDark ? scale.light : scale.main,
        transition: 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
      },
      '@media (hover: hover)': { '&:hover': lit },
      '&:focus-within': { ...lit, boxShadow: `0 0 0 3px ${scale.alpha20}` },
      '&[data-dragging]': { ...lit, '& svg': { transform: 'translateY(-4px)' } },
      '&[data-disabled]': {
        cursor: 'not-allowed',
        color: text.disabled,
        ...surfaceStyles(sorbetVariant, sorbetColor, isDark, 'dashed'),
        '& svg, & .SorbetFileUpload-hint': { color: text.disabled },
      },
      [REDUCED_MOTION]: { transition: 'none', '& svg': { transition: 'none' } },
    },
    '& .SorbetFileUpload-prompt': { fontWeight: typography.fontWeight.medium },
    '& .SorbetFileUpload-hint': { fontSize: '0.875em', color: text.secondary },
    '& .SorbetFileUpload-error': {
      fontSize: typography.fontSize.sm,
      color: danger.main,
      // Not display: none when empty: a live region has to be there before its text.
      '&:not(:empty)': { marginTop: sizing.spacing[2] },
    },
    '& ul': {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: sizing.spacing[2],
      margin: `${sizing.spacing[3]} 0 0`,
      padding: 0,
      listStyle: 'none',
    },
    '& li': {
      display: 'flex',
      alignItems: 'center',
      gap: sizing.spacing[2],
      padding: `${sizing.spacing[2]} ${sizing.spacing[2]} ${sizing.spacing[2]} ${sizing.spacing[3]}`,
      borderRadius: sizing.radius.lg,
      fontSize: typography.fontSize.sm,
      ...surfaceStyles('soft', 'neutral', isDark),
      borderWidth: 1,
      animation: 'sorbet-file-in 180ms cubic-bezier(0.23, 1, 0.32, 1)',
      '@keyframes sorbet-file-in': { from: { transform: 'translateY(-6px)' } },
      [REDUCED_MOTION]: { animation: 'none' },
      '& > svg': { flex: 'none', fontSize: 20, color: text.secondary },
    },
    '& .SorbetFileUpload-name': {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    '& .SorbetFileUpload-size': {
      flex: 'none',
      color: text.secondary,
      fontVariantNumeric: 'tabular-nums',
    },
  };
});

/** Lets people pick or drop files and shows the list. Uploading them is up to your code. */
export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      value,
      onChange,
      onReject,
      accept,
      multiple = false,
      maxSize = Infinity,
      maxFiles = Infinity,
      label,
      prompt = multiple ? 'Drop files here or browse' : 'Drop a file here or browse',
      helperText,
      error,
      name,
      disabled = false,
      getRejectionMessage = ({ file, reason }) =>
        ({
          type: `${file.name} is not an allowed file type.`,
          size: `${file.name} is larger than ${formatSize(maxSize)}.`,
          count: `${file.name} was not added: the limit is ${maxFiles} files.`,
        })[reason],
      getRemoveLabel = (file) => `Remove ${file.name}`,
      ...rest
    },
    ref
  ) => {
    const id = React.useId();
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [inner, setInner] = React.useState<File[]>([]);
    const [refused, setRefused] = React.useState<string[]>([]);
    const [dragging, setDragging] = React.useState(false);
    const files = value ?? inner;

    // The native input only knows the last pick. Give it the whole list, so a form submits
    // what is on screen and a removed file can be picked again.
    React.useEffect(() => {
      const input = inputRef.current;
      if (!input || typeof DataTransfer === 'undefined') return;
      const native = Array.from(input.files ?? []);
      if (native.length === files.length && native.every((file, i) => file === files[i])) return;
      const transfer = new DataTransfer();
      files.forEach((file) => transfer.items.add(file));
      // Reflect.set: test tools replace `files` with a read-only getter, which must not throw.
      Reflect.set(input, 'files', transfer.files);
    });

    const update = (next: File[]) => {
      if (value === undefined) setInner(next);
      onChange?.(next);
    };

    const add = (picked: File[]) => {
      if (picked.length === 0) return;
      const limit = multiple ? maxFiles : 1;
      const next = multiple ? [...files] : [];
      const rejections: FileRejection[] = [];
      for (const file of picked) {
        if (!matchesAccept(file, accept)) rejections.push({ file, reason: 'type' });
        else if (file.size > maxSize) rejections.push({ file, reason: 'size' });
        else if (next.some((known) => fileKey(known) === fileKey(file))) continue;
        else if (next.length < limit) next.push(file);
        // A single-file zone quietly keeps the first of several dropped files.
        else if (multiple) rejections.push({ file, reason: 'count' });
      }
      setRefused(rejections.map(getRejectionMessage));
      if (rejections.length) onReject?.(rejections);
      const kept = next.length === files.length && next.every((file, i) => file === files[i]);
      // Refused replacements must not clear the file that is already there.
      if (!kept && next.length > 0) update(next);
    };

    const remove = (file: File) => {
      setRefused([]);
      update(files.filter((known) => known !== file));
      inputRef.current?.focus();
    };

    return (
      <Root ref={ref} sorbetVariant={variant} sorbetColor={color} sorbetSize={size} {...rest}>
        {label && (
          <div id={`${id}-label`} className="SorbetFileUpload-label">
            {label}
          </div>
        )}
        <label
          className="SorbetFileUpload-zone"
          data-dragging={dragging || undefined}
          data-disabled={disabled || undefined}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null))
              setDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!disabled) add(Array.from(event.dataTransfer.files));
          }}
        >
          <input
            ref={inputRef}
            type="file"
            style={srOnly}
            name={name}
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={(event) => add(Array.from(event.target.files ?? []))}
            aria-labelledby={`${label ? `${id}-label ` : ''}${id}-prompt`}
            aria-describedby={`${helperText ? `${id}-hint ` : ''}${id}-error`}
            aria-invalid={Boolean(error) || refused.length > 0 || undefined}
          />
          <CloudUploadOutlined aria-hidden />
          <span id={`${id}-prompt`} className="SorbetFileUpload-prompt">
            {prompt}
          </span>
          {helperText && (
            <span id={`${id}-hint`} className="SorbetFileUpload-hint">
              {helperText}
            </span>
          )}
        </label>
        <div id={`${id}-error`} role="alert" className="SorbetFileUpload-error">
          {error}
          {refused.map((message) => (
            <div key={message}>{message}</div>
          ))}
        </div>
        {files.length > 0 && (
          <ul>
            {files.map((file) => (
              <li key={fileKey(file)}>
                <InsertDriveFileOutlined aria-hidden />
                <span className="SorbetFileUpload-name" title={file.name}>
                  {file.name}
                </span>
                <span className="SorbetFileUpload-size">{formatSize(file.size)}</span>
                <IconButton
                  size="small"
                  color="inherit"
                  aria-label={getRemoveLabel(file)}
                  disabled={disabled}
                  onClick={() => remove(file)}
                >
                  <Close sx={{ fontSize: 18 }} />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </Root>
    );
  }
);
FileUpload.displayName = 'FileUpload';
