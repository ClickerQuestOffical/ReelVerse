export function Avatar({ url, username, size = 'md', className = '' }: {
  url: string | null | undefined;
  username?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizeClass = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
    xl: 'w-20 h-20 text-2xl',
  }[size];

  const initial = username?.[0]?.toUpperCase() || '?';

  if (url) {
    return (
      <img
        src={url}
        alt={username || 'avatar'}
        className={`${sizeClass} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    );
  }

  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white flex-shrink-0 ${className}`}>
      {initial}
    </div>
  );
}
