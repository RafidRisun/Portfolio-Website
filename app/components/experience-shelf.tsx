import { useLayoutEffect, useRef, useState, type Ref } from "react";
import { FiArrowLeft, FiBookOpen, FiChevronLeft, FiChevronRight, FiDownload, FiX } from "react-icons/fi";
import { bindings, bookHeight, booksPerShelf, experiences, rolesOnShelf, shelfCount } from "../experience";
import { cvUrl } from "../profile";
import styles from "./experience-shelf.module.css";

export function ExperienceShelf({ ref, onExit, onClose, onHighlight, onPage }: {
  ref: Ref<HTMLDialogElement>;
  onExit: () => void;
  onClose: () => void;
  onHighlight: (index: number) => void;
  onPage: (page: number) => void;
}) {
  const [page, setPage] = useState(0);
  const [selected, select] = useState<number | null>(null);
  const [reading, setReading] = useState(0);
  const back = useRef<HTMLButtonElement>(null);
  const shelves = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLElement>(null);
  const returnFocus = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (selected !== null && pages.current) {
      pages.current.scrollTop = (pages.current.children[selected] as HTMLElement).offsetTop;
      back.current?.focus({ preventScroll: true });
    } else if (returnFocus.current !== null && shelves.current) {
      const shelf = Math.floor(returnFocus.current / booksPerShelf);
      shelves.current.scrollTop = (shelves.current.children[shelf] as HTMLElement).offsetTop;
      shelves.current.querySelectorAll("button")[returnFocus.current]?.focus({ preventScroll: true });
      returnFocus.current = null;
    }
  }, [selected]);

  function turn(direction: number) {
    const list = selected === null ? shelves.current : pages.current;
    if (!list) return;
    const count = list.children.length;
    const next = ((selected === null ? page : reading) + direction + count) % count;
    list.scrollTop = (list.children[next] as HTMLElement).offsetTop;
  }

  function allBooks() {
    returnFocus.current = reading;
    const shelf = Math.floor(reading / booksPerShelf);
    setPage(shelf);
    onPage(shelf);
    select(null);
  }

  const goBack = selected === null ? onExit : allBooks;

  return (
    <dialog className={styles.shelf} ref={ref} aria-label="Experience" onClose={onClose}
      onCancel={event => { event.preventDefault(); goBack(); }}
      onClick={event => { if (event.target === event.currentTarget) goBack(); }}>
      <div className={styles.frame} data-reading={selected !== null}>
        <header>
          <h2><FiBookOpen aria-hidden /> Experience</h2>
          {selected !== null ? (
            <button ref={back} onClick={allBooks}><FiArrowLeft aria-hidden /> All books</button>
          ) : (
            <button onClick={onExit} aria-label="Close experience and go back to room">
              Back to room <FiX aria-hidden />
            </button>
          )}
        </header>
        <div ref={shelves} className={styles.books} hidden={selected !== null} role="region"
          aria-label="Experience books" tabIndex={0} onScroll={event => {
            const el = event.currentTarget;
            if (el.hidden || !el.clientHeight) return;
            const position = Math.max(0, Math.min(shelfCount - 1, el.scrollTop * shelfCount / el.scrollHeight));
            const closest = Math.round(position);
            setPage(closest);
            onPage(Math.abs(position - closest) < 1 / el.clientHeight ? closest : position);
          }}>
          {Array.from({ length: shelfCount }, (_, row) => (
            <div key={row}>
              {rolesOnShelf(row).map((entry, i) => {
                const index = row * booksPerShelf + i;
                return (
                  <button key={entry.id} style={{
                    width: `${100 * bindings[i].width}%`,
                    marginLeft: `${200 * bindings[i].offset}%`,
                    height: `${100 * bookHeight}%`,
                  }}
                    aria-label={`${entry.company}, ${entry.role}, ${entry.period}`}
                    onPointerEnter={() => onHighlight(index)} onPointerLeave={() => onHighlight(-1)}
                    onFocus={() => onHighlight(index)} onBlur={() => onHighlight(-1)}
                    onClick={() => { onHighlight(-1); setReading(index); select(index); }} />
                );
              })}
            </div>
          ))}
          {!experiences.length && <p>No roles listed yet.</p>}
        </div>
        {selected !== null && (
          <article ref={pages} className={styles.spread} style={{ "--binding": bindings[reading % booksPerShelf].color } as React.CSSProperties}
            aria-label="Work history" tabIndex={0} onScroll={event => {
              const el = event.currentTarget;
              const mid = el.scrollTop + el.clientHeight / 2;
              const index = Array.from(el.children).findIndex(child => (child as HTMLElement).offsetTop > mid);
              setReading((index < 0 ? el.children.length : index) - 1);
            }}>
            {experiences.map((job, index) => (
              <section key={job.id}>
                <div>
                  <span>Vol. {String(index + 1).padStart(2, "0")}</span>
                  <h3>{job.company.replace(" -- ", " — ")}</h3>
                  <p>{job.period}</p>
                  {job.location && <p>{job.location}</p>}
                  {job.website && <a href={job.website} target="_blank" rel="noopener noreferrer">Visit studio ↗</a>}
                </div>
                <div>
                  <h4>{job.role}</h4>
                  {job.summary && <p>{job.summary}</p>}
                </div>
              </section>
            ))}
          </article>
        )}
        <footer>
          {(selected === null ? shelfCount : experiences.length) > 1 ? (
            <nav aria-label="Work history navigation">
              <button onClick={() => turn(-1)} aria-label={selected === null ? "Previous shelf" : "Previous role"}><FiChevronLeft /></button>
              <span aria-live="polite">{selected === null ? `Shelf ${page + 1} of ${shelfCount}` : `Role ${reading + 1} of ${experiences.length}`}</span>
              <button onClick={() => turn(1)} aria-label={selected === null ? "Next shelf" : "Next role"}><FiChevronRight /></button>
            </nav>
          ) : <span>{selected === null && experiences.length > 0 && "Choose a book"}</span>}
          <a href={cvUrl} download><FiDownload aria-hidden /> Download CV</a>
        </footer>
      </div>
    </dialog>
  );
}
