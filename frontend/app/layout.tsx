import { Suspense } from "react";
import Link from "next/link";
import Tutor from "../features/tutor/Tutor";
import "./globals.css";

export const metadata = {
  title: "SortLab: learn computer science visually",
  description: "Interactive visualizers for algorithms, logic circuits, CPUs and Python code.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <div>
            <Link href="/" className="brand">SortLab</Link>
            <Link href="/visualize">Code visualizer</Link>
            <Link href="/digital">Circuits</Link>
            <Link href="/cpu">CPU</Link>
            <Link href="/login">Account</Link>
          </div>
        </nav>
        {children}
        <Suspense><Tutor /></Suspense>
        <footer className="site-footer">Built for learning by doing.</footer>
      </body>
    </html>
  );
}