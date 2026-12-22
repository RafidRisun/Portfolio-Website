import { useEffect, useRef } from "react";
import { FiArrowUpRight, FiDownload, FiPlus, FiX } from "react-icons/fi";
import { experiences, projects } from "../data";
import { contacts, cvUrl, location } from "../profile";
import { AboutContent } from "./about-content";
import { Interests } from "./aquarium";
import styles from "./portfolio-dialog.module.css";

export const sections = ["Projects", "Experience", "About Me", "Contact"] as const;
export const fallbackSections = [...sections, "Hobbies"] as const;
export type Section = typeof fallbackSections[number];

export function ProjectLinks({ project }: { project: (typeof projects)[number] }) {
  return (
    <>
      {[
        [project.liveLabel ?? "Visit site", project.live], ["App Store", project.appstore],
        ["Video demo", project.video], ["GitHub", project.repo],
      ].map(([title, url]) => url && (
        <a key={title} href={url} target="_blank" rel="noopener noreferrer">
          {title} <FiArrowUpRight aria-hidden />
        </a>
      ))}
    </>
  );
}

function ProjectList() {
  return (
    <ol>
      {projects.map((project, index) => (
        <li className={styles.item} key={project.id}>
          <details>
            <summary>
              <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
              <span>
                <strong>{project.title}</strong>
                <small>{project.tech}</small>
              </span>
              <FiPlus aria-hidden />
            </summary>
            <div className={styles.description}>
              <p>{project.description}</p>
              <ProjectLinks project={project} />
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

function Content({ section }: { section: Section }) {
  switch (section) {
    case "Projects": return <ProjectList />;
    case "Experience": return (
      <ol>
        {experiences.map(job => (
          <li className={styles.item} key={job.id}>
            <article>
              <small>{[job.period, job.location].filter(Boolean).join(" · ")}</small>
              <strong>{job.role}</strong>
              <p>{job.company.replace(" -- ", " — ")}</p>
              {job.summary && <p>{job.summary}</p>}
              {job.website && <a href={job.website} target="_blank" rel="noopener noreferrer">Visit studio ↗</a>}
            </article>
          </li>
        ))}
      </ol>
    );
    case "About Me": return <div className={styles.about}><AboutContent /></div>;
    case "Hobbies": return <Interests />;
    case "Contact": return (
      <ul>
        <li className={styles.item}><strong>Rafid Hassan Risun</strong>{location}</li>
        {contacts.map(([name, value, href]) => (
          <li className={styles.item} key={name}>
            <a className={styles.contact} href={href} target={href.startsWith("https") ? "_blank" : undefined}
              rel="noopener noreferrer">
              <span>{name}</span>
              <strong>{value}</strong>
              <FiArrowUpRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    );
  }
}

export function PortfolioDialog({ section, onClose }: { section: Section; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function close() {
    // Native focus restoration needs the dialog to still be in the document.
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog ref={dialog} aria-labelledby="section-title" className={styles.dialog}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className={styles.body}>
        <header>
          <h2 id="section-title">{section}</h2>
          <button onClick={close} aria-label="Close"><FiX /></button>
        </header>
        <div className={styles.scroll} tabIndex={0}>
          <Content section={section} />
          {(section === "Experience" || section === "About Me") && (
            <a className={styles.download} href={cvUrl} download>
              <FiDownload aria-hidden /> Download CV
            </a>
          )}
        </div>
      </div>
    </dialog>
  );
}
