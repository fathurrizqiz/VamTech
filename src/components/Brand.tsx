interface BrandProps {
  className?: string;
}

export function BrandWordmark({ className = '' }: BrandProps) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="24" height="24" rx="6" fill="#2563EB" />
        <path
          d="M6.5 7.5L12 17L17.5 7.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight text-[#172033]">
        VampTech
      </span>
    </span>
  );
}
