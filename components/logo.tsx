import Link from "next/link";
import { cn } from "@/lib/utils";
import { Sprout } from "lucide-react";

const Logo = ({ className }: { className?: string }) => {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-3 text-xl font-bold font-headline text-foreground",
        className
      )}
    >
      <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Sprout className="h-6 w-6" />
      </div>

      <div className="flex flex-col">
        <p className="leading-tight">KISANGO</p>
        <p className="text-xs font-medium text-muted-foreground leading-tight">
          India's #1 Agri & Labour Platform
        </p>
      </div>
    </Link>
  );
};

export default Logo;
