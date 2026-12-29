import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactElement } from "react";
import { cn } from "../../lib/utils";

const styles = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-10 px-4 py-2",
        sm: "min-h-8 px-3",
        lg: "min-h-12 px-6",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = VariantProps<typeof styles> &
  (
    | ({ asChild?: false } & ComponentProps<"button">)
    | { asChild: true; children: ReactElement; className?: string }
  );

export function Button({
  variant,
  size,
  className,
  asChild,
  ...props
}: ButtonProps) {
  const classes = cn(styles({ variant, size }), className);
  if (asChild) return <Slot className={classes}>{props.children}</Slot>;
  return (
    <button data-slot="button" type="button" className={classes} {...props} />
  );
}
