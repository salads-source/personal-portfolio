"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { drawProject, type Visual } from "./project-art";

type DiagramProps = {
  type: Visual;
  running: boolean;
  position: number;
  onPosition?: (value: number) => void;
};

export function ProjectDiagram({ type, running, position, onPosition }: DiagramProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const time = useRef(0);
  const value = useRef(position);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    value.current = position;
    const ctx = canvas.current?.getContext("2d");
    if (ctx) drawProject(ctx, type, resolvedTheme === "dark", time.current, position);
  }, [position, type, resolvedTheme]);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;

    let frame = 0;
    let last = 0;
    const paint = () => drawProject(ctx, type, resolvedTheme === "dark", time.current, value.current);
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      element.width = Math.round(element.clientWidth * ratio);
      element.height = Math.round(element.clientHeight * ratio);
      paint();
    };
    const animate = (now: number) => {
      if (now - last >= 1000 / 30) {
        time.current += Math.min(now - last, 66) / 1000;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(animate);
    };
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (running && entry.isIntersecting) frame = requestAnimationFrame(animate);
    });
    const size = new ResizeObserver(resize);
    size.observe(element);
    visibility.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
    };
  }, [type, running, resolvedTheme]);

  function setFromPointer(event: React.PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    onPosition?.(Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)));
  }

  return (
    <canvas
      className="project-art"
      ref={canvas}
      aria-hidden="true"
      onPointerDown={event => {
        if (!onPosition || !event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        if (event.pointerType === "touch") {
          touchStart.current = { x: event.clientX, y: event.clientY };
        } else {
          setFromPointer(event);
        }
      }}
      onPointerMove={event => {
        if (!onPosition || !event.isPrimary || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const start = touchStart.current;
        if (start) {
          // Leave vertical swipes to the browser before committing to a drag.
          const dx = Math.abs(event.clientX - start.x);
          const dy = Math.abs(event.clientY - start.y);
          if (Math.max(dx, dy) < 8) return;
          touchStart.current = null;
          if (dy >= dx) {
            event.currentTarget.releasePointerCapture(event.pointerId);
            return;
          }
        }
        setFromPointer(event);
      }}
      onPointerUp={event => {
        if (event.isPrimary && touchStart.current) {
          touchStart.current = null;
          setFromPointer(event);
        }
      }}
      onLostPointerCapture={event => {
        if (event.isPrimary) touchStart.current = null;
      }}
    />
  );
}
