export function SponsorMark({ id }: { id: string }) {
  const common = {
    viewBox: "0 0 64 64",
    "aria-hidden": true as const,
    focusable: false as const,
  };
  switch (id) {
    case "pizza":
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M32 12 L46 44 H18 Z" fill="currentColor" />
          <circle cx="32" cy="30" r="2.2" fill="#fff" />
          <circle cx="36" cy="36" r="2" fill="#fff" />
        </svg>
      );
    case "auto":
      return (
        <svg {...common}>
          <path d="M14 38 h36 l-4-12 H20 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="22" cy="42" r="4" fill="none" stroke="currentColor" strokeWidth="3" />
          <circle cx="42" cy="42" r="4" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M24 26 h10 l4 8" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      );
    case "dentist":
      return (
        <svg {...common}>
          <path d="M22 16 h8 c6 0 10 6 8 16 c-1 8-4 16-8 16 c-2 0-3-4-4-8 c-1 4-2 8-4 8 c-4 0-7-8-8-16 c-2-10 2-16 8-16 Z" fill="currentColor" />
        </svg>
      );
    case "credit":
      return (
        <svg {...common}>
          <path d="M32 10 L50 18 V34 C50 46 40 54 32 58 C24 54 14 46 14 34 V18 Z" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M32 24 v16 M24 32 h16" stroke="currentColor" strokeWidth="3" />
        </svg>
      );
    case "coffee":
      return (
        <svg {...common}>
          <path d="M18 24 h24 v16 a12 12 0 0 1-24 0 Z" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M42 28 h6 a6 6 0 0 1 0 12 h-6" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M24 18 c2-4 2-4 0-8 M32 18 c2-4 2-4 0-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "realtor":
      return (
        <svg {...common}>
          <path d="M12 32 L32 14 L52 32 V52 H12 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
          <path d="M28 52 V38 h8 v14" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>
      );
    case "gear":
      return (
        <svg {...common}>
          <circle cx="32" cy="32" r="8" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M32 12 v6 M32 46 v6 M12 32 h6 M46 32 h6 M18 18 l4 4 M42 42 l4 4 M46 18 l-4 4 M22 42 l-4 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="16" y="14" width="32" height="36" rx="6" fill="none" stroke="currentColor" strokeWidth="3" />
          <path d="M32 24 v16 M24 32 h16" stroke="currentColor" strokeWidth="3" />
        </svg>
      );
  }
}
