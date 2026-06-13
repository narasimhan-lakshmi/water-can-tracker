import Button from '../ui/Button.jsx';

export default function AppHeader({ onLogout }) {
  return (
    <header className="border-b border-[#e5e7eb] bg-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <div>
          <p className="text-sm font-semibold text-[#0f172a]">Water Can Tracker</p>
          <p className="text-xs text-[#6b7280]">Apartment Management</p>
        </div>
        <Button variant="ghost" className="!w-auto px-3 py-2" onClick={onLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
