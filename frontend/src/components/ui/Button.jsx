export default function Button({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) {
  const base =
    'w-full rounded-xl px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50';

  const variants = {
    primary: 'bg-[#0f172a] text-white hover:bg-[#1e293b]',
    secondary:
      'bg-white text-[#0f172a] border border-[#e5e7eb] hover:bg-[#f8f9fa]',
    ghost: 'w-auto bg-transparent text-[#6b7280] hover:text-[#0f172a] hover:bg-[#f3f4f6]',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
