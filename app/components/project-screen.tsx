import { useLayoutEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowUpRight, FiAward, FiBookOpen, FiBriefcase, FiCalendar, FiCamera, FiChevronRight, FiCoffee, FiCompass,
  FiEdit3, FiEye, FiFilm, FiFolder, FiHeart, FiHome, FiImage, FiMapPin, FiMail,
  FiLayout, FiSearch, FiSmartphone, FiTool, FiTruck, FiTv } from "react-icons/fi";
import { projectFields, projects, type Project } from "../data";
import { SectionDialog, type SectionProps } from "./section-dialog";
import styles from "./project-screen.module.css";

const icons: Record<number, typeof FiFolder> = {
  9: FiTool, 10: FiSearch, 11: FiFilm, 12: FiBookOpen, 13: FiMail, 14: FiEye,
  15: FiCamera, 16: FiTv, 17: FiEdit3, 18: FiImage, 19: FiMapPin,
  20: FiLayout, 21: FiCoffee, 22: FiSmartphone,
  8: FiBriefcase, 7: FiCompass, 6: FiAward, 5: FiHeart,
  4: FiTruck, 3: FiCoffee, 2: FiHome, 1: FiCalendar,
};
const colors = ["#ffc16c", "#80c9ff", "#87dbab", "#ff94b5", "#b6a2ff", "#ff976c", "#5adaca", "#8da9ff"];

function Folder({ id }: { id: number }) {
  const Icon = icons[id] ?? FiFolder;
  return <span aria-hidden="true" className={styles.folder} style={{ color: colors[(id - 1) % colors.length] }}><Icon /></span>;
}

function ProjectLinks({ project }: { project: Project }) {
  const destinations = [
    [project.liveLabel ?? "Visit site", project.live], ["App Store", project.appstore],
    ["Video demo", project.video], ["GitHub", project.repo],
  ];
  return destinations.map(([title, url]) => url && (
    <a key={title} href={url} target="_blank" rel="noopener noreferrer">
      {title} <FiArrowUpRight aria-hidden />
    </a>
  ));
}

export function ProjectScreen(props: SectionProps) {
  const [selected, select] = useState<Project | null>(null);
  const [field, setField] = useState("All work");
  const files = useRef<HTMLDivElement>(null);
  const visible = projects.filter(project => field === "All work" || field === (project.field ?? "Software"));
  const back = useRef<HTMLButtonElement>(null);
  const lastFolder = useRef<HTMLButtonElement>(null);
  const scrollPosition = useRef(0);

  useLayoutEffect(() => {
    if (selected) {
      back.current?.focus({ preventScroll: true });
    } else if (files.current && lastFolder.current) {
      files.current.scrollTop = scrollPosition.current;
      lastFolder.current.focus({ preventScroll: true });
      lastFolder.current.scrollIntoView({ block: "nearest" });
    }
  }, [selected]);

  function showGrid() {
    select(null);
  }

  const controls = selected ? (
    <button className={styles.back} ref={back} onClick={showGrid}>
      <FiArrowLeft aria-hidden /> All projects
    </button>
  ) : (
    <select className={styles.filter} aria-label="Filter projects" value={field} onChange={event => {
      setField(event.target.value);
      if (files.current) files.current.scrollTop = 0;
    }}>
      {["All work", ...projectFields].map(option => <option key={option}>{option}</option>)}
    </select>
  );

  return (
    <SectionDialog {...props} section="Projects" count={selected ? undefined : visible.length}
      tools={controls} onBack={selected ? showGrid : props.onExit}>
      <div ref={files} className={styles.scroll} hidden={!!selected} role="region" aria-label="Project grid" tabIndex={0}>
        <ul className={styles.grid}>
          {visible.map(project => (
            <li key={project.id}>
              <button className={styles.item} aria-label={project.title} onClick={event => {
                lastFolder.current = event.currentTarget;
                scrollPosition.current = files.current?.scrollTop ?? 0;
                select(project);
              }}>
                <span className={styles.meta}>
                  <Folder id={project.id} />
                  {project.field ?? "Software"}
                  <FiChevronRight aria-hidden />
                </span>
                <strong>{project.title.split(" (")[0]}</strong>
                <span className={styles.stack}>{project.tech}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {selected && (
        <div className={styles.scroll} role="region" aria-label="Project details" tabIndex={0}>
          <article className={styles.detail} aria-live="polite">
            <span className={styles.meta}><Folder id={selected.id} />{selected.field ?? "Software"}</span>
            <h3>{selected.title}</h3>
            <div className={styles.stack}>{selected.tech}</div>
            {selected.description.split(/\n\n/).map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <ProjectLinks project={selected} />
          </article>
        </div>
      )}
    </SectionDialog>
  );
}
