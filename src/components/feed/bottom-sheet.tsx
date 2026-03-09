"use client";

import { useRef, useState, useCallback, type ReactNode } from "react";

interface BottomSheetProps {
  children: ReactNode;
}

export function BottomSheet({ children }: BottomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(200);
  const dragRef = useRef({ startY: 0, startHeight: 0 });

  const onDragStart = useCallback((clientY: number) => {
    dragRef.current = { startY: clientY, startHeight: height };
  }, [height]);

  const onDragMove = useCallback((clientY: number) => {
    const delta = dragRef.current.startY - clientY;
    const newHeight = Math.max(100, Math.min(window.innerHeight * 0.8, dragRef.current.startHeight + delta));
    setHeight(newHeight);
  }, []);

  return (
    <div
      ref={sheetRef}
      className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t rounded-t-3xl shadow-[0_-4px_30px_rgba(0,0,0,0.1)] z-[1000] flex flex-col md:hidden"
      style={{ height }}
    >
      <div
        className="flex justify-center py-3 cursor-grab active:cursor-grabbing touch-none"
        onTouchStart={(e) => onDragStart(e.touches[0].clientY)}
        onTouchMove={(e) => onDragMove(e.touches[0].clientY)}
        onMouseDown={(e) => {
          onDragStart(e.clientY);
          const onMove = (ev: MouseEvent) => onDragMove(ev.clientY);
          const onUp = () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseup", onUp); };
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onUp);
        }}
      >
        <div className="w-10 h-1.5 rounded-full bg-muted-foreground/25" />
      </div>
      <div className="flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
