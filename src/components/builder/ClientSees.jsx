import { useMemo } from 'react';
import { clientSees } from '../../utils/clientSees';

// One line under each exercise: what the client's app will say, and which boxes it will ask for.
export default function ClientSees({ exercise, blockType, mainMaxes }) {
  const seen = useMemo(() => clientSees(exercise, blockType, mainMaxes), [exercise, blockType, mainMaxes]);
  if (!seen) return null;
  return (
    <div className="-mt-1 mb-3 mx-1 px-3 py-2 rounded-md bg-[#667eea]/10 text-[13px] text-[#3b3f8f]">
      <span className="font-semibold">Client sees:</span> {seen.target || exercise.name}
      <span className="text-gray-500"> · {seen.boxes}</span>
      {seen.notes.length > 0 && <div className="text-gray-600 mt-0.5">{seen.notes.join(' · ')}</div>}
    </div>
  );
}
