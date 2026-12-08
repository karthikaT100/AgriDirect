export default function BrandMark({ className = '', light = false }) {
  const firstWordColor = light ? '#FFFFFF' : '#36A66A';
  const secondWordColor = light ? '#67C78A' : '#174D35';

  return (
    <span
      className={`inline-flex items-baseline whitespace-nowrap font-sans text-lg font-extrabold leading-none tracking-[-0.045em] ${className}`}
      aria-label="AgriDirect"
    >
      <span style={{ color: firstWordColor }}>Agri</span>
      <span style={{ color: secondWordColor }}>Direct</span>
    </span>
  );
}
