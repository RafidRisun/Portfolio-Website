import { FiArrowUpRight } from "react-icons/fi";
import { experiences } from "../experience";
import { contacts, location } from "../profile";
import { AboutContent } from "./about-content";
import { Interests } from "./aquarium";
import { SectionDialog, type Section, type SectionProps } from "./section-dialog";
import styles from "./portfolio-dialog.module.css";

type FallbackSection = Exclude<Section, "Projects">;

function Content({ section }: { section: FallbackSection }) {
  switch (section) {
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

export function PortfolioDialog({ section, ...props }: SectionProps & { section: FallbackSection }) {
  return (
    <SectionDialog {...props} section={section}>
      <div className={styles.scroll} tabIndex={0}>
        <Content section={section} />
      </div>
    </SectionDialog>
  );
}
