import InkField from '../components/InkField';
import { person } from '../data/content';

/** One tapered downstroke of blood, drawn beside the name. */
function BloodStroke({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 400" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="downstroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c93229" stopOpacity="0.1" />
          <stop offset="0.18" stopColor="#c93229" stopOpacity="0.95" />
          <stop offset="0.72" stopColor="#a8201f" stopOpacity="0.9" />
          <stop offset="1" stopColor="#6f1514" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M12,0 C17,70 20,150 16,232 C13,296 9,344 7,400 L0,392 C3,338 5,292 6,232 C7,152 5,72 8,2 Z"
        fill="url(#downstroke)"
      />
      {/* What ran off the end of the stroke. */}
      <ellipse cx="6" cy="372" rx="2.6" ry="4.4" fill="#a8201f" opacity="0.8" />
      <ellipse cx="9" cy="344" rx="1.5" ry="2.6" fill="#c93229" opacity="0.7" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section id="jo" className="relative isolate min-h-[100svh] overflow-hidden">
      <InkField />

      {/* Ground darkened under the title, and the edges closed in. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 top-[34%] bg-gradient-to-b from-transparent via-sumi-deep/55 to-sumi-deep"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_52%_40%,transparent_30%,rgba(3,4,7,0.88)_100%)]"
      />

      <div className="relative mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col justify-end px-6 pb-28 pt-24 sm:px-10 lg:pb-36 lg:pr-28">
        <div className="flex items-end gap-5 sm:gap-8">
          <div className="relative min-w-0 pl-8 sm:pl-14">
            <BloodStroke className="absolute -top-2 bottom-4 left-0 w-5 sm:w-8" />

            <h1 className="keylight font-mincho text-[clamp(3rem,11vw,7.5rem)] font-extrabold leading-[0.84] tracking-[-0.02em] text-kinu">
              Krish
              <br />
              Parikh
            </h1>

            <p className="keylight mt-7 font-mincho text-xl text-hagane-pale sm:text-2xl">
              {person.title}
            </p>
            <p className="mt-2 max-w-measure text-sm leading-relaxed text-kinu-dim sm:text-base">
              {person.subtitle}
            </p>
          </div>

          {/* The name as it is written here, read top to bottom. */}
          <p
            className="tate hidden shrink-0 self-end pb-2 font-mincho text-base tracking-[0.2em] text-hagane/70 sm:block sm:text-lg"
            aria-hidden="true"
          >
            {person.kana}
          </p>
        </div>

        {/* Where the work was made: two places, one line. */}
        <div className="mt-11 flex flex-wrap items-center gap-x-5 gap-y-3 pl-8 font-mincho text-sm text-kinu-dim sm:pl-14 sm:text-base">
          <span className="flex items-baseline gap-2">
            <span className="text-lg text-chi-pale">{person.from.kanji}</span>
            {person.from.label}
          </span>
          <span className="hidden h-px w-10 bg-hagane/60 sm:block sm:w-16" aria-hidden="true" />
          <span className="flex items-baseline gap-2">
            <span className="text-lg text-hagane-pale">{person.to.kanji}</span>
            {person.to.label}
          </span>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-5 pl-8 sm:pl-14">
          <a
            href="#works"
            className="group relative inline-flex items-center gap-3 overflow-hidden border border-hagane/35 bg-sumi/55 px-7 py-3.5 font-mincho text-base text-kinu backdrop-blur-sm transition-colors duration-300 hover:border-chi-bright hover:text-kinu"
          >
            {/* The cut sweeps through on hover. */}
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-chi transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-x-0"
            />
            <span className="relative">See the works</span>
            <span className="relative text-hagane-pale transition-colors duration-300 group-hover:text-kinu">
              作
            </span>
          </a>
          <a
            href={person.cvEnglish}
            target="_blank"
            rel="noreferrer"
            className="inkline font-kaku text-sm text-kinu-dim transition-colors duration-300 hover:text-kinu"
          >
            Read the CV
          </a>
        </div>
      </div>
    </section>
  );
}
