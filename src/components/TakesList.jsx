import { useLocale } from '../i18n/LocaleContext.jsx'
import TakeRow from './TakeRow.jsx'

/**
 * The takes kept on the server. Only rendered in signed-in mode.
 */
export default function TakesList({ items, state, analysisConfigured, notice, onAnalyse, onDelete, onReload }) {
  const { t } = useLocale()

  return (
    <section className="w-full" data-testid="takes">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h2 className="text-[0.58rem] font-semibold uppercase tracking-[0.32em] text-muted">{t.takesTitle}</h2>
        {state === 'error' && (
          <button
            type="button"
            onClick={onReload}
            className="text-[0.62rem] font-medium text-accent-ink/85 underline-offset-4 hover:text-accent-ink hover:underline"
          >
            {t.takesReload}
          </button>
        )}
      </div>

      {state === 'loading' && <p className="text-[0.66rem] text-muted/80">{t.takesLoading}</p>}
      {state === 'error' && <p className="text-[0.66rem] text-accent-ink">{t.takesError}</p>}
      {state === 'ready' && items.length === 0 && <p className="text-[0.66rem] text-muted/80">{t.takesEmpty}</p>}

      {items.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {items.map((item) => (
            <TakeRow
              key={item.id}
              item={item}
              analysisConfigured={analysisConfigured}
              onAnalyse={onAnalyse}
              onDelete={onDelete}
              onReload={onReload}
            />
          ))}
        </ul>
      )}

      {notice && (
        <p role="alert" className="mt-2 text-[0.66rem] text-accent-ink">
          {notice}
        </p>
      )}
    </section>
  )
}
