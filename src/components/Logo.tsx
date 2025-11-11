import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-12 w-12 text-accent"
      {...props}
    >
      <path d="M6 3v18" />
      <path d="M14 7.7c3.12 1.2 5.2 4.13 5 7.3-1.33-1.6-3.8-2.5-6-2.5-1.29 0-2.51.3-3.64.87" />
      <path d="M10 12.3c-3.12-1.2-5.2-4.13-5-7.3 1.33 1.6 3.8 2.5 6 2.5 1.29 0 2.51-.3 3.64-.87" />
    </svg>
  );
}
