import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import clsx from 'clsx';

interface LoginPromptProps {
  title: string;
  className?: string;
  description: string;
}

function LoginPrompt({ title, className, description }: LoginPromptProps) {
  return (
    <div
      className={clsx(
        'flex h-full flex-col items-center justify-center space-y-6 p-4 text-center',
        className,
      )}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
        <User className="h-8 w-8 text-gray-400" />
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      <Link
        to="/login"
        className="inline-flex items-center gap-2 rounded-md bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
      >
        <User className="h-4 w-4" />
        로그인하기
      </Link>
    </div>
  );
}

export default LoginPrompt;
