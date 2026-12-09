import * as React from 'react';
import { Link } from 'react-router-dom';

interface LocalDraftLinkProps {
  to?: string;
  label?: string;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

const LocalDraftLink: React.FC<LocalDraftLinkProps> = ({
  to = '/create',
  label = 'Continue drafting locally on /create without signing in →',
  className = '',
  onClick,
}) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`vintage-underline-link mt-4 inline-block font-lora italic text-[13.5px] sm:text-[14px] text-[#3C3325]/90 hover:text-[#76242B] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B] rounded-sm px-1.5 py-0.5 ${className}`.trim()}
    >
      {label}
    </Link>
  );
};

export default LocalDraftLink;
