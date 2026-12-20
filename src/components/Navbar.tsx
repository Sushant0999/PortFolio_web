import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PROFILE } from '../data/portfolio';
import { withBase } from '../lib/paths';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();

  const closeMobile = () => setMobileOpen(false);

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    if (pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  const isHome = pathname === '/' && !hash;
  const isExperience = pathname === '/' && hash === '#experience';
  const isProjects = pathname.startsWith('/projects');
  const isAbout = pathname === '/about';

  const navLinkClass = (active: boolean) =>
    `px-3.5 py-2 rounded-lg text-xs sm:text-sm font-mono uppercase tracking-wider transition-colors ${
      active
        ? 'bg-[#d8f53e]/12 text-[#d8f53e] border border-[#d8f53e]/35'
        : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0a]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        {/* Brand Monogram */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-3.5 group"
        >
          <span className="w-11 h-11 rounded-xl bg-[#121212] border border-white/15 flex items-center justify-center font-black text-lg tracking-tighter text-white group-hover:border-[#d8f53e]/60 transition-colors">
            S<span className="text-[#d8f53e]">R</span>
          </span>
          <span className="hidden sm:flex flex-col leading-none">
            <span className="text-base sm:text-lg font-extrabold text-white tracking-tight">{PROFILE.name}</span>
            <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-[0.18em] mt-1">
              Systems · Backend
            </span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
          <Link to="/" className={navLinkClass(isHome)}>
            Home
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('experience')}
            className={navLinkClass(isExperience)}
          >
            Experience
          </button>
          <Link to="/projects" className={navLinkClass(isProjects)}>
            Projects
          </Link>
          <Link to="/about" className={navLinkClass(isAbout)}>
            About
          </Link>
        </nav>

        {/* Desktop Utility Actions */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={withBase(PROFILE.socials.resume)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider text-zinc-300 border border-white/10 hover:border-[#d8f53e]/50 hover:text-[#d8f53e] hover:bg-white/5 transition-colors inline-flex items-center gap-1.5"
          >
            Resume
            <svg className="w-3.5 h-3.5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M7 17L17 7M17 7H9M17 7v8" />
            </svg>
          </a>
          <button
            type="button"
            onClick={() => scrollToSection('contact')}
            className="px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider button-primary cursor-pointer"
          >
            Contact
          </button>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(prev => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="md:hidden w-10 h-10 rounded-lg border border-white/10 bg-[#121212] flex items-center justify-center text-zinc-300 hover:text-white hover:border-white/25 transition-colors"
        >
          {mobileOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0a0a0a]/95 px-4 py-4 space-y-2">
          <Link
            to="/"
            onClick={closeMobile}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-mono uppercase tracking-wider text-zinc-200 hover:bg-white/5"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('experience')}
            className="w-full text-left flex items-center min-h-[44px] px-3 rounded-lg text-sm font-mono uppercase tracking-wider text-zinc-200 hover:bg-white/5"
          >
            Experience
          </button>
          <Link
            to="/projects"
            onClick={closeMobile}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-mono uppercase tracking-wider text-zinc-200 hover:bg-white/5"
          >
            Projects
          </Link>
          <Link
            to="/about"
            onClick={closeMobile}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-mono uppercase tracking-wider text-zinc-200 hover:bg-white/5"
          >
            About
          </Link>
          <div className="pt-2 border-t border-white/10 flex gap-2">
            <a
              href={withBase(PROFILE.socials.resume)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMobile}
              className="flex-1 flex items-center justify-center min-h-[44px] rounded-lg text-xs font-mono uppercase tracking-wider border border-white/15 text-zinc-200"
            >
              Resume ↗
            </a>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="flex-1 flex items-center justify-center min-h-[44px] rounded-lg text-xs font-mono uppercase tracking-wider button-primary"
            >
              Contact
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
