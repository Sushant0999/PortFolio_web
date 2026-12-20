import { useState, type FormEvent } from 'react';
import { PROFILE } from '../data/portfolio';
import { withBase } from '../lib/paths';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  const emailAddress = PROFILE.socials.email.replace(/^mailto:/, '');
  const mailtoHref = `mailto:${emailAddress}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = mailtoHref;
    }
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      name.trim() ? `Portfolio inquiry from ${name.trim()}` : 'Portfolio inquiry'
    );
    const bodyLines = [
      name.trim() ? `Name: ${name.trim()}` : '',
      senderEmail.trim() ? `Email: ${senderEmail.trim()}` : '',
      '',
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');
    const body = encodeURIComponent(bodyLines);
    window.location.href = `mailto:${emailAddress}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="py-24 md:py-28 px-4 sm:px-6 border-t border-white/8 relative">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Heading + Horizontal Hairline (matching reference layout) */}
        <div className="flex items-center gap-6">
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white shrink-0">
            Get In Touch
          </h2>
          <div className="h-px bg-white/10 flex-1" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Info & Direct Links */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Let&apos;s build something reliable.
              </h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-lg">
                If you&apos;re hiring for Java backend, distributed systems, or platform engineering work, or just want to talk architecture, I&apos;d love to hear from you.
              </p>
            </div>

            <p className="text-xs sm:text-sm font-mono text-[#d8f53e] leading-relaxed">
              Open to software engineering roles · Backend &amp; Distributed Systems
            </p>

            {/* Direct Link List */}
            <div className="space-y-3 pt-2 text-sm font-mono">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-zinc-400 w-5 inline-flex justify-center" aria-hidden="true">✉</span>
                <a
                  href={mailtoHref}
                  className="text-zinc-200 hover:text-[#d8f53e] transition-colors"
                >
                  {emailAddress}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-0.5 rounded bg-[#18181b] border border-white/10 text-[11px] text-zinc-300 hover:border-[#d8f53e]/50 hover:text-[#d8f53e] transition-colors cursor-pointer"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-zinc-400 w-5 inline-flex justify-center text-xs font-bold" aria-hidden="true">in</span>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-300 hover:text-[#d8f53e] transition-colors"
                >
                  LinkedIn ↗
                </a>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-zinc-400 w-5 inline-flex justify-center" aria-hidden="true">⌘</span>
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-300 hover:text-[#d8f53e] transition-colors"
                >
                  GitHub ↗
                </a>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-zinc-400 w-5 inline-flex justify-center" aria-hidden="true">✎</span>
                <a
                  href={PROFILE.socials.medium}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-300 hover:text-[#d8f53e] transition-colors"
                >
                  Medium ↗
                </a>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-zinc-400 w-5 inline-flex justify-center" aria-hidden="true">↓</span>
                <a
                  href={withBase(PROFILE.socials.resume)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-300 hover:text-[#d8f53e] transition-colors"
                >
                  View Resume ↗
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Terminal Message Form */}
          <div className="lg:col-span-6">
            <form
              onSubmit={handleSendMessage}
              className="blueprint-panel rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <p className="text-xs font-mono text-zinc-200">
                sushant@engineer ~ $ <span className="text-[#d8f53e]">send --message</span>
              </p>

              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-xs font-mono text-zinc-500">
                  name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#161618] border border-white/10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#d8f53e]/60 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="block text-xs font-mono text-zinc-500">
                  email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={senderEmail}
                  onChange={e => setSenderEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#161618] border border-white/10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#d8f53e]/60 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-mono text-zinc-500">
                  message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell me about the role or project..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#161618] border border-white/10 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#d8f53e]/60 transition-colors resize-y"
                />
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg button-primary text-xs font-mono inline-flex items-center gap-2 cursor-pointer"
              >
                Send message ↗
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
