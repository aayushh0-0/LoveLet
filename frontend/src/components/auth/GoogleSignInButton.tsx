import * as React from 'react';
import { useAuthStore, type PendingAuthIntent } from '../../stores/auth';

interface GoogleSignInButtonProps {
  intent?: PendingAuthIntent;
  label?: string;
  className?: string;
}

const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  intent,
  label = 'Continue with Google',
  className = '',
}) => {
  const status = useAuthStore((state) => state.status);
  const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
  const isLoading = status === 'loading';

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={() => void signInWithGoogle(intent)}
      className={`btn-google-forest w-full max-w-[318px] min-h-[48px] rounded-full px-6 py-2.5 inline-flex items-center justify-center gap-3 font-label text-[15px] font-semibold tracking-wide cursor-pointer disabled:opacity-80 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF2E1] ${className}`.trim()}
    >
      {isLoading ? (
        <span
          className="h-4 w-4 rounded-full border-2 border-[#FFF6D0]/30 border-t-[#FFF6D0] animate-spin shrink-0"
          aria-hidden="true"
        />
      ) : (
        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#FFF6D0"
            d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z"
          />
          <path
            fill="#FFF6D0"
            d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.8 8.1 22 12 22z"
          />
          <path
            fill="#FFF6D0"
            d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.3-2.6z"
          />
          <path
            fill="#FFF6D0"
            d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 3 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.3 2.6C7.1 7.8 9.3 6 12 6z"
          />
        </svg>
      )}
      <span>{isLoading ? 'Connecting to Google...' : label}</span>
    </button>
  );
};

export default GoogleSignInButton;
