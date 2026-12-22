import { useEffect, useRef, useState, type Ref } from "react";
import { FiArrowLeft, FiArrowUpRight, FiAward, FiBookOpen, FiBriefcase, FiCalendar, FiCamera, FiChevronRight, FiCoffee, FiCompass,
  FiEdit3, FiEye, FiFilm, FiFolder, FiGrid, FiHeart, FiHome, FiImage, FiMapPin, FiMail,
  FiLayout, FiSearch, FiSmartphone, FiTool, FiTruck, FiTv, FiX } from "react-icons/fi";
import { projectFields, projects } from "../data";
import { ProjectLinks } from "./portfolio-dialog";
import styles from "./project-screen.module.css";

type Project = (typeof projects)[number];
const icons: Record<number, typeof FiFolder> = {
  9: FiTool, 10: FiSearch, 11: FiFilm, 12: FiBookOpen, 13: FiMail, 14: FiEye,
  15: FiCamera, 16: FiTv, 17: FiEdit3, 18: FiImage, 19: FiMapPin,
  20: FiLayout, 21: FiCoffee, 22: FiSmartphone,
  8: FiBriefcase, 7: FiCompass, 6: FiAward, 5: FiHeart,
  4: FiTruck, 3: FiCoffee, 2: FiHome, 1: FiCalendar,
};

function Folder({ id }: { id: number }) {
  const Icon = icons[id] ?? FiFolder;
  return <span aria-hidden="true" className={styles.folder}><Icon /></span>;
}

// Set native autofocus before showModal runs. Otherwise iOS can focus the
// first form control and open the filter picker during the original tap.
function initialHeading(heading: HTMLHeadingElement | null) {
  if (heading) heading.autofocus = true;
}

export function ProjectScreen({ ref, onExit, onClose }: {
  ref: Ref<HTMLDialogElement>;
  onExit: () => void;
  onClose: () => void;
}) {
  const [selected, select] = useState<Project | null>(null);
  const [field, setField] = useState("All work");
  const files = useRef<HTMLDivElement>(null);
  const visible = projects.filter(project => field === "All work" || field === (project.field ?? "Software"));
  const back = useRef<HTMLButtonElement>(null);
  const lastFolder = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (selected) back.current?.focus();
    else lastFolder.current?.focus({ preventScroll: true });
  }, [selected]);

  return (
    <dialog ref={ref} className={styles.screen} aria-label="Projects" onClose={onClose}
      onCancel={event => { event.preventDefault(); onExit(); }}
      onClick={event => { if (event.target === event.currentTarget) onExit(); }}>
      <div className={styles.desktop}>
        <header>
          {selected ? (
            <button ref={back} onClick={() => select(null)} aria-label="All projects">
              <FiArrowLeft aria-hidden /> Projects
            </button>
          ) : (
            <h2 ref={initialHeading} tabIndex={-1}><FiGrid aria-hidden /> Projects <small>({visible.length})</small></h2>
          )}
          {!selected && (
            <select aria-label="Filter projects" value={field} onChange={event => {
              setField(event.target.value);
              if (files.current) files.current.scrollTop = 0;
            }}>
              {["All work", ...projectFields].map(option => <option key={option}>{option}</option>)}
            </select>
          )}
          <button className={styles.close} onClick={onExit} aria-label="Close projects and go back to room" title="Back to room">
            <span>Back to room</span><FiX aria-hidden />
          </button>
        </header>
        <div ref={files} className={styles.files} hidden={!!selected} role="region" aria-label="Project folders" tabIndex={0}>
          {visible.map(project => project.field === "UI/UX" && project.live ? (
            <a key={project.id} className={styles.item} href={project.live} target="_blank" rel="noopener noreferrer"
              aria-label={`${project.title} on Behance (opens in a new tab)`}>
              <Folder id={project.id} />
              <span>{project.title}</span>
              <small>Behance <FiArrowUpRight aria-hidden /></small>
            </a>
          ) : (
            <button key={project.id} className={styles.item} onClick={event => {
              lastFolder.current = event.currentTarget;
              select(project);
            }}>
              <Folder id={project.id} />
              <span>{project.title.split(" (")[0]}</span>
              <FiChevronRight aria-hidden />
            </button>
          ))}
        </div>
        {selected && (
          <article aria-live="polite" tabIndex={0}>
            <h3>{selected.title}</h3>
            <small>{selected.tech}</small>
            <p>{selected.description}</p>
            <ProjectLinks project={selected} />
          </article>
        )}
      </div>
    </dialog>
  );
}
