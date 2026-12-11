import { useEffect, useState } from 'react';

// Sizes a coach starts from; anything else is set inside the builder.
const SIZES = [
  { label: 'One workout', detail: '1 day', weeks: 1, days: 1 },
  { label: '1 week', detail: '3 days', weeks: 1, days: 3 },
  { label: '4 weeks', detail: '3 days a week', weeks: 4, days: 3 },
  { label: '4 weeks', detail: '4 days a week', weeks: 4, days: 4 },
  { label: '12 weeks', detail: '3 days a week', weeks: 12, days: 3 },
];

export default function WelcomeScreen({ onNewProgram, onManagePrograms, onManageTravelWorkouts, onManageVideos, builderUser, onLogout }) {
  // Wake up the backend while the user browses (cold-start mitigation).
  // Must be the absolute Flask URL: a relative /api/* path goes through the
  // Netlify proxy to the retired WordPress host and 403s, warming nothing.
  // /api/health is GET-only and hits the DB, so it warms the connection pool too.
  useEffect(() => {
    fetch('https://app.bestrongagain.com/api/health').catch(() => {});
  }, []);
  const [sizing, setSizing] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-5 py-10">
      <div className="bg-white rounded-2xl shadow-lg px-8 py-12 max-w-md w-full text-center">
        {builderUser && (
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-gray-500">{builderUser.studio
              ? <>{builderUser.first_name} · building for <b>{builderUser.studio_name}</b></>
              : <>{builderUser.first_name} ({builderUser.role})</>}</span>
            {onLogout && <button onClick={onLogout} className="text-sm text-gray-400 hover:text-gray-600 cursor-pointer bg-transparent border-none">Logout</button>}
          </div>
        )}
        <h1 className="text-3xl font-bold bg-gradient-to-r from-[#1d6fe8] to-[#0b3d91] bg-clip-text text-transparent mb-3">
          Workout Program Builder
        </h1>
        <p className="text-base text-gray-500 leading-relaxed mb-9">
          Design custom workout programs with blocks, supersets, circuits, and more.
          Build once, train for weeks.
        </p>
        <div className="flex flex-col gap-3.5">
          {!sizing ? (
            <button
              className="w-full bg-gradient-to-br from-[#1d6fe8] to-[#0b3d91] text-white border-none rounded-xl py-3.5 px-7 text-base font-semibold cursor-pointer transition-opacity duration-200 hover:opacity-90"
              onClick={() => setSizing(true)}
            >
              Build New Program
            </button>
          ) : (
            <div className="rounded-xl border-2 border-[#1d6fe8] p-3 text-left">
              <div className="text-sm font-semibold text-gray-700 mb-2 px-1">How long is it? You can change it later.</div>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map((s) => (
                  <button
                    key={`${s.weeks}-${s.days}`}
                    className="bg-[#1d6fe8]/10 hover:bg-[#1d6fe8]/20 text-[#0b3d91] border-none rounded-lg py-2.5 px-3 cursor-pointer text-left"
                    onClick={() => onNewProgram({ weeks: s.weeks, days: s.days })}
                  >
                    <span className="block text-[15px] font-bold">{s.label}</span>
                    <span className="block text-[12px] text-gray-500">{s.detail}</span>
                  </button>
                ))}
              </div>
              <button className="mt-2 text-sm text-gray-400 bg-transparent border-none cursor-pointer" onClick={() => setSizing(false)}>Cancel</button>
            </div>
          )}
          <button
            className="w-full bg-transparent text-[#1d6fe8] border-2 border-[#1d6fe8] rounded-xl py-3 px-7 text-base font-semibold cursor-pointer transition-colors duration-200 hover:bg-[#1d6fe8]/10"
            onClick={onManagePrograms}
          >
            Manage Programs
          </button>
          {/* Capture, not media management. The whole reason this lives on the
              welcome screen is that an exercise you just thought of has to get
              written down NOW — going Build New Program → add straight set →
              add custom exercise is four steps too many to survive the idea.
              Sits with the other primary actions and says what it does. */}
          {onManageVideos && (
            <button
              className="w-full bg-transparent text-[#047857] border-2 border-[#10b981] rounded-xl py-3 px-7 text-base font-semibold cursor-pointer transition-colors duration-200 hover:bg-[#10b981]/10"
              onClick={onManageVideos}
            >
              ➕ Add an Exercise
              <span className="block text-[12px] font-medium text-gray-400 mt-0.5">
                jot it down, film it, file it
              </span>
            </button>
          )}
          {/* A studio trainer (Glen, 2026-12-08) builds programs for the studio's iPad, nothing else:
              videos yes (they're the studio's, and Glen's by the video agreement);
              travel workouts and the coach platform are Glen's. */}
          {!builderUser?.studio && <button
            className="w-full bg-gradient-to-br from-orange-500 to-orange-600 text-white border-none rounded-xl py-3 px-7 text-base font-semibold cursor-pointer transition-opacity duration-200 hover:opacity-90"
            onClick={onManageTravelWorkouts}
          >
            Travel Workouts
          </button>}
        </div>
        {/* The way back is the strip at the top of every page now. */}
      </div>
    </div>
  );
}
