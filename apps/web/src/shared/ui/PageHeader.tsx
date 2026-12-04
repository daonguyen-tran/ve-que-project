import { ArrowLeft } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/i18n';
import { cn } from '@/shared/lib/cn';
import { useGoBack } from '@/shared/lib/use-go-back';

/**
 * En-tête simple des écrans secondaires : titre sur le fond, sans bandeau.
 *
 * `backFallback` affiche une flèche de retour. Elle ramène à l'**écran précédent**, comme le
 * bouton retour d'Android : une fiche d'étape ouverte depuis une journée revient à cette
 * journée, avec son défilement. Sans écran précédent dans l'appli (lien direct, appli
 * rouverte), elle mène à `backFallback`, l'écran parent (voir `useGoBack`).
 */
export function PageHeader({
  title,
  subtitle,
  action,
  backFallback,
  wide = false,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  /** Écran parent, quand il n'y a pas d'écran précédent dans l'appli. */
  backFallback?: string;
  /** Pleine largeur utile (vues sur plusieurs colonnes, sur PC). */
  wide?: boolean;
}) {
  const goBack = useGoBack(backFallback ?? '/');
  /*
   * Un vrai lien vers l'écran parent (`href`), dont on intercepte le clic simple : ouvrir dans
   * un nouvel onglet (Ctrl, Cmd, Maj, clic du milieu) mène toujours à l'écran parent.
   */
  const onBackClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0;
    if (newTab) return;
    event.preventDefault();
    goBack();
  };
  return (
    <header className="pt-safe">
      <div
        className={cn(
          'mx-auto flex items-start justify-between gap-3 px-5 pt-6 pb-2',
          wide ? 'max-w-6xl' : 'max-w-3xl',
        )}
      >
        <div className="flex min-w-0 items-start gap-1">
          {backFallback && (
            <Link
              to={backFallback}
              onClick={onBackClick}
              aria-label={t.common.back}
              className="text-ink hover:bg-surface -ml-3 flex size-11 shrink-0 items-center justify-center rounded-xl"
            >
              <ArrowLeft className="size-5" strokeWidth={1.9} aria-hidden="true" />
            </Link>
          )}
          <div className="flex min-w-0 flex-col gap-1 pt-1">
            <h1 className="m-0 text-[28px] leading-tight font-bold tracking-[-0.02em] [overflow-wrap:anywhere]">
              {title}
            </h1>
            {subtitle && <p className="text-muted tabular m-0 text-[15px]">{subtitle}</p>}
          </div>
        </div>
        {action && <div className="shrink-0 pt-1">{action}</div>}
      </div>
    </header>
  );
}
