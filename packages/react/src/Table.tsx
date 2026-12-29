import {
  Box,
  CircularProgress,
  Table as MuiTable,
  TableBody as MuiTableBody,
  TableCell as MuiTableCell,
  TableContainer as MuiTableContainer,
  TableHead as MuiTableHead,
  TableProps as MuiTableProps,
  TableRow as MuiTableRow,
  TablePagination,
  TableSortLabel,
  Typography,
} from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { Checkbox } from './Checkbox';
import { LoadingOverlay } from './internal/LoadingOverlay';
import { styled } from './internal/styled';
import { colors, colorScaleForMode, radius, typography } from '@sorbet-ui/tokens';
import * as React from 'react';

// =============================================================================
// TYPES
// =============================================================================

type SorbetVariant = 'solid' | 'soft' | 'outlined' | 'ghost' | 'plain';
type SorbetColor = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
type SorbetSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface TableColumn<T = unknown> {
  /** Unique column identifier */
  id: string;
  /** Header label */
  header: string;
  /** Accessor key or function */
  accessor: keyof T | ((row: T) => unknown);
  /** Column width */
  width?: string | number;
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
  /** Whether column is sortable */
  sortable?: boolean;
  /** Custom cell renderer */
  cell?: (value: unknown, row: T, index: number) => React.ReactNode;
}

export interface TableProps<T = unknown> extends Omit<MuiTableProps, 'size'> {
  /** Table data */
  data: T[];
  /** Column definitions */
  columns: TableColumn<T>[];
  /** Visual variant */
  variant?: SorbetVariant;
  /** Color scheme */
  color?: SorbetColor;
  /** Size preset */
  size?: SorbetSize;
  /** Enable row selection */
  selectable?: boolean;
  /**
   * Make column headers sort. The table sorts the rows itself unless you pass
   * `sortBy` or `onSortChange`; then you own the order.
   */
  sortable?: boolean;
  /** Enable pagination */
  pagination?: boolean;
  /** Dense padding mode */
  dense?: boolean;
  /** Striped rows */
  striped?: boolean;
  /** Show hover effect on rows */
  hoverable?: boolean;
  /** Sticky header */
  stickyHeader?: boolean;
  /** Row key accessor */
  getRowId?: (row: T, index: number) => string;
  /** Selected row IDs. Leave it out to let the table keep its own selection. */
  selected?: string[];
  /** Selection change handler */
  onSelectionChange?: (selectedIds: string[]) => void;
  /** Sort column ID */
  sortBy?: string;
  /** Sort direction */
  sortDirection?: 'asc' | 'desc';
  /** Sort change handler */
  onSortChange?: (columnId: string, direction: 'asc' | 'desc') => void;
  /** Row click handler */
  onRowClick?: (row: T, index: number) => void;
  /** Rows per page (for pagination) */
  rowsPerPage?: number;
  /** Available rows per page options */
  rowsPerPageOptions?: number[];
  /** Empty state content */
  emptyContent?: React.ReactNode;
  /** Loading state */
  loading?: boolean;
  /** Caption for accessibility */
  caption?: string;
  /** Maximum height (enables scrolling) */
  maxHeight?: string | number;
}

// =============================================================================
// SIZE CONFIG
// =============================================================================

const sizeConfig = {
  xs: { padding: '4px 8px', fontSize: 11, headerFontSize: 11 },
  sm: { padding: '6px 12px', fontSize: 12, headerFontSize: 12 },
  md: { padding: '12px 16px', fontSize: 14, headerFontSize: 13 },
  lg: { padding: '16px 20px', fontSize: 15, headerFontSize: 14 },
  xl: { padding: '20px 24px', fontSize: 16, headerFontSize: 15 },
};

// The box is as tall as a line of text needs; more padding would stretch the row.
const checkboxCell = { padding: '0 0 0 8px', width: 48 };

// =============================================================================
// LOADING ANIMATION
// =============================================================================

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

// =============================================================================
// STYLED COMPONENTS
// =============================================================================

