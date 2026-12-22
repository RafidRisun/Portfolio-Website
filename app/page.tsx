"use client";

import "@fontsource-variable/dm-sans";
import { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiClock, FiDownload, FiMinus, FiMoon, FiPlus, FiRotateCcw, FiSun } from "react-icons/fi";
import type { mountRoom } from "./room/render";
import type { LightingMode } from "./room/lighting";
import { cvUrl } from "./profile";
import { PortfolioDialog } from "./components/portfolio-dialog";
import { sections, fallbackSections, type Section } from "./components/section-dialog";
import { Aquarium } from "./components/aquarium";
import { ProjectScreen } from "./components/project-screen";
import { ExperienceShelf } from "./components/experience-shelf";
import { AboutMirror } from "./components/about-mirror";
import { ContactPrinter } from "./components/contact-printer";
import styles from "./room.module.css";

export default function Home() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLElement>(null);
  const focusDialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<Pick<Touch, "clientX" | "clientY"> | null>(null);
  const view = useRef<ReturnType<typeof mountRoom> | null>(null);
  const [section, setSection] = useState<Section | null>(null);
  const [stillIndex, setStillIndex] = useState(0);
  const [night, setNight] = useState(false);
  const [feeding, setFeeding] = useState(false);
  const [lighting, setLighting] = useState<LightingMode>("auto");
  const [status, setStatus] = useState<"loading" | "ready" | "still">("loading");
  const focus = status === "ready" ? section : null;

  useEffect(() => {
    const dialog = focusDialog.current;
    if (!section || !dialog) return;
    if (status === "still") dialog.showModal();
    else view.current?.openView(section, dialog);
  }, [section, status]);

  useEffect(() => {
    let active = true;
    const element = canvas.current!;
    function showStill() {
      view.current?.dispose();
      view.current = null;
      setNight(false);
      setStatus("still");
    }
    element.addEventListener("webglcontextlost", showStill);
    import("./room/render").then(({ mountRoom }) => {
      if (!active) return;
      if (!element.getContext("webgl2", { alpha: true, powerPreference: "high-performance" })) {
        showStill();
        return;
      }
      view.current = mountRoom(element, labels.current!, () => setStatus("ready"), setSection, setNight, setFeeding);
    }).catch((error) => {
      console.warn("Could not start the 3D view", error);
      if (active) showStill();
    });
    return () => {
      active = false;
      element.removeEventListener("webglcontextlost", showStill);
      view.current?.dispose();
      view.current = null;
    };
  }, []);

  function changeLight(mode: LightingMode) {
    setLighting(mode);
    view.current?.setLighting(mode);
  }

  function turn(direction: -1 | 1) {
    if (status === "still") {
      setStillIndex(index => (index + direction + fallbackSections.length) % fallbackSections.length);
    } else {
      view.current?.turn(direction);
    }
  }

  const focusProps = {
    ref: focusDialog,
    onExit: () => {
      if (view.current) view.current.closeView();
      else focusDialog.current?.close();
    },
    onClose: () => {
      view.current?.resumeOrbit();
      setSection(null);
    },
  };

  return (
    <main className={styles.page} data-night={night} data-status={status} data-focused={!!section}>
      <canvas ref={canvas} className={styles.scene} role="img" tabIndex={status === "ready" ? 0 : -1}
        aria-label={status === "ready"
          ? "Rafid’s bedroom in 3D. Use left and right arrow keys to change sections, Tab to reach the green button, plus and minus to zoom, and Home to reset."
          : "Isometric view of Rafid’s bedroom, with his desk, aquarium, and bed."} />
      <nav ref={labels} className={styles.projections} aria-label="Explore the room">
        {sections.map(name => (
          <button key={name} className={styles.projection} aria-haspopup="dialog"
            onTouchStart={event => {
              touchStart.current = event.touches.length === 1 ? event.touches[0] : null;
            }}
            onTouchEnd={event => {
              // A swipe on the canvas can suppress the next synthetic click.
              // Only activate a tap that started and ended on this key.
              const from = touchStart.current;
              const to = event.changedTouches[0];
              touchStart.current = null;
              if (!from || Math.hypot(from.clientX - to.clientX, from.clientY - to.clientY) > 10) return;
              event.preventDefault();
              event.currentTarget.focus();
              event.currentTarget.click();
            }}
            onClick={() => setSection(name)} hidden>
            <span>{name}</span>
          </button>
        ))}
      </nav>
      {status !== "loading" && (
        <button className={styles.tankShortcut} aria-haspopup="dialog" onClick={() => setSection("Hobbies")}>
          {status === "ready" ? "Feed fish and see hobbies" : "See hobbies"}
        </button>
      )}
      {status !== "loading" && (
        <nav className={styles.turns} aria-label="Browse sections">
          <button aria-label={status === "still" ? "Previous section" : "Rotate left"} title="Previous section" onClick={() => turn(-1)}>
            <FiChevronLeft aria-hidden />
          </button>
          <button aria-label={status === "still" ? "Next section" : "Rotate right"} title="Next section" onClick={() => turn(1)}>
            <FiChevronRight aria-hidden />
          </button>
        </nav>
      )}
      {status === "still" && (
        <button className={`${styles.projection} ${styles.stillLabel}`} aria-haspopup="dialog"
          onClick={() => setSection(fallbackSections[stillIndex])}>
          <span aria-live="polite">{fallbackSections[stillIndex]}</span>
        </button>
      )}
      <header className={styles.header}>
        <h1 className={styles.identity}>Hi, I&apos;m Rafid</h1>
        <nav className={styles.nav} aria-label="CV and lighting">
          <a href={cvUrl} download><FiDownload aria-hidden /> Download CV</a>
          {status !== "still" && (
            <div className={styles.pill} role="group" aria-label="Room lighting">
              <button aria-label="Automatic lighting" title="Follow local time" aria-pressed={lighting === "auto"}
                onClick={() => changeLight("auto")} disabled={status !== "ready"}><FiClock /></button>
              <button aria-label="Day" title="Day" aria-pressed={lighting === "day"}
                onClick={() => changeLight("day")} disabled={status !== "ready"}><FiSun /></button>
              <button aria-label="Night" title="Night" aria-pressed={lighting === "night"}
                onClick={() => changeLight("night")} disabled={status !== "ready"}><FiMoon /></button>
            </div>
          )}
        </nav>
      </header>
      {status === "ready" && <footer className={styles.footer}>
        <div className={styles.hints} aria-hidden="true">
          <svg width="27" height="24" viewBox="0 0 27 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 7C4.4 7.9 2 9.7 2 12c0 3.1 5.2 5.6 11.5 5.6S25 15.1 25 12c0-2.3-2.5-4.2-6.4-5.1M10.5 14.3l3.3 3.4-3.3 3.2"/>
            <path d="M13.5 3v8"/>
          </svg>
          Drag to rotate
          <span className={styles.scroll}>
            <svg width="17" height="20" viewBox="0 0 17 22" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="2" y="1.5" width="13" height="19" rx="6.5"/>
              <path d="M8.5 6v3" strokeLinecap="round"/>
            </svg>
            Scroll to zoom
          </span>
        </div>
        <div className={styles.pill} role="group" aria-label="Camera controls">
          <button title="Zoom out" aria-label="Zoom out" onClick={() => view.current?.zoom(1 / 1.2)}><FiMinus /></button>
          <button title="Zoom in" aria-label="Zoom in" onClick={() => view.current?.zoom(1.2)}><FiPlus /></button>
          <span className={styles.divider} />
          <button title="Reset view" aria-label="Reset view" onClick={() => view.current?.reset()}><FiRotateCcw /></button>
        </div>
      </footer>}
      {section === "Projects" ? (
        <ProjectScreen {...focusProps} />
      ) : focus === "Experience" ? (
        <ExperienceShelf {...focusProps} onHighlight={i => view.current?.highlightBook(i)}
          onBook={(i, returned) => view.current?.focusBook(i, focusDialog.current!, returned)}
          onPage={page => view.current?.showShelf(page)} />
      ) : section === "About Me" ? (
        <AboutMirror {...focusProps} />
      ) : focus === "Contact" ? (
        <ContactPrinter {...focusProps} />
      ) : focus === "Hobbies" ? (
        <Aquarium {...focusProps} feeding={feeding} onFeed={() => view.current?.feedFish()} />
      ) : section && <PortfolioDialog {...focusProps} section={section} />}
    </main>
  );
}
