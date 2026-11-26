import { fileUrl } from '../../lib/api';
import { cn } from './cn';
import { Icon } from './Icon';

export interface AvatarProps {
  src?: string | null;
  /** Used for alt text and initials when there is no image. */
  name?: string | null;
  /** Pixel size (default 32, like the Stitch header). */
  size?: number;
  className?: string;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0]![0], parts[parts.length - 1]![0]] : [parts[0]?.[0]];
  return letters.filter(Boolean).join('').toUpperCase();
}

/** Round avatar: image, else initials, else a person glyph (Stitch promptlar header). */
export function Avatar({ src, name, size = 32, className }: AvatarProps) {
  const box = { width: size, height: size };
  const url = fileUrl(src);
  if (url)
    // plain <img>: avatars come from arbitrary API/storage URLs
    return <img src={url} alt={name ?? ''} style={box} className={cn('rounded-full object-cover shrink-0', className)} />;
  const text = name ? initials(name) : '';
  return (
    <span
      style={box}
      role={name ? 'img' : undefined}
      aria-label={name ?? undefined}
      aria-hidden={name ? undefined : true}
      className={cn(
        'rounded-full shrink-0 overflow-hidden border border-[#d8d1c5] flex items-center justify-center bg-surface-container-highest',
        className,
      )}
    >
      {text ? (
        <span className="font-small-bold text-on-secondary-fixed" style={{ fontSize: Math.round(size * 0.4) }}>
          {text}
        </span>
      ) : (
        <Icon name="person" className="text-secondary" size={Math.round(size * 0.62)} />
      )}
    </span>
  );
}
