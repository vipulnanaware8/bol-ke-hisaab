// Button — SRS 7.4. Variants: primary, secondary, ghost, danger. Sizes: md (44 px), lg (56 px).

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  secondary: 'border border-border bg-surface text-ink hover:bg-bg',
  ghost: 'text-ink hover:bg-primary-soft',
  danger: 'bg-danger text-on-primary hover:opacity-90',
};

const SIZES = {
  md: 'min-h-11 px-4 text-small font-semibold',
  lg: 'min-h-14 px-6 text-body font-semibold',
};

/**
 * @param {{ variant?: 'primary'|'secondary'|'ghost'|'danger', size?: 'md'|'lg', className?: string,
 *   type?: 'button'|'submit'|'reset', ref?: import('react').Ref<HTMLButtonElement>,
 *   'data-autofocus'?: boolean } & import('react').ButtonHTMLAttributes<HTMLButtonElement>} props
 */
export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md transition-[transform,opacity] duration-150 ease-out active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
