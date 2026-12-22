import { FiArrowUpRight } from "react-icons/fi";
import { SectionDialog, type SectionProps } from "./section-dialog";
import { contacts, location } from "../profile";
import styles from "./contact-printer.module.css";

export function ContactPrinter(props: SectionProps) {
  return (
    <SectionDialog {...props} section="Contact" surfaceClass={styles.printer}>
      <div className={styles.slot}>
        <div className={styles.sheet} tabIndex={0} role="region" aria-label="Contact information">
          <header>
            <h3>Rafid Hassan Risun</h3>
            <small>{location}</small>
          </header>
          <ul>
            {contacts.map(([label, value, href]) => (
              <li key={label}>
                <a href={href} target={href.startsWith("https") ? "_blank" : undefined} rel="noopener noreferrer">
                  <span>{label}</span><strong>{value}</strong><FiArrowUpRight aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SectionDialog>
  );
}
