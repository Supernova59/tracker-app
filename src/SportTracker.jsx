import React, { useState, useEffect } from 'react';
import { getEncrypted, saveEncrypted } from './encryptionUtils';
import { useWorkoutStore } from './store/useWorkoutStore';
import { useSettingsStore } from './store/useSettingsStore';
import { translations } from './translations';

const SportTracker = () => {
  const { lang } = useSettingsStore();
  const t = (key) => translations[lang][key] || key;

  const [activeGroup, setActiveGroup] = useState(null);
  const [sessionExercises, setSessionExercises] = useState([]);
  const [showRoutineForm, setShowRoutineForm] = useState(false);
  const [routineName, setRoutineName] = useState('');
  const [workoutHistory, setWorkoutHistory] = useState([]);

  const { routines, fetchRoutines, addRoutine, applyRoutineToSession } = useWorkoutStore();

  useEffect(() => {
    fetchRoutines();
    const loadHistory = async () => {
      const history = await getEncrypted('tracker_sessions', []);
      setWorkoutHistory(history);
    };
    loadHistory();
  }, [fetchRoutines]);

  const groups = ['Pectoraux', 'Dos', 'Jambes', 'Épaules', 'Bras', 'Cardio', 'Mixte'];

  const addExercise = () => {
    setSessionExercises([...sessionExercises, { name: '', sets: [{ reps: 0, weight: 0 }] }]);
  };

  const updateExercise = (index, field, value) => {
    const newExos = [...sessionExercises];
    newExos[index][field] = value;
    setSessionExercises(newExos);
  };

  const handleExerciseBlur = (index, exerciseName) => {
    if (!exerciseName.trim()) return;

    for (const session of workoutHistory) {
      const pastExo = session.exercises.find(e => e.name.toLowerCase() === exerciseName.toLowerCase().trim());
      
      if (pastExo && pastExo.sets.length > 0) {
        const currentExo = sessionExercises[index];
        const isPristine = currentExo.sets.length === 1 && currentExo.sets[0].reps === 0 && currentExo.sets[0].weight === 0;

        if (isPristine) {
          const newExos = [...sessionExercises];
          newExos[index].sets = pastExo.sets.map(s => ({ ...s }));
          setSessionExercises(newExos);
        }
        break; 
      }
    }
  };

  const addSet = (exoIndex) => {
    const newExos = [...sessionExercises];
    newExos[exoIndex].sets.push({ reps: 0, weight: 0 });
    setSessionExercises(newExos);
  };

  const updateSet = (exoIndex, setIndex, field, value) => {
    const newExos = [...sessionExercises];
    newExos[exoIndex].sets[setIndex][field] = Number(value);
    setSessionExercises(newExos);
  };

  const removeExercise = (index) => {
    setSessionExercises(sessionExercises.filter((_, i) => i !== index));
  };

  const handleSaveRoutine = async () => {
    if (!routineName || sessionExercises.length === 0) return;
    await addRoutine({
      id: Date.now(),
      name: routineName,
      muscleGroup: activeGroup || 'Mixte',
      exercises: sessionExercises
    });
    setRoutineName('');
    setShowRoutineForm(false);
    alert(t('routineSavedAlert'));
  };

  const loadRoutine = (routine) => {
    setSessionExercises(applyRoutineToSession(routine, sessionExercises));
    if (!activeGroup) setActiveGroup(routine.muscleGroup);
  };

  const finishSession = async () => {
    if (sessionExercises.length === 0) return;
    const today = new Date().toISOString().split('T')[0];
    const newSession = {
      id: Date.now(),
      date: today,
      muscleGroup: activeGroup || 'Mixte',
      exercises: sessionExercises
    };
    
    const updatedHistory = [newSession, ...workoutHistory];
    await saveEncrypted('tracker_sessions', updatedHistory);
    setWorkoutHistory(updatedHistory);
    
    alert(t('sessionSavedAlert'));
    setSessionExercises([]);
    setActiveGroup(null);
  };

  return (
    <div className="p-4 max-w-[480px] mx-auto font-sans pb-24 space-y-6">
      <h1 className="text-2xl font-black text-[#1a1a2e] mb-6">{t('sportTitle')}</h1>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-50">
        <h2 className="text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider">{t('savedRoutines')}</h2>
        {routines.length === 0 ? (
          <p className="text-xs text-gray-400 italic">{t('noRoutines')}</p>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {routines.map(r => (
              <button 
                key={r.id} 
                onClick={() => loadRoutine(r)}
                className="whitespace-nowrap px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs border-none cursor-pointer transition-transform hover:scale-105"
              >
                + {r.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-50">
        <h2 className="text-sm font-bold text-gray-500 mb-4 uppercase tracking-wider">{t('muscleGroup')}</h2>
        <div className="flex flex-wrap gap-2">
          {groups.map(g => (
            <button
              key={g}
              onClick={() => setActiveGroup(g)}
              className={`px-4 py-2 rounded-xl font-bold text-xs transition-all border-none cursor-pointer ${activeGroup === g ? 'bg-emerald-500 text-white shadow-md' : 'bg-gray-100 text-gray-500'}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-50 min-h-[300px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider m-0">{t('currentSession')}</h2>
          {sessionExercises.length > 0 && (
            <button onClick={() => setShowRoutineForm(!showRoutineForm)} className="text-xs font-bold text-indigo-500 bg-indigo-50 px-3 py-1 rounded-lg border-none cursor-pointer">
              {t('saveRoutineBtn')}
            </button>
          )}
        </div>

        {showRoutineForm && (
          <div className="mb-4 flex gap-2">
            <input type="text" placeholder={t('routineNamePlaceholder')} value={routineName} onChange={e => setRoutineName(e.target.value)} className="flex-1 p-2 border-2 border-gray-100 rounded-lg text-sm outline-none focus:border-indigo-500 bg-white" />
            <button onClick={handleSaveRoutine} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-xs border-none cursor-pointer">{t('ok')}</button>
          </div>
        )}

        {sessionExercises.length === 0 ? (
          <div className="text-center py-10 text-gray-400 font-medium text-sm">
            {t('noExercises')}
          </div>
        ) : (
          <div className="space-y-4">
            {sessionExercises.map((exo, index) => (
              <div key={index} className="border-2 border-gray-100 p-4 rounded-xl relative bg-gray-50">
                <button onClick={() => removeExercise(index)} className="absolute top-2 right-2 text-rose-500 font-bold bg-white w-6 h-6 rounded-full flex items-center justify-center border border-gray-100 cursor-pointer">×</button>
                <input 
                  type="text" 
                  placeholder={t('exerciseNamePlaceholder')} 
                  value={exo.name} 
                  onChange={(e) => updateExercise(index, 'name', e.target.value)} 
                  onBlur={(e) => handleExerciseBlur(index, e.target.value)}
                  className="w-full mb-3 p-2 border-2 border-white rounded-lg text-sm font-bold outline-none focus:border-emerald-500 bg-white" 
                />
                <div className="space-y-2">
                  {exo.sets.map((set, sIndex) => (
                    <div key={sIndex} className="flex gap-2 items-center">
                      <span className="text-xs font-bold text-gray-400 w-4">{sIndex + 1}</span>
                      <input type="number" min="0" step="0.5" placeholder="Kg" value={set.weight} onChange={(e) => updateSet(index, sIndex, 'weight', e.target.value)} className="flex-1 p-2 rounded-lg border border-gray-100 text-center text-sm outline-none bg-white" />
                      <span className="text-xs font-bold text-gray-400">×</span>
                      <input type="number" min="0" placeholder="Reps" value={set.reps} onChange={(e) => updateSet(index, sIndex, 'reps', e.target.value)} className="flex-1 p-2 rounded-lg border border-gray-100 text-center text-sm outline-none bg-white" />
                    </div>
                  ))}
                </div>
                <button onClick={() => addSet(index)} className="w-full mt-3 bg-white text-emerald-600 py-2 rounded-lg text-xs font-bold border border-emerald-100 cursor-pointer">{t('addSetBtn')}</button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <button onClick={addExercise} className="w-full bg-gray-100 text-gray-600 py-3 rounded-xl font-bold text-sm border-none cursor-pointer hover:bg-gray-200 transition-colors">
            {t('newExerciseBtn')}
          </button>
          {sessionExercises.length > 0 && (
            <button onClick={finishSession} className="w-full bg-emerald-500 text-white py-4 rounded-xl font-black text-sm shadow-lg shadow-emerald-200 border-none cursor-pointer hover:bg-emerald-400 transition-colors">
              {t('finishSessionBtn')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SportTracker;