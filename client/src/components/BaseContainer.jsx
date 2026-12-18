const SIZE_CLASSES = {
  narrow: 'max-w-3xl',
  default: 'max-w-6xl',
  wide: 'max-w-7xl',
};

export default function BaseContainer({
  children,
  size = 'default',
  className = '',
  as = 'div',
}) {
  const Tag = as;
  const maxWidthClass = SIZE_CLASSES[size] || SIZE_CLASSES.default;

  return (
    <Tag className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${maxWidthClass} ${className}`.trim()}>
      {children}
    </Tag>
  );
}
