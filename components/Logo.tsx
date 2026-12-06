export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 78"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#1B3653"
        stroke="#C4A25A"
        strokeWidth="3.25"
        strokeLinejoin="round"
        d="M12 5.6h40c3.2 0 5.2 2.1 5.2 4.8v26.2c0 15.2-11.4 27.4-25.2 36.2C18.2 64 6.8 51.8 6.8 36.6V10.4c0-2.7 2-4.8 5.2-4.8z"
      />
      <polygon
        fill="#C4A25A"
        points="32,25.1 34.29,31.34 40.94,31.6 35.71,35.71 37.53,42.1 32,38.4 26.47,42.1 28.29,35.71 23.06,31.6 29.71,31.34"
      />
    </svg>
  );
}
