import type { ReactNode, Ref } from "react";
import { FaFish } from "react-icons/fa";
import { FiArrowLeft, FiBookOpen, FiGrid, FiMail, FiUser, FiX } from "react-icons/fi";
import styles from "./section-dialog.module.css";

export const sections = ["Projects", "Experience", "About Me", "Contact"] as const;
export const fallbackSections = [...sections, "Hobbies"] as const;
export type Section = typeof fallbackSections[number];

const icons = { Projects: FiGrid, Experience: FiBookOpen, "About Me": FiUser, Contact: FiMail, Hobbies: FaFish };

export type SectionProps = {
  ref: Ref<HTMLDialogElement>;
  onExit: () => void;
  onClose: () => void;
};

// Set native autofocus before showModal so iOS won't open a filter on entry.
function initialHeading(heading: HTMLHeadingElement | null) {
  if (heading) heading.autofocus = true;
}

export function SectionDialog({ ref, section, onExit, onClose, onBack = onExit, books, tools, count,
  surfaceClass, children }: SectionProps & {
  section: Section;
  onBack?: () => void;
  books?: Ref<HTMLButtonElement>;
  tools?: ReactNode;
  count?: number;
  surfaceClass?: string;
  children: ReactNode;
}) {
  const Icon = icons[section];
  return (
    <dialog ref={ref} className={styles.dialog} aria-label={section} data-section={section} onClose={onClose}
      onCancel={event => { event.preventDefault(); onBack(); }}
      onClick={event => { if (event.target === event.currentTarget) onBack(); }}>
      <header className={styles.bar}>
        <h2 ref={initialHeading} tabIndex={-1}>
          <Icon aria-hidden />{section}{count !== undefined && <small>{count}</small>}
        </h2>
        {tools}
        {books ? (
          <button className={styles.exit} ref={books} onClick={onBack}><FiArrowLeft aria-hidden />All books</button>
        ) : (
          <button className={styles.exit} onClick={onExit}>Back to room <FiX aria-hidden /></button>
        )}
      </header>
      {surfaceClass ? <div className={`${styles.surface} ${surfaceClass}`}>{children}</div> : children}
    </dialog>
  );
}
