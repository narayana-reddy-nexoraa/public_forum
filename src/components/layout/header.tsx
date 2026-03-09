import Link from "next/link";
import { AlertTriangle, TrendingUp, Plus } from "lucide-react";

export function Header() {
  return (
    <header className="h-14 border-b bg-background/80 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 z-[1001] relative">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
          <AlertTriangle className="h-4 w-4 text-primary" />
        </div>
        <span className="font-bold text-lg tracking-tight">NagaraSetu</span>
      </Link>
      <nav className="flex items-center gap-2">
        <Link
          href="/trending"
          className="hidden sm:flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg hover:bg-accent transition-all"
        >
          <TrendingUp className="h-4 w-4" />
          Trending
        </Link>
        <Link
          href="/report"
          className="flex items-center gap-1.5 text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-all shadow-sm hover:shadow-md"
        >
          <Plus className="h-4 w-4" />
          Report Issue
        </Link>
      </nav>
    </header>
  );
}
