import type { ReactNode } from "react";
import styles from "./XpWindow.module.css";

type Props = {
  title: string;
  icon: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
};

/** Retro XP-style window chrome, matching the "it_works.exe" window. */
export default function XpWindow({ title, icon, children, className = "", bodyClassName = "" }: Props) {
  return (
    <section className={`${styles.window} ${className}`}>
      <header className={styles.title}>
        <span className={styles.name}>
          <span aria-hidden>{icon}</span> {title}
        </span>
        <span className={styles.buttons} aria-hidden>
          <span className={styles.btn}>_</span>
          <span className={styles.btn}>□</span>
          <span className={`${styles.btn} ${styles.close}`}>X</span>
        </span>
      </header>
      <div className={`${styles.body} ${bodyClassName}`}>{children}</div>
    </section>
  );
}
