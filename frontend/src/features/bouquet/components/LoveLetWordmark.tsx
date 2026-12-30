import { Link } from 'react-router-dom';

interface LoveLetWordmarkProps {
  to?: string;
}

export default function LoveLetWordmark({ to = '/' }: LoveLetWordmarkProps) {
  return (
    <Link to={to} className="maker-wordmark" aria-label="LoveLet">
      LoveLet
    </Link>
  );
}
