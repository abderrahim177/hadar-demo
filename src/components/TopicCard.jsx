import { useLocale } from '../i18n/LocaleContext.jsx'

export default function TopicCard({ topic, tick, spinning, landed }) {
  const { t } = useLocale()

  return (
    <section className="relative w-full max-w-xl">
      <div
        className={[
          'relative overflow-hidden rounded-[26px] border border-line bg-surface',
          'px-5 py-7 sm:px-9 sm:py-9',
          landed ? 'card-land' : '',
        ].join(' ')}
      >
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden="true" />
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-muted">
            {t.topicLabel}
          </span>
        </div>

        <div className="flex min-h-[104px] items-center sm:min-h-[120px]">
          {topic ? (
            <p
              key={tick}
              className={[
                'font-display text-[clamp(1.3rem,5.4vw,2.1rem)] font-semibold leading-[1.55] text-text',
                spinning ? 'reel-tick' : '',
              ].join(' ')}
            >
              {topic}
            </p>
          ) : (
            <p className="font-display text-[clamp(1rem,4vw,1.2rem)] leading-relaxed text-muted">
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
          <div className="h-full w-1/3 animate-[sweep_900ms_linear_infinite] bg-lime" />
        </div>
      </div>
    </section>
  )
}
