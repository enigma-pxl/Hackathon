import type { Metadata } from "next";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "~*~ IT WORKS ~*~",
};

export default function Home() {
  return (
    <main className={styles.screen}>
      <div className={styles.window}>
        <div className={styles.title}>
          <span>🖥 it_works.exe</span>
          <span className={styles.x}>X</span>
        </div>
        <div className={styles.content}>
          <h1 className={styles.heading}>IT WORKS!!!</h1>
          <p className={styles.blink}>★ ~*~ yay ~*~ ★</p>
        </div>
      </div>
    </main>
  );
}
