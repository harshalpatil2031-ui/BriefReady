import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold tracking-[-0.01em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 cursor-pointer active:scale-[0.98]",
  {
    variants: {
      variant: {
        default: "btn-luminous",
        secondary:
          "bg-white/[0.1] text-foreground border border-white/15 backdrop-blur-md hover:bg-white/[0.16] hover:border-white/25",
        outline:
          "border border-white/16 bg-white/[0.04] text-foreground backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-white/[0.1] hover:border-white/28 hover:-translate-y-0.5",
        ghost:
          "text-muted-foreground hover:bg-white/[0.08] hover:text-foreground",
        destructive:
          "bg-missing-text text-[#09090b] hover:brightness-110",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8.5 px-3.5 text-xs",
        lg: "h-12 px-7 text-[15px]",
        icon: "h-9 w-9 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
