import React from 'react';
import { UserRound } from 'lucide-react';

export default function UserAvatar({
  displayName = 'User',
  avatarUrl = null,
  isGuest = false,
  size = 'md',
  active = false,
}) {
  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7 text-[11px]'
      : size === 'sm'
      ? 'w-9 h-9 text-xs'
      : size === 'lg'
      ? 'w-20 h-20 text-2xl'
      : 'w-12 h-12 text-base';

  const initials = (displayName || 'U')
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={displayName}
        className={`${sizeClass} rounded-full object-cover border shrink-0 ${
          active
            ? 'border-emerald-400 ring-2 ring-emerald-500/40'
            : 'border-slate-700'
        }`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full border flex items-center justify-center font-bold uppercase shrink-0 ${
        active
          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
          : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
      }`}
    >
      {isGuest && !displayName?.trim() ? (
        <UserRound className="w-4 h-4" />
      ) : (
        initials || 'U'
      )}
    </div>
  );
}
