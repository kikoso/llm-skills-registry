import Link from 'next/link';

export default function Masthead({ current, title, children }) {
  return (
    <header className="masthead">
      <div className="masthead-row">
        <Link href="/" className="wordmark">FindSkills.dev</Link>
        <nav>
          <Link href="/" aria-current={current === 'directory' ? 'page' : undefined}>Directory</Link>
          <Link href="/submit" aria-current={current === 'submit' ? 'page' : undefined}>List a skill</Link>
        </nav>
      </div>
      <h1>{title}</h1>
      {children}
    </header>
  );
}
