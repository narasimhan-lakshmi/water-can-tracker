export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white px-8 py-10 shadow-sm">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f172a]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[#6b7280]">{subtitle}</p>
        )}
      </div>

      {children}

      {footer && <div className="mt-6 text-center text-sm text-[#6b7280]">{footer}</div>}
    </div>
  );
}
