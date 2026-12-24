import Link from "next/link";

export default function Footer() {
  return (
    <footer className="px-4 pb-4 sm:px-6">
      <div className="px-box mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-card px-4 py-3 font-pixel text-xl text-ink">
        <p>Suryachalam V M, Bengaluru, {new Date().getFullYear()}</p>
        <ul className="flex flex-wrap gap-x-5">
          <li><a className="hover:text-bloom" href="https://github.com/sgk18" target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a className="hover:text-bloom" href="https://linkedin.com/in/suryachalam" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><Link className="hover:text-bloom" href="/projects">All projects</Link></li>
          <li><Link className="hover:text-bloom" href="/play">Night city game</Link></li>
        </ul>
      </div>
    </footer>
  );
}
