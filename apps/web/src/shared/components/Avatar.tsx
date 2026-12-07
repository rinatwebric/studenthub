const palette = ['#3390ec', '#d6626b', '#3d9b62', '#cc8a2e', '#8a6fd1', '#c7598c', '#3c8fc9', '#2f9b9d'];

const colorFor = (name: string) => {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
};

export const Avatar = ({
  name,
  size = 36,
  className = ''
}: {
  name: string;
  size?: number;
  className?: string;
}) => {
  const label = name.trim() || '?';
  return (
    <span
      className={`avatar inline-flex shrink-0 items-center justify-center rounded-full font-semibold uppercase ${className}`}
      style={{
        width: size,
        height: size,
        background: colorFor(label),
        color: '#fff',
        fontSize: Math.max(11, Math.round(size * 0.38)),
        letterSpacing: '-0.01em'
      }}
      aria-hidden="true"
    >
      {label.charAt(0)}
    </span>
  );
};
