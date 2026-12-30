import * as React from 'react';

interface PauseMotionButtonProps {
  paused: boolean;
  onToggle: () => void;
}

const PauseMotionButton: React.FC<PauseMotionButtonProps> = ({ paused, onToggle }) => (
  <button
    type="button"
    className="template-secondary-btn template-pause-motion"
    onClick={onToggle}
    aria-pressed={paused}
  >
    {paused ? 'Resume motion' : 'Pause motion'}
  </button>
);

export default PauseMotionButton;
