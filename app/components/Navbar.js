'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  ['/', 'Plan'],
  ['/mcp', 'MCP'],
];

export default function Navbar() {
  const path = usePathname();
  return (
    <nav className="navbar" aria-label="Menu utama">
      <div>
        <Link href="/" className="brand">
          ✨ Roadmap
        </Link>
        <ul>
          {LINKS.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className={path === href ? 'active' : ''} aria-current={path === href ? 'page' : undefined}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
