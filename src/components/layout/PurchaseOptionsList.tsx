import { ExternalLink, ShoppingCart, Store } from 'lucide-react';
import type { PurchaseOption } from '../../types/car';
import { formatBRLDetailed, formatDatePTBR, formatRangeBRL } from '../../utils/format';

interface PurchaseOptionsListProps {
  title: string;
  options?: PurchaseOption[];
  scrapedAt?: string;
}

export function PurchaseOptionsList({
  title,
  options,
  scrapedAt,
}: PurchaseOptionsListProps) {
  if (!options || options.length === 0) return null;

  const displayDate = formatDatePTBR(scrapedAt ?? options[0]?.scrapedAt);

  return (
    <div className="rounded-lg border border-sky-500/20 bg-[#060c16] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-300">
          <ShoppingCart className="h-3.5 w-3.5 text-sky-400" />
          <span>{title}</span>
        </div>
        {displayDate && (
          <span className="font-mono text-[10px] text-slate-500">
            Coleta: {displayDate}
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        {options.map((opt) => {
          const isVerifiedProduct = opt.listingType === 'product';
          const priceLabel =
            typeof opt.price === 'number'
              ? formatBRLDetailed(opt.price)
              : opt.priceRange
                ? formatRangeBRL(opt.priceRange.min, opt.priceRange.max)
                : 'Consultar';

          return (
            <a
              key={opt.id}
              href={opt.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-2.5 rounded-md border border-slate-800/90 bg-[#0a1322]/90 px-2.5 py-2 transition hover:border-sky-400/50 hover:bg-[#0e1a2e]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-300">
                    <Store className="h-3 w-3 text-slate-400" />
                    {opt.store}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-medium ${
                      isVerifiedProduct
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                        : 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                    }`}
                  >
                    {opt.badge ?? (isVerifiedProduct ? 'Preço verificado' : 'Comparar ofertas')}
                  </span>
                </div>
                <div className="mt-1 line-clamp-2 text-[11px] font-medium leading-snug text-slate-200 group-hover:text-white">
                  {opt.title}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <span
                  className={`font-mono text-xs font-bold ${
                    isVerifiedProduct ? 'text-emerald-300' : 'text-sky-200'
                  }`}
                >
                  {priceLabel}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-sky-400 group-hover:text-sky-300">
                  Comprar
                  <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
