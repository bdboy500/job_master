"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { Play, BookOpen, Calculator, FileText, ClipboardList, Trash2, Sparkles, Share2 } from "lucide-react";
import { QUIZ_QUESTIONS } from "@/src/data";
import { BANGLA_QUESTIONS, ENGLISH_QUESTIONS, SCIENCE_QUESTIONS, MATH_QUESTIONS } from "@/src/lib/home_helpers";

export default function HomeTestsScreen() {
  const {
    handleClearTestHistory,
    handleShareLink,
    isUsingFallback,
    questions,
    startQuizFlow,
    takenTests,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in">
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">Exam Results & Tests</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your last exam performance & mock test bank</p>
              </div>

              {/* Last Exam Results Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-[#1E293B] tracking-tight flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-blue-600" />
                    Last Exam Results
                  </h3>
                  {takenTests.length > 0 && (
                    <button 
                      onClick={handleClearTestHistory}
                      className="text-[10px] font-bold text-[#64748B] hover:text-red-500 hover:underline flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Clear History
                    </button>
                  )}
                </div>

                {takenTests.length === 0 ? (
                  <div className="bg-white border border-slate-100 rounded-3xl p-5 text-center text-slate-400 text-xs">
                    No exam results yet. Complete a quiz to see your score here!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {takenTests.map((test) => (
                      <div 
                        key={test.id}
                        className="bg-white border border-slate-100 rounded-3xl p-4 flex items-center justify-between shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#EDF7FD] rounded-xl flex items-center justify-center text-blue-700 shrink-0">
                            <FileText className="w-5 h-5 stroke-[2px]" />
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-[#334155] leading-snug">
                              {test.name}
                            </h4>
                            <p className="text-[10px] font-bold text-[#94A3B8] mt-0.5">
                              Score: {test.score}/{test.total} • {test.time}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-extrabold text-green-600">
                            {test.percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Main test center banner */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2rem] p-5 text-white shadow-sm flex items-center justify-between relative overflow-hidden">
                <div className="space-y-1 relative z-10 max-w-[180px]">
                  <span className="text-[8px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full tracking-wider uppercase">FEATURED TEST</span>
                  <h4 className="text-sm font-black leading-snug">45th BCS International Affairs</h4>
                  <p className="text-[10px] text-white/80 leading-snug font-medium">Full set with 31 mock questions from database.</p>
                </div>
                
                <div className="flex items-center gap-2 relative z-10">
                  <button 
                    onClick={() => {
                      handleShareLink({
                        view: "quiz",
                        id: "45th BCS International Affairs",
                        title: "45th BCS International Affairs Mock Test",
                        text: "JobMaster এ 45th BCS International Affairs মক টেস্ট দিন!"
                      });
                    }}
                    className="px-3 py-1.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-xl transition-all active:scale-90 cursor-pointer flex items-center gap-1.5 text-xs font-black"
                    title="টেস্ট লিংক শেয়ার করুন"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <button 
                    onClick={() => startQuizFlow("General Quiz Game", "45th BCS International Affairs", isUsingFallback ? QUIZ_QUESTIONS : questions)}
                    className="bg-white hover:bg-slate-50 text-blue-600 font-extrabold text-[10px] px-4.5 py-3 rounded-xl shadow cursor-pointer"
                  >
                    Launch Quiz
                  </button>
                </div>

                <div className="absolute top-[-30px] right-[-30px] w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
              </div>

              {/* Grid lists of other subject exams */}
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">Choose Question bank</span>
                
                <div className="space-y-3">
                  
                  {/* Test choice 1: Daily GK Challenge */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-700 shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">General Knowledge Daily Challenge</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">31 Questions • GK & Bangladesh Studies</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Daily Challenge",
                            title: "General Knowledge Daily Challenge",
                            text: "JobMaster Daily GK Challenge এ অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-600 hover:text-blue-700 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("General Quiz Game", "Daily Challenge", QUIZ_QUESTIONS)}
                        className="p-2 hover:bg-blue-50 text-blue-700 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Test choice 2: Quantitative Aptitude */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                        <Calculator className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">Mathematics Practice Series #12</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">3 Questions • Equations & Geometry</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Mathematics",
                            title: "Mathematics Practice Series #12",
                            text: "JobMaster গণিত প্র্যাকটিস টেস্টে অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-600 hover:text-blue-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("Mathematics practice #12", "Equations & Geometry", MATH_QUESTIONS)}
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Test choice 3: Bangla & English Literature */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">Bangla & English Literature Mock</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">6 Questions • Grammar & authors</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Bangla",
                            title: "Bangla & English Literature Mock",
                            text: "JobMaster বাংলা ও ইংরেজি লিটারেচার মক টেস্টে অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-purple-50 border border-slate-200 text-slate-600 hover:text-purple-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("Bangla & English Mastery", "Grammar & Authors", [...BANGLA_QUESTIONS, ...ENGLISH_QUESTIONS])}
                        className="p-2 hover:bg-purple-50 text-purple-600 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Test choice 4: General Science */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">General Science Mock</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">5 Questions • Anatomy & Environment</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Science",
                            title: "General Science Mock Test",
                            text: "JobMaster সাধারণ বিজ্ঞান মক টেস্টে অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-green-50 border border-slate-200 text-slate-600 hover:text-green-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("General Science Mock", "Anatomy & Climate", SCIENCE_QUESTIONS)}
                        className="p-2 hover:bg-green-50 text-green-600 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
  );
}
