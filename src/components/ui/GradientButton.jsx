/**
 * Pill button whose border becomes an animated accent gradient on hover.
 * The ring is a sibling span inset by -2px so the gradient reads as a border
 * without shifting the content box.
 */
export default function GradientButton({
  as = 'a',
  href,
  onClick,
  variant = 'outline',
  className = '',
  children,
  ...rest
}) {
  const Tag = as;
  const solid = variant === 'solid';

  return (
    <Tag
      href={href}
      onClick={onClick}
      className={`group relative inline-flex items-center gap-2 rounded-full text-sm px-7 py-3.5 transition-transform duration-300 hover:scale-105 ${className}`}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="accent-gradient-animated pointer-events-none absolute rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ inset: '-2px' }}
      />
      <span
        className={`relative z-10 inline-flex items-center gap-2 rounded-full px-7 py-3.5 -mx-7 -my-3.5 transition-colors duration-300 ${
          solid
            ? 'bg-text-primary text-bg group-hover:bg-bg group-hover:text-text-primary'
            : 'border-2 border-stroke bg-bg text-text-primary group-hover:border-transparent'
        }`}
      >
        {children}
      </span>
    </Tag>
  );
}