interface StyledProps {
  $variant: SorbetVariant;
  $color: SorbetColor;
  $size: SorbetSize;
  $striped?: boolean;
  $hoverable?: boolean;
  $loading?: boolean;
}

const StyledTableContainer = styled(MuiTableContainer, {
  shouldForwardProp: (prop) =>
    !['$variant', '$color', '$size', '$striped', '$hoverable', '$loading', '$maxHeight'].includes(
      prop as string
    ),
})<StyledProps & { $maxHeight?: string | number }>(({ theme, $variant, $color, $maxHeight }) => {
  const colorScale = colorScaleForMode($color, theme.palette.mode === 'dark');
  const isDark = theme.palette.mode === 'dark';

  const variantStyles = {
    solid: {
      border: 'none',
      boxShadow: `0 1px 3px ${colors.neutral.alpha20}`,
    },
    soft: {
      border: `1px solid ${isDark ? colorScale.alpha20 : colorScale.alpha12}`,
      backgroundColor: isDark ? colorScale.alpha8 : colorScale.alpha12,
    },
    outlined: {
      border: `1.5px solid ${colorScale.main}`,
    },
    ghost: {
      border: `1.5px solid ${isDark ? colors.neutral[600] : colors.neutral[300]}`,
    },
    plain: {
      border: 'none',
    },
  };

  return {
    borderRadius: radius.lg,
    // Scroll wide tables instead of clipping columns; still clips to the radius.
    overflow: 'auto',
    maxHeight: $maxHeight,
    ...variantStyles[$variant],
  };
});

const StyledTable = styled(MuiTable)({
  borderCollapse: 'separate',
  borderSpacing: 0,
});

const StyledTableHead = styled(MuiTableHead, {
  shouldForwardProp: (prop) => !['$variant', '$color', '$size'].includes(prop as string),
})<StyledProps>(({ theme, $variant, $color, $size }) => {
  const colorScale = colorScaleForMode($color, theme.palette.mode === 'dark');
  const isDark = theme.palette.mode === 'dark';
  const size = sizeConfig[$size];

  const variantStyles = {
    solid: {
      backgroundColor: colorScale.main,
      '& .MuiTableCell-head': {
        color: colorScale.contrastText,
        borderBottom: 'none',
      },
    },
    soft: {
      backgroundColor: isDark ? colorScale.alpha20 : colorScale.alpha12,
      '& .MuiTableCell-head': {
        color: isDark ? colorScale.light : colorScale.dark,
        borderBottom: `1px solid ${colorScale.alpha20}`,
      },
    },
    outlined: {
      backgroundColor: 'transparent',
      '& .MuiTableCell-head': {
        color: colorScale.main,
        borderBottom: `1.5px solid ${colorScale.main}`,
      },
    },
    ghost: {
      backgroundColor: isDark ? colors.neutral[800] : colors.neutral[50],
      '& .MuiTableCell-head': {
        color: isDark ? colors.neutral[200] : colors.neutral[700],
        borderBottom: `1px solid ${isDark ? colors.neutral[600] : colors.neutral[300]}`,
      },
    },
    plain: {
      backgroundColor: 'transparent',
      '& .MuiTableCell-head': {
        color: isDark ? colors.neutral[300] : colors.neutral[600],
        borderBottom: `1px solid ${isDark ? colors.neutral[700] : colors.neutral[200]}`,
      },
    },
  };

  const baseHeadStyles = {
    padding: size.padding,
    fontSize: size.headerFontSize,
    fontWeight: typography.fontWeight.semibold,
    fontFamily: typography.fontFamily.sans,
    whiteSpace: 'nowrap',
  };

  const variantHeadStyles = variantStyles[$variant]['& .MuiTableCell-head'] || {};

  return {
    '& .MuiTableCell-head': {
      ...baseHeadStyles,
      ...variantHeadStyles,
    },
    '& .MuiTableCell-paddingCheckbox.MuiTableCell-head': {
      ...checkboxCell,
      // The box would be the header's own color on a solid header.
      ...($variant === 'solid' && {
        '& .MuiCheckbox-root > div': {
          color: colorScale.contrastText,
          borderColor: colorScale.contrastText,
          backgroundColor: 'transparent',
        },
      }),
    },
    backgroundColor: variantStyles[$variant].backgroundColor,
  };
});

