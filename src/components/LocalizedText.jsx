export default function LocalizedText({
  primary,
  secondary,
  secondaryClassName = 'block text-[0.85em] font-medium leading-tight opacity-80',
}) {
  return (
    <span>
      <span>{primary}</span>
      {secondary && <span className={secondaryClassName}>{secondary}</span>}
    </span>
  );
}
