export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <svg viewBox="0 0 64 64" aria-hidden="true" className="size-8">
        <rect width="64" height="64" rx="16" fill="#f7a3c4" />
        <path
          d="M14 19h6l5 23h20l5-16H22"
          fill="none"
          stroke="#4a1530"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="50" r="3.5" fill="#4a1530" />
        <circle cx="43" cy="50" r="3.5" fill="#4a1530" />
      </svg>
      HomeCart
    </span>
  );
}
