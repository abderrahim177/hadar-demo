import { useLocale } from '../i18n/LocaleContext.jsx'
import { Squiggle } from './HandDrawn.jsx'

export default function TopicCard({ topic, tick, spinning, landed }) {
  const { t } = useLocale()

  return (
    <section className="relative w-full max-w-xl">
      <div
        className={[
          'relative overflow-hidden rounded-[26px] border border-line bg-surface shadow-[var(--card-shadow)]',
          'px-5 py-7 sm:px-9 sm:py-9',
          landed ? 'card-land card-bloom' : '',
        ].join(' ')}
      >
        <div
          className="pointer-events-none absolute -top-24 end-[-2rem] h-48 w-48 rounded-full opacity-45 blur-3xl"
          style={{ background: 'var(--glow)' }}
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span className="text-[0.58rem] font-semibold uppercase tracking-[0.32em] text-muted">
            {t.topicLabel}
          </span>
        </div>

        <div className="relative flex min-h-[104px] items-center sm:min-h-[124px]">
          {topic ? (
            <div key={tick} className={spinning ? 'reel-tick' : ''}>
              <p className="font-display text-[clamp(1.15rem,4.9vw,1.8rem)] font-medium leading-[1.65] text-text">
                {topic}
              </p>
              {landed && (
                <Squiggle className="mt-1 h-2.5 w-[62%] text-accent/80" />
              )}
            </div>
          ) : (
            <p className="font-display text-[clamp(0.95rem,3.6vw,1.1rem)] font-medium leading-relaxed text-muted">
              {t.emptyTopic}
            </p>
          )}
        </div>

        <div
          className={[
            'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden transition-opacity duration-300',
            spinning ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
          aria-hidden="true"
        >
          <div className="h-full w-1/3 bg-accent [animation:sweep_900ms_linear_infinite]" />
        </div>
      </div>
    </section>
  )
}
