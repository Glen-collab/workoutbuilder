import { useMemo } from 'react';
import { checkProgram } from '../../utils/checkProgram';

// The exercises to look at before the totals can be trusted.
export default function CheckList({ blocks, allWorkouts, currentWeek, currentDay }) {
  const list = useMemo(() => checkProgram({ ...allWorkouts, [`${currentWeek}-${currentDay}`]: blocks }), [allWorkouts, blocks, currentWeek, currentDay]);
  if (!list.length) return null;
  return (
    <details className="mt-5 bg-amber-50 border border-amber-300 rounded-xl p-4 text-amber-900">
      <summary className="font-bold text-[15px] cursor-pointer">{list.length} {list.length === 1 ? 'exercise' : 'exercises'} to check</summary>
      <ul className="mt-2 text-[14px] list-none p-0">
        {list.map((f) => (
          <li key={f.name + f.problem} className="py-1.5 border-t border-amber-200">
            <b>{f.name}</b> {f.problem}. Week {f.days[0].replace('-', ', day ')}{f.days.length > 1 ? ` and ${f.days.length - 1} more ${f.days.length === 2 ? 'day' : 'days'}` : ''}
          </li>
        ))}
      </ul>
    </details>
  );
}
