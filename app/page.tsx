"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Habit = {
  id: number;
  name: string;
  streak: number;
  completed_today: boolean;
};

export default function Home() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load habits from Supabase when the page opens
  useEffect(() => {
    fetchHabits();
  }, []);

  async function fetchHabits() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("habits")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      setError(error.message);
    } else if (data) {
      setHabits(data);
    }
    setLoading(false);
  }

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newHabit.trim();
    if (!trimmed) return;

    const { data, error } = await supabase
      .from("habits")
      .insert([{ name: trimmed, streak: 0, completed_today: false }])
      .select()
      .single();

    if (error) {
      setError(error.message);
    } else if (data) {
      setHabits([data, ...habits]);
      setNewHabit("");
    }
  }

  async function toggleHabit(habit: Habit) {
    const nowCompleted = !habit.completed_today;
    const newStreak = nowCompleted
      ? habit.streak + 1
      : Math.max(0, habit.streak - 1);

    const { error } = await supabase
      .from("habits")
      .update({ completed_today: nowCompleted, streak: newStreak })
      .eq("id", habit.id);

    if (error) {
      setError(error.message);
    } else {
      setHabits(
        habits.map((h) =>
          h.id === habit.id
            ? { ...h, completed_today: nowCompleted, streak: newStreak }
            : h
        )
      );
    }
  }

  async function deleteHabit(id: number) {
    const { error } = await supabase.from("habits").delete().eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      setHabits(habits.filter((h) => h.id !== id));
    }
  }

  const completedCount = habits.filter((h) => h.completed_today).length;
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

        {/* Error Banner */}
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-300">
            Database error: {error}
          </div>
        )}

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
          {loading ? (
            <div className="rounded-xl border border-zinc-800 p-8 text-center text-zinc-500 text-sm">
              Loading habits...
            </div>
          ) : habits.length === 0 ? (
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
                    onClick={() => toggleHabit(habit)}
                    aria-label={`Toggle ${habit.name}`}
                    className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                      habit.completed_today
                        ? "bg-emerald-500 border-emerald-500 text-zinc-950"
                        : "border-zinc-600 hover:border-emerald-400"
                    }`}
                  >
                    {habit.completed_today && (
                      <span className="text-xs font-bold">✓</span>
                    )}
                  </button>
                  <span
                    className={`text-sm font-medium truncate ${
                      habit.completed_today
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