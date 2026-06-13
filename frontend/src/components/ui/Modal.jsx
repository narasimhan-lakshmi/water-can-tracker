export default function Modal({ open, title, children, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-lg">
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-[#0f172a]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-[#9ca3af] hover:text-[#6b7280]"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
