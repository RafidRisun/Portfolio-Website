import { useEffect, useRef, useState, type Ref } from "react";
import { FiChevronDown, FiChevronUp, FiDownload, FiX } from "react-icons/fi";
import { AboutContent, aboutSections } from "./about-content";
import { cvUrl } from "../profile";
import styles from "./about-mirror.module.css";

export function AboutMirror({ ref, onExit, onClose }: {
  ref: Ref<HTMLDialogElement>;
  onExit: () => void;
  onClose: () => void;
}) {
  const content = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState<"down" | "up" | null>(null);

  useEffect(() => {
    const region = content.current!;
    function update() {
      const end = region.scrollHeight - region.clientHeight;
      setDirection(end <= 1 ? null : region.scrollTop >= end - 1 ? "up" : "down");
      const sections = Array.from(region.children) as HTMLElement[];
      setCurrent(sections.filter(section => section.offsetTop <= region.scrollTop + 12).length - 1);
    }
    const observer = new ResizeObserver(update);
    observer.observe(region);
    region.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      region.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <dialog className={styles.view} ref={ref} aria-label="About Me" onClose={onClose}
      onCancel={event => { event.preventDefault(); onExit(); }}
      onClick={event => { if (event.target === event.currentTarget) onExit(); }}>
      <button className={styles.close} onClick={onExit} aria-label="Close About Me and go back to room">
        Back to room <FiX aria-hidden />
      </button>
      <div className={styles.glass}>
        <h2>About me</h2>
        <nav className={styles.chapters} aria-label="About Me sections">
          {aboutSections.map((label, index) => (
            <button key={label} aria-current={current === index ? "location" : undefined} onClick={() => {
              const region = content.current!;
              region.scrollTop = (region.children[index] as HTMLElement).offsetTop;
            }}>{label}</button>
          ))}
        </nav>
        <div ref={content} className={styles.content} role="region" aria-label="Bio and skills" tabIndex={0}>
          <AboutContent />
        </div>
        <div className={styles.actions}>
          <a href={cvUrl} download><FiDownload aria-hidden /> Download CV</a>
          {direction && (
            <button aria-label={direction === "down" ? "Scroll down" : "Back to bio"}
              onClick={() => {
                const region = content.current!;
                region.scrollTop = direction === "up" ? 0 : region.scrollTop + region.clientHeight * 0.9;
              }}>
              {direction === "down" ? <FiChevronDown aria-hidden /> : <FiChevronUp aria-hidden />}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
