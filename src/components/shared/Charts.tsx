import { cn } from '@/lib/utils';

interface MiniBarsProps {
  data:   number[];
  color?: string;
  height?: number;
  className?: string;
}

export function MiniBars({ data, color = '#1A6B52', height = 90, className }: MiniBarsProps) {
  const max = Math.max(...data, 1);
  return (
    <div className={cn('flex items-end gap-1.5', className)} style={{ height }}>
      {data.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-[4px] opacity-85 transition-all"
          style={{
            background: color,
            height: `${Math.max(8, (v / max) * 100)}%`,
          }}
        />
      ))}
    </div>
  );
}

interface ProgressBarProps {
  value:   number;   // 0-100
  color?:  string;
  height?: number;
  className?: string;
}

export function ProgressBar({ value, color = '#1A6B52', height = 7, className }: ProgressBarProps) {
  return (
    <div className={cn('w-full rounded-full overflow-hidden bg-green-50', className)}
         style={{ height }}>
      <div className="h-full rounded-full transition-all duration-500"
           style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}
