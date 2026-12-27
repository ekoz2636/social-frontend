import { Link } from 'react-router';
import '@/components/LinkButton.css';

export function LinkButton({ to, text }: { to: string; text: string }) {
  return (
    <div className="button">
      <Link className="button__wrapper" to={to}>
        <span className="button__label">{text}</span>
      </Link>
    </div>
  );
}
