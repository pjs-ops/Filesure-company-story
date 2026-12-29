export type SceneKind =
  | 'incorporation'
  | 'allotment'
  | 'loan'
  | 'missing'
  | 'revised'
  | 'crores'
  | 'anomaly'
  | 'peak'
  | 'standard';

export function JourneySceneIllustration({ kind }: { kind: SceneKind }) {
  switch (kind) {
    case 'incorporation':
      // Architectural foundation / corporate seal
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <rect x="10" y="28" width="44" height="6" rx="1" fill="#E2DDD3" />
          <path d="M16 28V16L32 8L48 16V28" stroke="#202D35" strokeWidth="1.6" fill="none" />
          <line x1="24" y1="28" x2="24" y2="18" stroke="#47766F" strokeWidth="1.6" />
          <line x1="32" y1="28" x2="32" y2="14" stroke="#47766F" strokeWidth="1.6" />
          <line x1="40" y1="28" x2="40" y2="18" stroke="#47766F" strokeWidth="1.6" />
          <circle cx="32" cy="8" r="2.2" fill="#B98761" />
        </svg>
      );
    case 'allotment':
      // Share certificate / equity expansion
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <rect x="12" y="10" width="32" height="24" rx="2" stroke="#202D35" strokeWidth="1.5" fill="#FCFBF8" />
          <line x1="18" y1="17" x2="34" y2="17" stroke="#47766F" strokeWidth="1.6" />
          <line x1="18" y1="22" x2="29" y2="22" stroke="#C8C1B4" strokeWidth="1.4" />
          <circle cx="46" cy="27" r="8" fill="#B98761" fillOpacity="0.18" stroke="#B98761" strokeWidth="1.5" />
          <path d="M46 23V31M42 27H50" stroke="#7D5333" strokeWidth="1.5" />
        </svg>
      );
    case 'loan':
      // Reversed chronology arrows / debt ledger
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <path d="M14 16H46M46 16L41 11M46 16L41 21" stroke="#202D35" strokeWidth="1.5" fill="none" />
          <path d="M50 28H18M18 28L23 23M18 28L23 33" stroke="#B98761" strokeWidth="1.6" fill="none" />
          <circle cx="32" cy="22" r="2.2" fill="#B98761" />
        </svg>
      );
    case 'missing':
      // Dotted gap / missing document outline
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <rect
            x="18"
            y="8"
            width="28"
            height="28"
            rx="2"
            stroke="#B98761"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            fill="none"
          />
          <circle cx="26" cy="22" r="2" fill="#47766F" />
          <circle cx="38" cy="22" r="2" fill="#202D35" />
          <path d="M29 22H35" stroke="#5C6970" strokeWidth="1.4" />
        </svg>
      );
    case 'revised':
      // Layered / amended ledger pages
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <rect x="14" y="12" width="26" height="24" rx="2" stroke="#9AA3A8" strokeWidth="1.3" fill="#F6F4EF" />
          <rect x="22" y="8" width="26" height="24" rx="2" stroke="#47766F" strokeWidth="1.6" fill="#FCFBF8" />
          <path d="M28 20L32 24L41 15" stroke="#47766F" strokeWidth="1.8" fill="none" />
        </svg>
      );
    case 'crores':
      // Ascending milestone steps
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <rect x="12" y="26" width="8" height="10" rx="1" fill="#47766F" fillOpacity="0.4" />
          <rect x="24" y="20" width="8" height="16" rx="1" fill="#47766F" fillOpacity="0.7" />
          <rect x="36" y="12" width="8" height="24" rx="1" fill="#47766F" />
          <path d="M48 16L53 11L53 18" stroke="#B98761" strokeWidth="1.6" fill="none" />
        </svg>
      );
    case 'anomaly':
      // Magnifier over scale discrepancy
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <circle cx="29" cy="20" r="10" stroke="#B98761" strokeWidth="1.7" fill="#B98761" fillOpacity="0.1" />
          <line x1="36.5" y1="27.5" x2="45" y2="36" stroke="#202D35" strokeWidth="2" strokeLinecap="round" />
          <line x1="29" y1="15" x2="29" y2="21" stroke="#7D5333" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="29" cy="24.5" r="1.1" fill="#7D5333" />
        </svg>
      );
    case 'peak':
      // Peak trajectory crest
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <path d="M10 34L24 24L35 28L52 11" stroke="#47766F" strokeWidth="2" fill="none" />
          <circle cx="52" cy="11" r="3" fill="#47766F" />
          <line x1="10" y1="36" x2="54" y2="36" stroke="#D5CFC3" strokeWidth="1.2" />
        </svg>
      );
    default:
      // Clean ledger bar
      return (
        <svg viewBox="0 0 64 44" className="h-9 w-13 shrink-0" aria-hidden="true">
          <line x1="14" y1="16" x2="50" y2="16" stroke="#47766F" strokeWidth="1.6" />
          <line x1="14" y1="23" x2="42" y2="23" stroke="#C8C1B4" strokeWidth="1.5" />
          <line x1="14" y1="30" x2="34" y2="30" stroke="#C8C1B4" strokeWidth="1.5" />
        </svg>
      );
  }
}
