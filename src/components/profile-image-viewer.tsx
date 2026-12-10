"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@lib/utils";

type ZoomGeometry = {
  size: number;
  from: string;
};

function getZoomGeometry(trigger: HTMLElement): ZoomGeometry {
  const rect = trigger.getBoundingClientRect();
  const size = Math.min(
    window.innerWidth * 0.9,
    window.innerHeight * 0.75,
    480,
  );
  const offsetX = rect.left + rect.width / 2 - window.innerWidth / 2;
  const offsetY = rect.top + rect.height / 2 - window.innerHeight / 2;
  const scale = rect.width / size;

  return {
    size,
    from: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
  };
}

type ProfileImageViewerProps = {
  src: string | undefined;
  name: string;
  children: React.ReactNode;
  className?: string;
};

export function ProfileImageViewer({
  src,
  name,
  children,
  className,
}: ProfileImageViewerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [geometry, setGeometry] = useState<ZoomGeometry | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  if (!src) return children;

  function open() {
    if (!triggerRef.current) return;
    setGeometry(getZoomGeometry(triggerRef.current));
    setIsOpen(true);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && triggerRef.current) {
      setGeometry(getZoomGeometry(triggerRef.current));
    }
    setIsOpen(nextOpen);
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-label={`View ${name}'s photo`}
        className={cn(
          "shrink-0 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          className,
        )}
      >
        {children}
      </button>
      <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/85 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
          <DialogPrimitive.Popup
            style={
              geometry
                ? ({
                    "--zoom-size": `${geometry.size}px`,
                    "--zoom-from": geometry.from,
                  } as React.CSSProperties)
                : undefined
            }
            className="fixed inset-0 z-50 m-auto size-(--zoom-size) overflow-hidden rounded-none outline-none transition-[transform,border-radius] duration-300 ease-out data-ending-style:rounded-[50%] data-ending-style:[transform:var(--zoom-from)] data-starting-style:rounded-[50%] data-starting-style:[transform:var(--zoom-from)] motion-reduce:transition-none"
          >
            <DialogPrimitive.Title className="sr-only">
              {name}
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              aria-label="Close photo"
              className="block size-full cursor-zoom-out outline-none"
            >
              <img
                src={src}
                alt={`${name}'s profile photo`}
                className="size-full object-cover"
              />
            </DialogPrimitive.Close>
          </DialogPrimitive.Popup>
          {isOpen && (
            <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-3 text-white">
              <p className="min-w-0 truncate font-medium">{name}</p>
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                aria-label="Close photo"
                className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/50"
              >
                <XIcon className="size-5" />
              </button>
            </div>
          )}
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
