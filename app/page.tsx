import type { Metadata } from "next";
import NewsFeed from "@/components/dashboard/NewsFeed";
import StockTicker from "@/components/dashboard/StockTicker";
import WeatherCard from "@/components/dashboard/WeatherCard";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "~*~ IT WORKS ~*~",
};

export default function Home() {
  return (
    <main className={styles.screen}>
      <div className={styles.dashboard}>
        <aside className={styles.left}>
          <StockTicker />
          <NewsFeed />
        </aside>

        <div className={styles.center}>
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
        </div>

        <aside className={styles.right}>
          <WeatherCard />
        </aside>
      </div>
    </main>
  );
}
