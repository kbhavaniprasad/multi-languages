/**
 * SkeletonLoader.jsx
 * Animated skeleton loading placeholder for message lists.
 */

import { clsx } from 'clsx';

const shimmer = `
  relative overflow-hidden
  before:absolute before:inset-0
  before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent
  before:animate-[shimmer_1.5s_ease-in-out_infinite]
  before:translate-x-[-100%]
`;

// Add shimmer keyframe to global CSS (done in index.css)
const SkeletonLine = ({ width = 'w-full', height = 'h-3' }) => (
  <div
    className={clsx(
      'rounded-full bg-white/5',
      width,
      height,
      shimmer
    )}
  />
);

const MessageSkeleton = ({ isUser = false }) => (
  <div
    className={clsx(
      'flex gap-3 px-4 py-3',
      isUser ? 'flex-row-reverse' : 'flex-row'
    )}
  >
    {/* Avatar */}
    <div className="w-8 h-8 rounded-full bg-white/5 flex-shrink-0 animate-pulse" />

    {/* Bubble */}
    <div
      className={clsx(
        'flex flex-col gap-2 max-w-xs',
        isUser ? 'items-end' : 'items-start'
      )}
    >
      <div className="glass-card rounded-2xl px-4 py-3 space-y-2 w-64">
        <SkeletonLine width="w-full" height="h-3" />
        <SkeletonLine width="w-4/5" height="h-3" />
        {!isUser && <SkeletonLine width="w-3/5" height="h-3" />}
      </div>
      <SkeletonLine width="w-16" height="h-2" />
    </div>
  </div>
);

const SkeletonLoader = ({ count = 3 }) => (
  <div className="animate-fade-in">
    {Array.from({ length: count }).map((_, i) => (
      <MessageSkeleton key={i} isUser={i % 2 === 1} />
    ))}
  </div>
);

export { SkeletonLoader, MessageSkeleton, SkeletonLine };
export default SkeletonLoader;
