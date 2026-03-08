const gallery = [
  "/images/property-1.jpg",
  "/images/property-2.jpg",
  "/images/property-3.jpg",
];

export function PropertyGallery() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {gallery.map((item) => (
        <div
          key={item}
          className="h-40 rounded-2xl bg-slate-100 bg-cover bg-center"
          style={{ backgroundImage: `url(${item})` }}
        />
      ))}
    </div>
  );
}
