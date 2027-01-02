"use client";

import React from "react";
import { Trash2, Pencil, ArrowUp, ArrowDown } from "lucide-react";
import { renderPrepIcon } from "@/src/components/admin/admin_helpers";

export interface PrepSubjectsListCardProps {
  prepSubjectsList: any[];
  editingPrepId: string | null;
  handleMovePrepSerial: (idx: number, direction: "up" | "down") => void;
  handleEditPrep: (prep: any) => void;
  handleDeletePrep: (id: string, bnName?: string) => void;
  handleMovePrepSubSubjectInList: (prepIdx: number, subIdx: number, direction: "up" | "down") => void;
  handleDeletePrepSubSubjectInList: (prepIdx: number, subIdx: number) => void;
}

const PrepSubjectsListCard = React.memo(function PrepSubjectsListCard({
  prepSubjectsList,
  editingPrepId,
  handleMovePrepSerial,
  handleEditPrep,
  handleDeletePrep,
  handleMovePrepSubSubjectInList,
  handleDeletePrepSubSubjectInList,
}: PrepSubjectsListCardProps) {
  return (
    <div className="lg:col-span-6 space-y-4">
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
            প্রিপারেশন সাবজেক্টস ({prepSubjectsList.length})
          </h3>
          <span className="text-[10px] font-bold text-slate-400">
            সিরিয়াল অর্ডার কন্ট্রোল
          </span>
        </div>

        <div className="space-y-3">
          {prepSubjectsList.length === 0 ? (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs">
              কোনো প্রিপারেশন সাবজেক্ট নেই। বামপাশের ফর্ম থেকে যুক্ত করুন।
            </div>
          ) : (
            prepSubjectsList.map((prep, idx) => {
              const totalSub2Count = (prep.subSubjects || []).reduce(
                (acc: number, sub: any) => acc + (sub.subCategories2?.length || 0),
                0
              );
              return (
                <div
                  key={prep.id}
                  className={`bg-white border ${
                    editingPrepId === prep.id ? "border-purple-600 ring-2 ring-purple-600/10" : "border-slate-100"
                  } rounded-2xl p-3.5 shadow-xs hover:shadow-md transition-all space-y-2.5`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Serial re-ordering controls */}
                      <div className="flex flex-col items-center justify-center gap-0.5 bg-slate-50 border border-slate-100 rounded-xl p-1 shrink-0">
                        <button
                          onClick={() => handleMovePrepSerial(idx, "up")}
                          disabled={idx === 0}
                          className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                          title="উপরে সরান"
                        >
                          <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                        </button>
                        <span className="text-[10px] font-mono font-black text-slate-700">
                          #{prep.serial || idx + 1}
                        </span>
                        <button
                          onClick={() => handleMovePrepSerial(idx, "down")}
                          disabled={idx === prepSubjectsList.length - 1}
                          className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                          title="নিচে সরান"
                        >
                          <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                        </button>
                      </div>

                      {/* Subject Icon & Title */}
                      <div
                        className={`w-10 h-10 ${prep.bg || "bg-purple-50"} rounded-xl flex items-center justify-center ${prep.text || "text-purple-600"} shrink-0 font-extrabold`}
                      >
                        {renderPrepIcon(prep.icon, "w-5 h-5 stroke-[2.2px]")}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-extrabold text-xs text-slate-900">
                            {prep.bnName && prep.bnName !== prep.name
                              ? `${prep.bnName} (${prep.name})`
                              : prep.name || prep.bnName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                          <span>Level 2: {(prep.subSubjects || []).length}টি</span>
                          <span>•</span>
                          <span>Level 3: {totalSub2Count}টি টপিক</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleEditPrep(prep)}
                        className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>এডিট</span>
                      </button>
                      <button
                        onClick={() => handleDeletePrep(prep.id, prep.bnName)}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Sub-subjects reorder list */}
                  {(prep.subSubjects || []).length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      {prep.subSubjects!.map((subItem: any, sIdx: number) => (
                        <div
                          key={subItem.id || sIdx}
                          className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-700"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-mono text-slate-400 shrink-0">#{sIdx + 1}</span>
                            <span className="truncate">{subItem.name}</span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              disabled={sIdx === 0}
                              onClick={() => handleMovePrepSubSubjectInList(idx, sIdx, "up")}
                              className="p-1 hover:bg-white text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                              title="উপরে তুলুন"
                            >
                              <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                            </button>
                            <button
                              type="button"
                              disabled={sIdx === prep.subSubjects!.length - 1}
                              onClick={() => handleMovePrepSubSubjectInList(idx, sIdx, "down")}
                              className="p-1 hover:bg-white text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                              title="নিচে নামান"
                            >
                              <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePrepSubSubjectInList(idx, sIdx)}
                              className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg cursor-pointer ml-0.5"
                              title="সাব-সাবজেক্ট ডিলিট করুন"
                            >
                              <Trash2 className="w-3 h-3 stroke-[2.5px]" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
});

export default PrepSubjectsListCard;
