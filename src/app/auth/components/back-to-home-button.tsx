import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { buttonVariants } from "@components/ui/button";

export function BackToHomeButton() {
  return (
    <Link
      href="/"
      className={buttonVariants({
        variant: "ghost",
        size: "sm",
        className: "group/back w-full text-muted-foreground",
      })}
    >
      <ArrowLeftIcon className="transition-transform duration-200 group-hover/back:-translate-x-0.5" />
      Back to home
    </Link>
  );
}
