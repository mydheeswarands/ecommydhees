import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group shrink-0">
      <svg
        width="38"
        height="26"
        viewBox="0 0 40 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={light ? 'text-white' : 'text-charcoal group-hover:text-forest transition-colors'}
        aria-hidden="true"
      >
        <path
          d="M7 14V8C7 5.79086 8.79086 4 11 4H29C31.2091 4 33 5.79086 33 8V14"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M4 13C4 11.3431 5.34315 10 7 10C8.65685 10 10 11.3431 10 13V17H30V13C30 11.3431 31.3431 10 33 10C34.6569 10 36 11.3431 36 13V20C36 21.1046 35.1046 22 34 22H6C4.89543 22 4 21.1046 4 20V13Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M8 22V25M32 22V25" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
      <div className="leading-tight">
        <div
          className={`font-serif text-[20px] font-bold tracking-tight ${
            light ? 'text-white' : 'text-charcoal'
          }`}
        >
          WoodCraft
        </div>
        <div
          className={`text-[10.5px] font-medium tracking-[0.04em] -mt-0.5 ${
            light ? 'text-white/75' : 'text-charcoal-muted'
          }`}
        >
          Furniture
        </div>
      </div>
    </Link>
  );
}
