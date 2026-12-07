export const BrandMark = ({ className = 'h-7 w-7' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3 5.5c3 0 5.5.8 7.5 2.4v12.6c-2-1.6-4.5-2.4-7.5-2.4V5.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M21 5.5c-3 0-5.5.8-7.5 2.4v12.6c2-1.6 4.5-2.4 7.5-2.4V5.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="4" r="2" fill="currentColor" />
  </svg>
);
