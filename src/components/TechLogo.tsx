interface Props {
  id: string;
  className?: string;
}

const ACCENT = '#d8f53e';
const ACCENT_FILL = 'rgba(216,245,62,0.14)';
const SOFT_WHITE = '#fafafa';

export default function TechLogo({ id, className = 'w-5 h-5' }: Props) {
  switch (id) {
    case 'spring-boot':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z"
            stroke={ACCENT}
            strokeWidth="1.75"
            fill={ACCENT_FILL}
          />
          <path d="M12 6.8V12.2" stroke={ACCENT} strokeWidth="2" strokeLinecap="round" />
          <path
            d="M8.6 9.3A4.6 4.6 0 1 0 15.4 9.3"
            stroke={ACCENT}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'spring-cloud':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7.5 18H17a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 8.8 3.8 3.8 0 0 0 7.5 18Z"
            stroke={ACCENT}
            strokeWidth="1.75"
            fill={ACCENT_FILL}
            strokeLinejoin="round"
          />
          <path d="M10.5 13.5l1.5 1.5 3-3" stroke={SOFT_WHITE} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'spring-batch':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4.5" width="16" height="4.2" rx="1.2" stroke={ACCENT} strokeWidth="1.6" fill={ACCENT_FILL} />
          <rect x="4" y="10" width="16" height="4.2" rx="1.2" stroke={ACCENT} strokeWidth="1.6" fill={ACCENT_FILL} />
          <rect x="4" y="15.5" width="16" height="4.2" rx="1.2" stroke={ACCENT} strokeWidth="1.6" fill={ACCENT_FILL} />
        </svg>
      );

    case 'resilience4j':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.8L19.2 5.6V11.8C19.2 16.4 16.1 19.9 12 21.4C7.9 19.9 4.8 16.4 4.8 11.8V5.6L12 2.8Z"
            stroke={ACCENT}
            strokeWidth="1.75"
            fill={ACCENT_FILL}
          />
          <path d="M8.5 12h2l1.2-3 1.8 6 1.2-3h1.8" stroke={SOFT_WHITE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'java':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M6.5 11.5h9v4.2a4.5 4.5 0 0 1-9 0v-4.2Z"
            stroke={ACCENT}
            strokeWidth="1.75"
            fill={ACCENT_FILL}
          />
          <path d="M15.5 12.2h1.7a2 2 0 0 1 0 4h-1.7" stroke={ACCENT} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M5 19.8h12" stroke={SOFT_WHITE} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M9.5 8.6c-.8-1.1.8-2 0-3.2M12.5 8.6c-.8-1.1.8-2 0-3.2" stroke={ACCENT} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'kafka':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="9.5" cy="12" r="2.4" stroke={ACCENT} strokeWidth="1.75" fill={ACCENT_FILL} />
          <circle cx="9.5" cy="4.8" r="1.8" stroke={ACCENT} strokeWidth="1.6" />
          <circle cx="9.5" cy="19.2" r="1.8" stroke={ACCENT} strokeWidth="1.6" />
          <circle cx="16.8" cy="8.2" r="1.8" stroke={ACCENT} strokeWidth="1.6" />
          <circle cx="16.8" cy="15.8" r="1.8" stroke={ACCENT} strokeWidth="1.6" />
          <path d="M9.5 6.6v3M9.5 14.4v3M11.6 10.9l3.6-1.9M11.6 13.1l3.6 1.9" stroke={SOFT_WHITE} strokeWidth="1.4" />
        </svg>
      );

    case 'rabbitmq':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M5 4.5h3v6.5h2.5V4.5h3V11H18a1.5 1.5 0 0 1 1.5 1.5v6A1.5 1.5 0 0 1 18 20H6.5A1.5 1.5 0 0 1 5 18.5v-14Z"
            stroke={ACCENT}
            strokeWidth="1.6"
            fill={ACCENT_FILL}
            strokeLinejoin="round"
          />
          <rect x="13.5" y="14.2" width="2.8" height="2.8" rx="0.6" fill={ACCENT} />
        </svg>
      );

    case 'redis':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 4L20 7.6L12 11.2L4 7.6L12 4Z" stroke={ACCENT} strokeWidth="1.6" fill={ACCENT_FILL} strokeLinejoin="round" />
          <path d="M4 11.8L12 15.4L20 11.8" stroke={ACCENT} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16L12 19.6L20 16" stroke={SOFT_WHITE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3.5c-4.2 0-7 2.8-7 6.8 0 3.4 1.8 6.1 4.2 7.2l.4 3h2.2v-3.5c.7.1 1.4.1 2.2-.1v3.6h2.1l.4-3c2.1-1.2 2.5-4.3 2.5-7.2 0-4-2.8-6.8-7-6.8Z"
            stroke={ACCENT}
            strokeWidth="1.65"
            fill={ACCENT_FILL}
            strokeLinejoin="round"
          />
          <circle cx="9.6" cy="9.2" r="0.9" fill={SOFT_WHITE} />
          <circle cx="14.4" cy="9.2" r="0.9" fill={SOFT_WHITE} />
        </svg>
      );

    case 'mysql':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6.2" rx="7" ry="2.7" stroke={ACCENT} strokeWidth="1.65" fill={ACCENT_FILL} />
          <path d="M5 6.2v11.6c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7V6.2" stroke={ACCENT} strokeWidth="1.65" />
          <path d="M5 12c0 1.5 3.1 2.7 7 2.7s7-1.2 7-2.7" stroke={SOFT_WHITE} strokeWidth="1.5" />
        </svg>
      );

    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="1.8" fill={ACCENT} />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke={ACCENT} strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke={ACCENT} strokeWidth="1.4" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke={ACCENT} strokeWidth="1.4" transform="rotate(120 12 12)" />
        </svg>
      );

    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.8" stroke={ACCENT} strokeWidth="1.65" fill={ACCENT_FILL} />
          <path d="M8.8 16V8.5l7.7 9.7" stroke={SOFT_WHITE} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.2 8.5v4.6" stroke={SOFT_WHITE} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="2.8" fill={ACCENT_FILL} stroke={ACCENT} strokeWidth="1.65" />
          <path d="M7 11.2h4.8M9.4 11.2v6.6" stroke={SOFT_WHITE} strokeWidth="1.75" strokeLinecap="round" />
          <path
            d="M17.2 12.2c-.5-.6-1.2-.9-2-.9-1.1 0-1.9.6-1.9 1.5 0 2 3.9 1.2 3.9 3.3 0 1-.9 1.7-2.1 1.7-1 0-1.8-.4-2.3-1"
            stroke={ACCENT}
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M13.5 3L4.5 12l2.8 2.8L19 3h-5.5Z" fill={ACCENT_FILL} stroke={ACCENT} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M13.5 11.2L9 15.7l4.5 4.5H19l-4.5-4.5L19 11.2h-5.5Z" fill={ACCENT_FILL} stroke={SOFT_WHITE} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M11.8 3.5c-3 0-2.8 1.3-2.8 1.3v2h3v.8H7.2S4.5 7.3 4.5 11c0 3.7 2.4 3.6 2.4 3.6h1.4v-1.8s-.1-2.4 2.4-2.4h3.9s2.2 0 2.2-2.2V5.6s.3-2.1-5-2.1Z"
            stroke={ACCENT}
            strokeWidth="1.55"
            fill={ACCENT_FILL}
          />
          <path
            d="M12.2 20.5c3 0 2.8-1.3 2.8-1.3v-2h-3v-.8h4.8s2.7.3 2.7-3.4c0-3.7-2.4-3.6-2.4-3.6h-1.4v1.8s.1 2.4-2.4 2.4H9.4s-2.2 0-2.2 2.2v2.6s-.3 2.1 5 2.1Z"
            stroke={SOFT_WHITE}
            strokeWidth="1.55"
            fill={ACCENT_FILL}
          />
        </svg>
      );

    case 'go':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M10.5 9.2a3.8 3.8 0 1 0 0 5.6h-2.3"
            stroke={ACCENT}
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="16.5" cy="12" r="3.4" stroke={ACCENT} strokeWidth="1.85" />
          <path d="M2.5 10.5h3M2 13h2.5" stroke={SOFT_WHITE} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );

    case 'cpp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.8L19.8 7.3V16.7L12 21.2L4.2 16.7V7.3L12 2.8Z"
            stroke={ACCENT}
            strokeWidth="1.65"
            fill={ACCENT_FILL}
          />
          <path d="M11 9.8a2.7 2.7 0 1 0 0 4.4M14 12h2.4M15.2 10.8v2.4M17.4 12h2.2M18.5 10.9v2.2" stroke={SOFT_WHITE} strokeWidth="1.45" strokeLinecap="round" />
        </svg>
      );

    case 'docker':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="6" y="8" width="2.6" height="2.4" stroke={ACCENT} strokeWidth="1.4" />
          <rect x="9.5" y="8" width="2.6" height="2.4" stroke={ACCENT} strokeWidth="1.4" />
          <rect x="13" y="8" width="2.6" height="2.4" stroke={ACCENT} strokeWidth="1.4" />
          <rect x="9.5" y="4.8" width="2.6" height="2.4" stroke={ACCENT} strokeWidth="1.4" />
          <path
            d="M3.5 12.2h14.2c1.2 0 2.5-.6 3.1-1.6.5 1.8-.4 4.2-2 5.6-1.8 1.5-4.3 2.3-7.6 2.3-4.6 0-7.7-2.2-7.7-6.3Z"
            stroke={ACCENT}
            strokeWidth="1.65"
            fill={ACCENT_FILL}
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'jenkins':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="11.5" r="7.5" stroke={ACCENT} strokeWidth="1.65" fill={ACCENT_FILL} />
          <path d="M9 10.5h6M10 14l2 1.8 2-1.8" stroke={SOFT_WHITE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.5 18.2l2.5-1.4 2.5 1.4-2.5 1.4-2.5-1.4Z" fill={ACCENT} />
        </svg>
      );

    case 'kubernetes':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.8l7 3.4 1.8 7.6-4.8 6.1H8L3.2 13.8 5 6.2 12 2.8Z"
            stroke={ACCENT}
            strokeWidth="1.6"
            fill={ACCENT_FILL}
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.8" stroke={SOFT_WHITE} strokeWidth="1.5" />
          <path d="M12 5.2v4M12 14.8v4M6.2 8.7l3.4 1.9M14.4 13.4l3.4 1.9M17.8 8.7l-3.4 1.9M9.6 13.4l-3.4 1.9" stroke={SOFT_WHITE} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );

    case 'gcp':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7.5 17.5h9.4a3.6 3.6 0 0 0 .5-7.16A5.2 5.2 0 0 0 7.4 9.1 3.6 3.6 0 0 0 7.5 17.5Z"
            stroke={ACCENT}
            strokeWidth="1.65"
            fill={ACCENT_FILL}
          />
          <path d="M9.5 17.5h5" stroke={SOFT_WHITE} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" stroke={ACCENT} strokeWidth="1.75" />
          <path d="M9 12h6M12 9v6" stroke={ACCENT} strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
  }
}
