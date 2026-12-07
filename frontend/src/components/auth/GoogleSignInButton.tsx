import * as React from 'react';
import Button from '../ui/Button';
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
    <Button
      type="button"
      variant="primary"
      size="md"
      disabled={isLoading}
      onClick={() => void signInWithGoogle(intent)}
      className={`gap-3 w-full ${className}`.trim()}
    >
      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#FFF8E8"
          d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.3z"
        />
        <path
          fill="#F5E9D5"
          d="M12 22c2.7 0 5-0.9 6.6-2.5l-3.4-2.5c-.9.6-2.1 1-3.2 1-2.5 0-4.6-1.7-5.3-4H3.2v2.6C4.9 19.9 8.2 22 12 22z"
        />
        <path
          fill="#D8E3D1"
          d="M6.7 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.2C2.4 8.8 2 10.4 2 12s.4 3.2 1.2 4.6L6.7 14z"
        />
        <path
          fill="#C9A86A"
          d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 3.1 14.7 2 12 2 8.2 2 4.9 4.1 3.2 7.4L6.7 10C7.4 7.7 9.5 6 12 6z"
        />
      </svg>
      <span>{isLoading ? 'Connecting to Google...' : label}</span>
    </Button>
  );
};

export default GoogleSignInButton;
