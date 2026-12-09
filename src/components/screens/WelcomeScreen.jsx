import { useEffect } from 'react';

export default function WelcomeScreen({ onNewProgram, onManagePrograms, onManageTravelWorkouts, onManageVideos, builderUser, onLogout }) {
  // Wake up the backend while the user browses (cold-start mitigation).
  // Must be the absolute Flask URL: a relative /api/* path goes through the
  // Netlify proxy to the retired WordPress host and 403s, warming nothing.
  // /api/health is GET-only and hits the DB, so it warms the connection pool too.
  useEffect(() => {
    fetch('https://app.bestrongagain.com/api/health').catch(() => {});
  }, []);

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
          <button
            className="w-full bg-gradient-to-br from-[#1d6fe8] to-[#0b3d91] text-white border-none rounded-xl py-3.5 px-7 text-base font-semibold cursor-pointer transition-opacity duration-200 hover:opacity-90"
            onClick={onNewProgram}
          >
            Build New Program
          </button>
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
        {!builderUser?.studio && <a
          href="https://app.bestrongagain.com/dashboard"
          className="inline-block mt-6 text-sm text-gray-400 hover:text-[#1d6fe8] transition-colors duration-200 no-underline"
        >
          ← Coach Platform
        </a>}
      </div>
    </div>
  );
}
