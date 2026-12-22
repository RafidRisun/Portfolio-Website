import { useEffect, useRef, useState } from "react";
import { AboutContent, aboutSections } from "./about-content";
import { SectionDialog, type SectionProps } from "./section-dialog";
import styles from "./about-mirror.module.css";

export function AboutMirror(props: SectionProps) {
  const content = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const region = content.current!;
    const sections = Array.from(region.children) as HTMLElement[];
    function update() {
      const index = sections.findLastIndex(section => section.offsetTop <= region.scrollTop + 12);
      setCurrent(Math.max(0, index));
    }
    const observer = new ResizeObserver(update);
    observer.observe(region);
    region.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      region.removeEventListener("scroll", update);
    };
  }, []);

  const chapters = (
    <nav className={styles.chapters} aria-label="About Me sections">
      {aboutSections.map((label, index) => (
        <button key={label} aria-current={current === index ? "location" : undefined} onClick={() => {
          const region = content.current!;
          region.scrollTop = (region.children[index] as HTMLElement).offsetTop;
        }}>{label}</button>
      ))}
    </nav>
  );

  return (
    <SectionDialog {...props} section="About Me" tools={chapters}>
      <div ref={content} className={styles.content} role="region" aria-label="Bio and skills" tabIndex={0}>
        <AboutContent />
      </div>
    </SectionDialog>
  );
}
