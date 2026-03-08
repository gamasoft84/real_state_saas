type PropertyCardProps = {
  title: string;
  location: string;
  price: string;
  status: string;
  imageUrl: string;
};

export function PropertyCard({
  title,
  location,
  price,
  status,
  imageUrl,
}: PropertyCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div
        className="h-44 w-full bg-cover bg-center"
        style={{ backgroundImage: `url(${imageUrl})` }}
      />
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
            {status}
          </span>
          <span className="text-sm font-semibold text-slate-900">{price}</span>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600">{location}</p>
      </div>
    </article>
  );
}
