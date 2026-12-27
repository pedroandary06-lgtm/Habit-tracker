"use client";

import { useState } from "react";

type Habit = {
  id: number;
  name: string;
  streak: number;
  completedToday: boolean;
};

const INITIAL_HABITS: Habit[] = [
  { id: 1, name: "Drink 2L of water", streak: 5, completedToday: true },
  { id: 2, name: "Read for 20 minutes", streak: 3, completedToday: false },
  { id: 3, name: "Workout / Walk 30 mins", streak: 12, completedToday: false },
];

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [newHabit, setNewHabit] = useState("");

  function addHabit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newHabit.trim();
    if (!trimmed) return;

    const habit: Habit = {
      id: Date.now(),
      name: trimmed,
      streak: 0,
      completedToday: false,
    };

    setHabits([habit, ...habits]);
    setNewHabit("");
  }

  function toggleHabit(id: number) {
    setHabits(
      habits.map((habit) => {
        if (habit.id !== id) return habit;
        const nowCompleted = !habit.completedToday;
        return {
          ...habit,
          completedToday: nowCompleted,
          streak: nowCompleted ? habit.streak + 1 : Math.max(0, habit.streak - 1),
        };
      })
    );
  }

  function deleteHabit(id: number) {
    setHabits(habits.filter((habit) => habit.id !== id));
  }

  const completedCount = habits.filter((h) => h.completedToday).length;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4">
      <div className="max-w-xl mx-auto space-y-8">
        {/* Header */}
        <header className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Habit Tracker</h1>
          <p className="text-zinc-400 text-sm">
            Build consistency one day at a time.
          </p>
        </header>

        {/* Stats Row */}
        <section className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
            <p className="text-xs uppercase tracking-wider text-zinc-400">
              Completed Today
            </p>
            <p className="text-2xl font-semibold mt-1">
              {completedCount}{" "}
              <span className="text-zinc-500 text-base font-normal">
                / {habits.length}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
            <p className="text-xs uppercase tracking-wider text-zinc-400">
              Best Streak
            </p>
            <p className="text-2xl font-semibold mt-1 text-amber-400">
              {bestStreak} days
            </p>
          </div>
        </section>

        {/* Add Habit Form */}
        <form onSubmit={addHabit} className="flex gap-2">
          <input
            type="text"
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="Add a new habit (e.g., Meditate 10 mins)..."
            className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm px-5 py-2.5 transition-colors cursor-pointer"
          >
            Add
          </button>
        </form>

        {/* Habits List */}
        <section className="space-y-3">
          {habits.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-8 text-center text-zinc-500 text-sm">
              No habits yet. Add one above to start your streak!
            </div>
          ) : (
            habits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition-colors hover:border-zinc-700"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => toggleHabit(habit.id)}
                    aria-label={`Toggle ${habit.name}`}
                    className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                      habit.completedToday
                        ? "bg-emerald-500 border-emerald-500 text-zinc-950"
                        : "border-zinc-600 hover:border-emerald-400"
                    }`}
                  >
                    {habit.completedToday && (
                      <span className="text-xs font-bold">✓</span>
                    )}
                  </button>
                  <span
                    className={`text-sm font-medium truncate ${
                      habit.completedToday
                        ? "line-through text-zinc-500"
                        : "text-zinc-100"
                    }`}
                  >
                    {habit.name}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    🔥 {habit.streak}d
                  </span>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    aria-label={`Delete ${habit.name}`}
                    className="text-xs text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}