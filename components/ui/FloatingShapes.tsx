import { cn } from "@/lib/utils";

interface FloatingShapesProps {
  variant?: "hero" | "section" | "contact";
  className?: string;
}

export function FloatingShapes({ variant = "section", className }: FloatingShapesProps) {
  if (variant === "hero") {
    return (
      <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
        <div className="animate-blob animate-float absolute -top-24 -left-20 h-72 w-72 bg-brand-blue/30 blur-3xl" />
        <div className="animate-blob animate-float-slow absolute top-10 right-[-6rem] h-96 w-96 bg-brand-purple/30 blur-3xl [animation-delay:-3s]" />
        <div className="animate-blob absolute bottom-[-6rem] left-1/3 h-80 w-80 bg-brand-blue/15 blur-3xl [animation-delay:-6s]" />
        <div className="absolute top-1/4 right-1/4 h-3 w-3 animate-float rounded-full bg-brand-blue-light/70 [animation-delay:-1s]" />
        <div className="absolute bottom-1/3 left-1/4 h-2 w-2 animate-float-slow rounded-full bg-brand-purple-light/80 [animation-delay:-2.5s]" />
        <div className="absolute top-1/2 left-[10%] h-4 w-4 animate-float rounded-full bg-brand-purple-light/50 [animation-delay:-4s]" />
      </div>
    );
  }

  if (variant === "contact") {
    return (
      <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
        <div className="animate-blob animate-float-slow absolute -top-16 right-[-4rem] h-72 w-72 bg-brand-blue/15 blur-3xl" />
        <div className="animate-blob animate-float absolute bottom-[-4rem] left-[-4rem] h-72 w-72 bg-brand-purple/20 blur-3xl [animation-delay:-3s]" />
      </div>
    );
  }

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      <div className="animate-blob animate-float absolute -top-10 right-[-5rem] h-64 w-64 bg-brand-purple/10 blur-3xl" />
      <div className="animate-blob animate-float-slow absolute bottom-[-5rem] left-[-5rem] h-64 w-64 bg-brand-blue/10 blur-3xl [animation-delay:-4s]" />
    </div>
  );
}
