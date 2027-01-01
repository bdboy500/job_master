"use client";

import React from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import type { RoutineItem } from "@/src/lib/home_helpers";

interface HomeRoutineScreenProps {
  routineTasks: RoutineItem[];
  completedRoutineCount: number;
  routinePercentage: number;
  newRoutineText: string;
  setNewRoutineText: (text: string) => void;
  newRoutineCategory: string;
  setNewRoutineCategory: (cat: string) => void;
  handleAddRoutine: (e: React.FormEvent) => void;
  handleToggleRoutine: (id: string) => void;
  handleDeleteRoutine: (id: string) => void;
}

export default function HomeRoutineScreen({
  routineTasks,
  completedRoutineCount,
  routinePercentage,
  newRoutineText,
  setNewRoutineText,
  newRoutineCategory,
  setNewRoutineCategory,
  handleAddRoutine,
  handleToggleRoutine,
  handleDeleteRoutine,
}: HomeRoutineScreenProps) {
  return (
    <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in">
      <div className="space-y-1">
        <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">Daily routine</h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Plan your exam success checklist
        </p>
      </div>

      {/* Progress HUD Ring */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-[2rem] p-5 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <span className="text-[9px] font-bold tracking-widest text-blue-400 uppercase">
            TODAY&apos;S PROGRESS
          </span>
          <h4 className="text-xl font-black">{routinePercentage}% Completed</h4>
          <p className="text-[10px] text-slate-300 font-medium">
            {completedRoutineCount} of {routineTasks.length} tasks finished
          </p>
        </div>

        <div className="w-14 h-14 rounded-full border-4 border-slate-700 border-t-blue-600 flex items-center justify-center font-mono font-black text-sm text-blue-400">
          {completedRoutineCount}/{routineTasks.length}
        </div>
      </div>

      {/* Add Custom Routine Task form */}
      <form
        onSubmit={handleAddRoutine}
        className="bg-white border border-slate-100 rounded-[1.5rem] p-4 shadow-sm space-y-3"
      >
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Add custom preparation task
        </span>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="যেমন: ১০টি গণিত সমাধান করব..."
            value={newRoutineText}
            onChange={(e) => setNewRoutineText(e.target.value)}
            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs focus:outline-none focus:border-blue-600/40"
          />
          <select
            value={newRoutineCategory}
            onChange={(e) => setNewRoutineCategory(e.target.value)}
            className="px-2.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-600 focus:outline-none"
          >
            <option value="GK">GK</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Bangla">Bangla</option>
            <option value="English">English</option>
            <option value="Primary">Primary</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-[#129AE8] text-white font-extrabold text-[10px] rounded-xl tracking-wider uppercase hover:bg-blue-700 transition-colors flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add to study routine
        </button>
      </form>

      {/* Routine Checklist List */}
      <div className="space-y-2.5">
        {routineTasks.map((task) => (
          <div
            key={task.id}
            className={`bg-white border rounded-[1.5rem] p-4 flex items-center justify-between transition-all shadow-sm ${
              task.completed ? "border-green-100 bg-green-50/10 opacity-75" : "border-slate-100"
            }`}
          >
            <div className="flex items-center gap-3 flex-1 pr-4">
              <button
                type="button"
                onClick={() => handleToggleRoutine(task.id)}
                className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                  task.completed
                    ? "bg-green-500 border-green-500 text-white"
                    : "border-slate-300 hover:border-blue-600 bg-white"
                }`}
              >
                {task.completed && <Check className="w-3.5 h-3.5 stroke-[3.5px]" />}
              </button>

              <div className="space-y-0.5">
                <span className="text-[8px] font-extrabold text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded uppercase">
                  {task.category}
                </span>
                <p
                  className={`text-xs font-semibold leading-relaxed ${
                    task.completed ? "line-through text-slate-400" : "text-slate-700"
                  }`}
                >
                  {task.title}
                </p>
              </div>
            </div>

            <button
              onClick={() => handleDeleteRoutine(task.id)}
              className="p-1 text-slate-300 hover:text-red-500 active:scale-90 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
