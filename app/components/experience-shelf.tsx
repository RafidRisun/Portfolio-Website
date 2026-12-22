import { useLayoutEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { bindings, bookHeight, booksPerShelf, experiences, rolesOnShelf, shelfCount } from "../experience";
import { SectionDialog, type SectionProps } from "./section-dialog";
import styles from "./experience-shelf.module.css";

export function ExperienceShelf({ onHighlight, onPage, onBook, ...props }: SectionProps & {
  onHighlight: (index: number) => void;
  onPage: (page: number) => void;
  onBook: (index: number, returned?: () => void) => void;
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
      const list = pages.current;
      const roles = Array.from(list.children) as HTMLElement[];
      let index = selected, fraction = 0;
      let width = list.clientWidth, height = list.clientHeight;
      // Native scroll snapping can pin the bottom of a newly taller page
      // on rotation. Keep the reader at the same point in the same role.
      function align() {
        width = list.clientWidth;
        height = list.clientHeight;
        const role = roles[index];
        list.scrollTop = role.offsetTop + fraction * Math.max(0, role.offsetHeight - height);
      }
      function track() {
        if (width !== list.clientWidth || height !== list.clientHeight || returnFocus.current !== null) return;
        const mid = list.scrollTop + height / 2;
        index = Math.max(0, roles.findLastIndex(role => role.offsetTop <= mid));
        const role = roles[index];
        const range = role.offsetHeight - height;
        fraction = range > 0 ? Math.max(0, Math.min(1, (list.scrollTop - role.offsetTop) / range)) : 0;
        setReading(index);
      }
      align();
      const observer = new ResizeObserver(align);
      observer.observe(list);
      list.addEventListener("scroll", track);
      back.current?.focus({ preventScroll: true });
      return () => {
        observer.disconnect();
        list.removeEventListener("scroll", track);
      };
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
    if (returnFocus.current !== null) return;
    returnFocus.current = reading;
    onBook(reading, () => {
      setPage(Math.floor(reading / booksPerShelf));
      select(null);
    });
  }

  const open = selected !== null;
  return (
    <SectionDialog {...props} section="Experience" surfaceClass={open ? undefined : styles.shelf}
      books={open ? back : undefined} onBack={open ? allBooks : props.onExit}>
      <div className={open ? styles.reader : styles.frame}
        style={open ? { "--binding": bindings[reading % booksPerShelf].color } as React.CSSProperties : undefined}>
        {!open ? (
          <div ref={shelves} className={styles.books} role="region"
            aria-label="Experience books" tabIndex={0} onScroll={event => {
              const el = event.currentTarget;
              if (!el.clientHeight) return;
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
                      onClick={() => { onBook(index); setReading(index); select(index); }} />
                  );
                })}
              </div>
            ))}
            {!experiences.length && <p>No roles listed yet.</p>}
          </div>
        ) : (
          <article ref={pages} className={styles.spread} aria-label="Work history" tabIndex={0}>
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
        {(open ? experiences.length : shelfCount) > 1 && (
          <footer>
            <nav aria-label="Work history navigation">
              <button onClick={() => turn(-1)} aria-label={open ? "Previous role" : "Previous shelf"}><FiChevronLeft /></button>
              <span aria-live="polite">{open ? `Role ${reading + 1} of ${experiences.length}` : `Shelf ${page + 1} of ${shelfCount}`}</span>
              <button onClick={() => turn(1)} aria-label={open ? "Next role" : "Next shelf"}><FiChevronRight /></button>
            </nav>
          </footer>
        )}
      </div>
    </SectionDialog>
  );
}
