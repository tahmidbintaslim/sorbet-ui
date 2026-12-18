// Brand mark: one scoop on a cone on a pink tile, the same drawing as app/icon.svg
// (Figma brand file, "02 Sorbet UI" > 0 Brand). Pure SVG so it renders on the server.
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <rect width="96" height="96" rx="21" fill="#E8456B" />
      <path d="M28.5 52.5h39L48 82.5z" fill="#FFD9A8" stroke="#FFD9A8" strokeWidth="4.5" strokeLinejoin="round" />
      <circle cx="48" cy="36" r="21" fill="#FFF6EC" />
    </svg>
  );
}
