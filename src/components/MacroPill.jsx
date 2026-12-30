const MacroPill = ({ label, value, goal, bar, tone }) => (
  <div className={`min-w-0 flex-1 rounded-xl p-2 ${tone}`}>
    <p className="truncate text-[11px] font-bold">{label}</p>
    <p className="mb-1.5 text-xs font-bold">{Math.round(value)} / {goal} g</p>
    <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${bar}`}
        style={{ width: `${goal > 0 ? Math.min((value / goal) * 100, 100) : 0}%` }}
      />
    </div>
  </div>
)

export default MacroPill
