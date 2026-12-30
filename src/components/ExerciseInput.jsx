import { useState } from 'react'
import { matches, normalize } from '../lib/text'
import { useT } from '../useT'

// Champ avec suggestions, pour que « squat » et « Squat (Barre) » ne créent pas deux courbes.
const ExerciseInput = ({ value, names, onChange, onCommit }) => {
  const { t } = useT()
  const [focused, setFocused] = useState(false)
  const suggestions = focused
    ? names.filter((name) => normalize(name) !== normalize(value) && matches(name, value)).slice(0, 6)
    : []

  return (
    <div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false)
          onCommit(value)
        }}
        placeholder={t('exerciseName')}
        aria-label={t('exerciseName')}
        autoComplete="off"
        className="input font-bold"
      />
      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((name) => (
            // onMouseDown garde le focus : sinon la liste disparaît avant le clic.
            <button key={name} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onCommit(name); setFocused(false) }} className="chip">
              {name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ExerciseInput