const StyledTableBody = styled(MuiTableBody, {
  shouldForwardProp: (prop) =>
    !['$variant', '$color', '$size', '$striped', '$hoverable', '$loading'].includes(prop as string),
})<StyledProps>(({ theme, $variant: _$variant, $color, $size, $striped, $hoverable, $loading }) => {
  const colorScale = colorScaleForMode($color, theme.palette.mode === 'dark');
  const isDark = theme.palette.mode === 'dark';
  const size = sizeConfig[$size];

  return {
    '& .MuiTableRow-root': {
      transition: 'background-color 0.15s ease',
      ...($striped && {
        '&:nth-of-type(odd)': {
          backgroundColor: isDark ? colors.neutral.alpha20 : colors.neutral.alpha12,
        },
      }),
      ...($hoverable && {
        '&:hover': {
          backgroundColor: isDark ? colorScale.alpha16 : colorScale.alpha8,
        },
      }),
      '&[data-clickable="true"]': {
        cursor: 'pointer',
      },
      '&:focus-visible': {
        outline: `2px solid ${colorScale.main}`,
        outlineOffset: -2,
      },
      '&.Mui-selected': {
        backgroundColor: isDark ? colorScale.alpha20 : colorScale.alpha12,
        '&:hover': {
          backgroundColor: isDark ? colorScale.alpha30 : colorScale.alpha20,
        },
      },
    },
    '& .MuiTableCell-paddingCheckbox.MuiTableCell-body': checkboxCell,
    '& .MuiTableCell-body': {
      padding: size.padding,
      fontSize: size.fontSize,
      fontFamily: typography.fontFamily.sans,
      borderBottom: `1px solid ${isDark ? colors.neutral[700] : colors.neutral[200]}`,
      color: isDark ? colors.neutral[200] : colors.neutral[800],
      ...($loading && {
        backgroundImage: `linear-gradient(90deg, transparent 0%, ${isDark ? colors.neutral[700] : colors.neutral[200]} 50%, transparent 100%)`,
        backgroundSize: '200% 100%',
        animation: `${shimmer} 1.5s infinite`,
      }),
    },
  };
});

const EmptyState = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '48px 24px',
  color: theme.palette.mode === 'dark' ? colors.neutral[400] : colors.neutral[500],
}));

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function getCellValue<T>(row: T, column: TableColumn<T>): unknown {
  if (typeof column.accessor === 'function') {
    return column.accessor(row);
  }
  return row[column.accessor as keyof T];
}

/** Ascending or descending order; empty values go last either way. */
function compareValues(a: unknown, b: unknown, direction: 'asc' | 'desc'): number {
  const emptyA = a === null || a === undefined || a === '';
  const emptyB = b === null || b === undefined || b === '';
  if (emptyA || emptyB) return Number(emptyA) - Number(emptyB);
  const order =
    typeof a === 'string' || typeof b === 'string'
      ? String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
      : Number(a) - Number(b);
  return direction === 'asc' ? order : -order;
}

// =============================================================================
// COMPONENT
// =============================================================================

