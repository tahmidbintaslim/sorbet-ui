import type { SorbetColor, SorbetSize, SorbetVariant } from '@sorbet-ui/core';
import { colorScaleForMode, sizing, textColorsForMode, typography } from '@sorbet-ui/tokens';
import * as React from 'react';
import { styled } from './internal/styled';
import { surfaceStyles } from './internal/surfaceStyles';

export interface EmptyStateProps extends Omit<
  React.ComponentPropsWithRef<'div'>,
  'title' | 'color'
> {
  /** Visual style variant */
  variant?: SorbetVariant;
  /** Color of the icon and of the solid tint */
  color?: SorbetColor;
  /** Size of the padding, icon and text */
  size?: SorbetSize;
  /** Decorative icon above the title */
  icon?: React.ReactNode;
  /** What is empty, e.g. "No invoices yet" */
  title: React.ReactNode;
  /** Element that renders the title. Match it to the headings around it. */
  titleComponent?: React.ElementType;
  /** What happens next, in a sentence */
  description?: React.ReactNode;
  /** Usually one Button that fills the empty space */
  action?: React.ReactNode;
}

const sizeConfig = {
  xs: {
    pad: sizing.spacing[4],
    icon: 20,
    title: typography.fontSize.sm,
    text: typography.fontSize.xs,
  },
  sm: {
    pad: sizing.spacing[5],
    icon: 24,
    title: typography.fontSize.base,
    text: typography.fontSize.sm,
  },
  md: {
    pad: sizing.spacing[8],
    icon: 28,
    title: typography.fontSize.lg,
    text: typography.fontSize.sm,
  },
  lg: {
    pad: sizing.spacing[10],
    icon: 32,
    title: typography.fontSize.xl,
    text: typography.fontSize.base,
  },
  xl: {
    pad: sizing.spacing[12],
    icon: 40,
    title: typography.fontSize['2xl'],
    text: typography.fontSize.lg,
  },
};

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
  const size = sizeConfig[sorbetSize];
  const scale = colorScaleForMode(sorbetColor, isDark);
  const text = textColorsForMode(isDark);
  return {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    boxSizing: 'border-box',
    width: '100%',
    padding: size.pad,
    borderRadius: sizing.radius.xl,
    fontFamily: typography.fontFamily.sans,
    fontSize: size.text,
    lineHeight: 1.5,
    color: text.secondary,
    ...surfaceStyles(sorbetVariant, sorbetColor, isDark, 'dashed'),
    ...(sorbetVariant === 'plain' && { borderBottom: 0 }),
    '& .SorbetEmptyState-icon': {
      display: 'grid',
      placeItems: 'center',
      width: size.icon * 2,
      height: size.icon * 2,
      marginBottom: sizing.spacing[3],
      borderRadius: '50%',
      backgroundColor: scale.alpha12,
      color: isDark ? scale.light : scale.main,
      '& > svg': { fontSize: size.icon, width: size.icon, height: size.icon },
    },
    '& .SorbetEmptyState-title': {
      margin: 0,
      fontSize: size.title,
      lineHeight: 1.35,
      fontWeight: typography.fontWeight.semibold,
      color: text.primary,
      textWrap: 'balance',
    },
    '& .SorbetEmptyState-description': {
      maxWidth: '44ch',
      marginTop: sizing.spacing[1],
      textWrap: 'pretty',
    },
    '& .SorbetEmptyState-action': {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: sizing.spacing[2],
      marginTop: sizing.spacing[4],
    },
  };
});

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      variant = 'outlined',
      color = 'primary',
      size = 'md',
      icon,
      title,
      titleComponent: Title = 'h3',
      description,
      action,
      children,
      ...rest
    },
    ref
  ) => (
    <Root ref={ref} sorbetVariant={variant} sorbetColor={color} sorbetSize={size} {...rest}>
      {icon && (
        <span className="SorbetEmptyState-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <Title className="SorbetEmptyState-title">{title}</Title>
      {description && <div className="SorbetEmptyState-description">{description}</div>}
      {children}
      {action && <div className="SorbetEmptyState-action">{action}</div>}
    </Root>
  )
);
EmptyState.displayName = 'EmptyState';
