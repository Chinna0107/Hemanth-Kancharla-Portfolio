import { useEffect, useRef, useState } from "react";
import "./CustomCursor.css";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], .skill-item, .info-card, .project-card, .slider-btn, .close-modal';
const INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine) and (hover: hover)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    updateEnabled();
    finePointer.addEventListener("change", updateEnabled);
    reducedMotion.addEventListener("change", updateEnabled);

    return () => {
      finePointer.removeEventListener("change", updateEnabled);
      reducedMotion.removeEventListener("change", updateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("custom-cursor-active");
      return;
    }

    document.body.classList.add("custom-cursor-active");

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    const mouse = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let isVisible = false;
    let rafId = null;

    const setVisibility = (visible) => {
      isVisible = visible;
      dot.classList.toggle("is-visible", visible);
      ring.classList.toggle("is-visible", visible);
    };

    const setStateClasses = (target) => {
      if (!(target instanceof Element)) return;
      const isInput = Boolean(target.closest(INPUT_SELECTOR));
      const isInteractive = !isInput && Boolean(target.closest(INTERACTIVE_SELECTOR));

      dot.classList.toggle("is-hovering", isInteractive);
      ring.classList.toggle("is-hovering", isInteractive);
      dot.classList.toggle("is-input", isInput);
      ring.classList.toggle("is-input", isInput);
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!isVisible) {
        ringPos.x = mouse.x;
        ringPos.y = mouse.y;
        setVisibility(true);
      }

      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0)`;
      setStateClasses(e.target);
    };

    const handleMouseDown = () => {
      dot.classList.add("is-pressed");
      ring.classList.add("is-pressed");
    };

    const handleMouseUp = () => {
      dot.classList.remove("is-pressed");
      ring.classList.remove("is-pressed");
    };

    const handleMouseLeave = () => setVisibility(false);
    const handleMouseEnter = () => setVisibility(true);

    const animate = () => {
      const ease = 0.16;
      ringPos.x += (mouse.x - ringPos.x) * ease;
      ringPos.y += (mouse.y - ringPos.y) * ease;

      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);
    document.documentElement.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.documentElement.removeEventListener("mouseleave", handleMouseLeave);
      document.documentElement.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="custom-cursor-root" aria-hidden="true">
      <div ref={ringRef} className="custom-cursor-ring" />
      <div ref={dotRef} className="custom-cursor-dot" />
    </div>
  );
}