function TableInner<T>(
  {
    data,
    columns,
    variant = 'outlined',
    color = 'primary',
    size = 'md',
    selectable = false,
    sortable = false,
    pagination = false,
    dense = false,
    striped = false,
    hoverable = true,
    stickyHeader = false,
    getRowId = (_, index) => String(index),
    selected: selectedProp,
    onSelectionChange,
    sortBy: sortByProp,
    sortDirection: sortDirectionProp = 'asc',
    onSortChange,
    onRowClick,
    rowsPerPage: initialRowsPerPage = 10,
    rowsPerPageOptions = [5, 10, 25, 50],
    emptyContent,
    loading = false,
    caption,
    maxHeight,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  }: TableProps<T>,
  ref: React.ForwardedRef<HTMLTableElement>
) {
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(initialRowsPerPage);
  const [ownSelected, setOwnSelected] = React.useState<string[]>([]);
  const [ownSort, setOwnSort] = React.useState<{ by?: string; direction: 'asc' | 'desc' }>({
    direction: 'asc',
  });

  const selected = selectedProp ?? ownSelected;
  const setSelected = (ids: string[]) => {
    setOwnSelected(ids);
    onSelectionChange?.(ids);
  };

  const sortsItself = sortByProp === undefined && onSortChange === undefined;
  const sortBy = sortsItself ? ownSort.by : sortByProp;
  const sortDirection = sortsItself ? ownSort.direction : sortDirectionProp;

  const selectedSet = React.useMemo(() => new Set(selected), [selected]);
  const allSelected =
    data.length > 0 && data.every((row, index) => selectedSet.has(getRowId(row, index)));
  const someSelected =
    data.some((row, index) => selectedSet.has(getRowId(row, index))) && !allSelected;

  const handleSelectAll = () => {
    if (allSelected) {
      setSelected([]);
    } else {
      setSelected(data.map((row, index) => getRowId(row, index)));
    }
  };

  const handleSelectRow = (rowId: string) => {
    if (selectedSet.has(rowId)) {
      setSelected(selected.filter((id) => id !== rowId));
    } else {
      setSelected([...selected, rowId]);
    }
  };

  const handleSort = (columnId: string) => {
    const newDirection = sortBy === columnId && sortDirection === 'asc' ? 'desc' : 'asc';
    setOwnSort({ by: columnId, direction: newDirection });
    onSortChange?.(columnId, newDirection);
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // Each row keeps its index in `data`, so ids and callbacks survive sorting and paging.
  let rows = data.map((row, index) => ({ row, index }));
  const sortColumn = sortsItself && columns.find((column) => column.id === sortBy);
  if (sortColumn) {
    rows.sort((a, b) =>
      compareValues(getCellValue(a.row, sortColumn), getCellValue(b.row, sortColumn), sortDirection)
    );
  }
  // Data can shrink while a later page is open.
  const currentPage = Math.min(page, Math.max(0, Math.ceil(data.length / rowsPerPage) - 1));
  if (pagination) {
    rows = rows.slice(currentPage * rowsPerPage, (currentPage + 1) * rowsPerPage);
  }

  const effectiveSize = dense ? 'xs' : size;

  return (
    <Box sx={{ position: 'relative' }}>
      <StyledTableContainer
        $variant={variant}
        $color={color}
        $size={effectiveSize}
        $maxHeight={maxHeight}
        // The container scrolls when the table is wider (or taller) than its space,
        // so keyboard users must be able to focus it to scroll (WCAG 2.1.1).
        tabIndex={0}
        role="region"
        // Each region landmark needs a unique name, so the caption or the
        // aria-label / aria-labelledby passed in names both the region and the table.
        // 'Table' is only a last-resort fallback for a single unlabeled table.
        aria-labelledby={ariaLabelledBy}
        aria-label={ariaLabelledBy ? undefined : (caption ?? ariaLabel ?? 'Table')}
        aria-busy={loading || undefined}
      >
        <StyledTable
          ref={ref}
          stickyHeader={stickyHeader}
          size={dense ? 'small' : 'medium'}
          aria-labelledby={ariaLabelledBy}
          aria-label={ariaLabelledBy ? undefined : (caption ?? ariaLabel)}
          {...rest}
        >
          {caption && (
            <caption
              style={{
                captionSide: 'top',
                textAlign: 'left',
                padding: '8px 16px',
                fontWeight: 600,
              }}
            >
              {caption}
            </caption>
          )}
          <StyledTableHead $variant={variant} $color={color} $size={effectiveSize}>
            <MuiTableRow>
              {selectable && (
                <MuiTableCell padding="checkbox">
                  <Checkbox
                    color={color}
                    size={effectiveSize}
                    indeterminate={someSelected}
                    checked={allSelected}
                    onChange={handleSelectAll}
                    slotProps={{ input: { 'aria-label': 'Select all rows' } }}
                  />
                </MuiTableCell>
              )}
              {columns.map((column) => (
                <MuiTableCell
                  key={column.id}
                  align={column.align || 'left'}
                  style={{ width: column.width, minWidth: column.width }}
                  sortDirection={sortBy === column.id ? sortDirection : false}
                >
                  {sortable && column.sortable !== false ? (
                    <TableSortLabel
                      active={sortBy === column.id}
                      direction={sortBy === column.id ? sortDirection : 'asc'}
                      onClick={() => handleSort(column.id)}
                      sx={{ color: 'inherit !important' }}
                    >
                      {column.header}
                    </TableSortLabel>
                  ) : (
                    column.header
                  )}
                </MuiTableCell>
              ))}
            </MuiTableRow>
          </StyledTableHead>
          <StyledTableBody
            $variant={variant}
            $color={color}
            $size={effectiveSize}
            $striped={striped}
            $hoverable={hoverable}
            $loading={loading}
          >
            {rows.length === 0 ? (
              <MuiTableRow>
                <MuiTableCell
                  colSpan={columns.length + (selectable ? 1 : 0)}
                  sx={{ border: 'none' }}
                >
                  <EmptyState>
                    {emptyContent || (
                      <>
                        <Typography variant="body1" sx={{ mb: 1 }}>
                          No data available
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          There are no items to display.
                        </Typography>
                      </>
                    )}
                  </EmptyState>
                </MuiTableCell>
              </MuiTableRow>
            ) : (
              rows.map(({ row, index }) => {
                const rowId = getRowId(row, index);
                const isSelected = selectedSet.has(rowId);
                return (
                  <MuiTableRow
                    key={rowId}
                    selected={isSelected}
                    onClick={onRowClick ? () => onRowClick(row, index) : undefined}
                    // A clickable row must also work from the keyboard (WCAG 2.1.1): it
                    // joins the tab order and Enter / Space activate it. It keeps its
                    // native row role so the table structure stays intact for screen readers.
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={
                      onRowClick
                        ? (event: React.KeyboardEvent<HTMLTableRowElement>) => {
                            // Ignore keys typed into controls inside the row (checkboxes, buttons).
                            if (event.target !== event.currentTarget) return;
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              onRowClick(row, index);
                            }
                          }
                        : undefined
                    }
                    data-clickable={onRowClick ? 'true' : undefined}
                    hover={hoverable}
                  >
                    {selectable && (
                      // Ticking the box is not a click on the row.
                      <MuiTableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          color={color}
                          size={effectiveSize}
                          checked={isSelected}
                          onChange={() => handleSelectRow(rowId)}
                          slotProps={{ input: { 'aria-label': `Select row ${rowId}` } }}
                        />
                      </MuiTableCell>
                    )}
                    {columns.map((column) => {
                      const value = getCellValue(row, column);
                      return (
                        <MuiTableCell key={column.id} align={column.align || 'left'}>
                          {column.cell ? column.cell(value, row, index) : String(value ?? '')}
                        </MuiTableCell>
                      );
                    })}
                  </MuiTableRow>
                );
              })
            )}
          </StyledTableBody>
        </StyledTable>
      </StyledTableContainer>

      {pagination && data.length > 0 && (
        <TablePagination
          rowsPerPageOptions={rowsPerPageOptions}
          component="div"
          count={data.length}
          rowsPerPage={rowsPerPage}
          page={currentPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{ borderTop: 1, borderColor: 'divider' }}
        />
      )}

      {loading && (
        <LoadingOverlay>
          <CircularProgress color="inherit" aria-label="Loading" />
        </LoadingOverlay>
      )}
    </Box>
  );
}

export const Table = React.forwardRef(TableInner) as <T>(
  props: TableProps<T> & { ref?: React.ForwardedRef<HTMLTableElement> }
) => React.ReactElement;

(Table as React.FC).displayName = 'Table';
