export type ResponseLanguage = "english" | "sinhala" | "tamil";

const labels: Record<ResponseLanguage, string> = {
  english: "English",
  sinhala: "සිංහල",
  tamil: "தமிழ்",
};

export const LanguageToggle = ({
  value,
  onChange,
}: {
  value: ResponseLanguage;
  onChange: (value: ResponseLanguage) => void;
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="Response language"
      className="inline-flex items-center gap-0.5 rounded-md border border-zinc-800 bg-ql-low p-0.5"
    >
      {Object.entries(labels).map(([key, label]) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(key as ResponseLanguage)}
            className={`h-6 rounded px-2.5 text-body-sm font-medium transition-colors ${
              active ? "bg-white text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};
