export default function ContentCard({ title, subtitle, children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-[#e5e7eb] bg-white px-6 py-8 shadow-sm sm:px-8 ${className}`}
    >
      {title && (
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-[#6b7280]">{subtitle}</p>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
