export default function TextField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  showToggle = false,
  showPassword = false,
  onTogglePassword,
  ...inputProps
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium tracking-wide text-[#6b7280] uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={showToggle && showPassword ? 'text' : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          {...inputProps}
          className="w-full rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#9ca3af] outline-none transition focus:border-[#0f172a]"
        />
        {showToggle && (
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute top-1/2 right-4 -translate-y-1/2 text-sm text-[#9ca3af] hover:text-[#6b7280]"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
    </div>
  );
}
