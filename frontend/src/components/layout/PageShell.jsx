export default function PageShell({ children, centered = false }) {
  return (
    <div
      className={`min-h-screen bg-[#f8f9fa] ${centered ? 'flex items-center justify-center px-4 py-10' : ''}`}
    >
      {children}
    </div>
  );
}
