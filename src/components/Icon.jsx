export default function Icon({ name, className = '', size = 16, alt = '' }) {
  const classes = ['icon', className].filter(Boolean).join(' ');
  return (
    <img
      src={`/icons/${name}.svg`}
      alt={alt}
      width={size}
      height={size}
      className={classes}
      aria-hidden={alt ? undefined : 'true'}
      draggable="false"
    />
  );
}
