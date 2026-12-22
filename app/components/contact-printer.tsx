import type { Ref } from "react";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import { contacts, location } from "../profile";
import styles from "./contact-printer.module.css";

export function ContactPrinter({ ref, onExit, onClose }: {
  ref: Ref<HTMLDialogElement>;
  onExit: () => void;
  onClose: () => void;
}) {
  return (
    <dialog className={styles.printer} ref={ref} aria-label="Contact" onClose={onClose}
      onCancel={event => { event.preventDefault(); onExit(); }}
      onClick={event => { if (event.target === event.currentTarget) onExit(); }}>
      <button onClick={onExit} aria-label="Close Contact and go back to room">Back to room <FiX aria-hidden /></button>
      <div className={styles.slot}>
        <div className={styles.sheet} tabIndex={0} role="region" aria-label="Contact information">
          <header>
            <h2>Contact</h2>
            <p>Rafid Hassan Risun</p>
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
    </dialog>
  );
}
