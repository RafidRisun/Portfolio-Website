import type { Ref } from "react";
import { FaCampground, FaCarSide, FaCat, FaDog, FaFish, FaFrog, FaGamepad, FaHiking, FaPalette, FaPencilAlt } from "react-icons/fa";
import { FiX } from "react-icons/fi";
import { GiBowlOfRice, GiMeal } from "react-icons/gi";
import { MdDesignServices, MdEmojiFoodBeverage } from "react-icons/md";
import styles from "./aquarium.module.css";

const interests = [
  ["Sketching", FaPencilAlt], ["Digital Art", FaPalette], ["Graphics Design", MdDesignServices],
  ["Hiking", FaHiking], ["Camping", FaCampground], ["Frogs", FaFrog], ["Dogs", FaDog], ["Cats", FaCat],
  ["Tea", MdEmojiFoodBeverage], ["Fuchka", GiMeal], ["Chotpoti", GiBowlOfRice],
  ["Long drive", FaCarSide], ["Video games", FaGamepad],
] as const;

export function Interests() {
  return (
    <ul className={styles.interests}>
      {interests.map(([label, Icon]) => <li key={label}><Icon aria-hidden />{label}</li>)}
    </ul>
  );
}

export function Aquarium({ ref, onExit, onClose, onFeed, feeding }: {
  ref: Ref<HTMLDialogElement>;
  onExit: () => void;
  onClose: () => void;
  onFeed: () => void;
  feeding: boolean;
}) {
  return (
    <dialog className={styles.aquarium} ref={ref} aria-label="Hobbies" onClose={onClose}
      onCancel={event => { event.preventDefault(); onExit(); }}
      onClick={event => { if (event.target === event.currentTarget) onExit(); }}>
      <header>
        <button onClick={onFeed} disabled={feeding} aria-live="polite">
          <FaFish aria-hidden /> {feeding ? "Feeding…" : "Feed fish"}
        </button>
        <button onClick={onExit} aria-label="Close hobbies and go back to room">Back to room <FiX aria-hidden /></button>
      </header>
      <div className={styles.glass} />
      <section className={styles.plaque} tabIndex={0} aria-label="Hobbies and interests">
        <h2>Hobbies &amp; interests</h2>
        <Interests />
      </section>
    </dialog>
  );
}
