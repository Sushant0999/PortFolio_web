import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROFILE } from '../data/portfolio';
import { withBase } from '../lib/paths';

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const emailAddress = PROFILE.socials.email.replace(/^mailto:/, '');
  const mailtoHref = `mailto:${emailAddress}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = mailtoHref;
    }
  };

  return (
    <footer className="border-t border-white/10 bg-[#0a0a0a]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          {/* Identity */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-md bg-[#121212] border border-white/15 flex items-center justify-center font-black text-xs text-white">
                S<span className="text-[#d8f53e]">R</span>
              </span>
              <span className="font-bold text-white tracking-tight">{PROFILE.name}</span>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">
              {PROFILE.headline}
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#d8f53e] bg-[#d8f53e]/10 border border-[#d8f53e]/25 px-2.5 py-1 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#d8f53e]" />
              Open to Backend &amp; Distributed Systems Roles
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">Navigation</p>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>
                <Link to="/" className="hover:text-[#d8f53e] transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/#experience" className="hover:text-[#d8f53e] transition-colors">Experience</Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-[#d8f53e] transition-colors">Projects &amp; Case Studies</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#d8f53e] transition-colors">About &amp; CLI</Link>
              </li>
              <li>
                <a
                  href={withBase(PROFILE.socials.resume)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#d8f53e] transition-colors"
                >
                  Resume ↗
                </a>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-4 space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">Connect</p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <a
                  href={mailtoHref}
                  className="text-sm font-mono text-zinc-300 hover:text-[#d8f53e] transition-colors truncate"
                >
                  {emailAddress}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="px-2 py-0.5 rounded border border-white/10 bg-[#121212] text-[10px] font-mono uppercase tracking-wider text-zinc-300 hover:border-[#d8f53e]/50 hover:text-[#d8f53e] transition-colors cursor-pointer shrink-0"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="flex items-center gap-4 pt-1 text-sm text-zinc-400">
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#d8f53e] transition-colors"
                >
                  GitHub ↗
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#d8f53e] transition-colors"
                >
                  LinkedIn ↗
                </a>
                <a
                  href={PROFILE.socials.medium}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#d8f53e] transition-colors"
                >
                  Medium ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs font-mono text-zinc-500">
          <span>© {new Date().getFullYear()} {PROFILE.name}. All rights reserved.</span>
          <span>Systems · Signals · Decisions</span>
        </div>
      </div>
    </footer>
  );
}
