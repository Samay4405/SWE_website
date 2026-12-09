import type { SVGProps } from "react";

/* Solid, heavy icons for the member benefit cards. They take the text colour. */

const base = { viewBox: "0 0 24 24", fill: "currentColor", "aria-hidden": true } as const;

export function MembershipIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* ID card with the portrait and text lines cut out */}
      <path
        fillRule="evenodd"
        d="M4 3.5h16a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3Zm4.2 4a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Zm0 5.8c-2.3 0-4.1 1.3-4.1 3 0 .4.3.7.7.7h6.8c.4 0 .7-.3.7-.7 0-1.700-1.800-3-4.100-3ZM14.5 8a1.1 1.1 0 0 0 0 2.2h4a1.1 1.1 0 0 0 0-2.2h-4Zm0 4.5a1.1 1.1 0 0 0 0 2.2h4a1.1 1.1 0 0 0 0-2.2h-4Z"
      />
    </svg>
  );
}

export function ConferenceIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* Presentation screen with a bar chart cut out, on a stand */}
      <rect x="1.5" y="1.5" width="21" height="3" rx="1.5" />
      <path
        fillRule="evenodd"
        d="M3 5.5h18V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5.5Zm4 5.2v3.6h2.4v-3.6H7Zm3.800-2.700v6.300h2.400V8h-2.400Zm3.800 1.500v4.800H17V9.500h-2.400Z"
      />
      <path d="m9.2 16.5 2.4 1.4-3 4.4a1.3 1.3 0 0 1-2.2-1.4l2.8-4.4Zm5.6 0 2.8 4.4a1.3 1.3 0 0 1-2.2 1.4l-3-4.4 2.4-1.4Z" />
    </svg>
  );
}

export function NetworkingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      {/* Three connected people */}
      <path d="M12 6 5 17.5h14L12 6Z" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="12" cy="5.2" r="4" />
      <circle cx="5" cy="17.8" r="4" />
      <circle cx="19" cy="17.8" r="4" />
    </svg>
  );
}
