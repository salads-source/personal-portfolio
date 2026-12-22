import { profile } from "@/lib/content";

export function Wordmark() {
  return (
    <a className="wordmark" href="#hero" aria-label={`${profile.name} home`}>
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
        <path d="M1 13C2 5 8 1 15 1s13 4 14 12h-7.5a6.9 6.9 0 0 0-13 0ZM1 17h7.5a6.9 6.9 0 0 0 13 0H29c-.3 3.1-1.5 5.8-3.4 8L32 31h-9.8l-2.1-2A14 14 0 0 1 1 17Z"/>
      </svg>
      <span>{profile.name}</span>
    </a>
  );
}
