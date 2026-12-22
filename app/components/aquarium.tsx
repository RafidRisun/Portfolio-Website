import { SectionDialog, type SectionProps } from "./section-dialog";
import { FaCampground, FaCarSide, FaCat, FaDog, FaFish, FaFrog, FaGamepad, FaHiking, FaPalette, FaPencilAlt } from "react-icons/fa";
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

export function Aquarium({ onFeed, feeding, ...props }: SectionProps & {
  onFeed: () => void;
  feeding: boolean;
}) {
  return (
    <SectionDialog {...props} section="Hobbies" surfaceClass={styles.aquarium}>
      <button onClick={onFeed} disabled={feeding} aria-live="polite">
        <FaFish aria-hidden /> {feeding ? "Feeding…" : "Feed fish"}
      </button>
      <section className={styles.plaque} tabIndex={0} aria-label="Hobbies and interests">
        <Interests />
      </section>
    </SectionDialog>
  );
}
