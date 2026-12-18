import { Rocket } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-[9px] bg-text text-white">
            <Rocket size={18} strokeWidth={1.8} />
          </span>
          <span className="font-display text-lg font-semibold">
            Launch explorer
          </span>
        </div>
      </div>
    </header>
  );
}
