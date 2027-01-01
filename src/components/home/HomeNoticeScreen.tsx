"use client";

import React from "react";
import { Bell } from "lucide-react";

export default function HomeNoticeScreen() {
  return (
    <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12 text-left">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center text-[#129AE8] shrink-0">
            <Bell className="w-5 h-5 stroke-[2.2px]" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-800">Notice & Notifications</h3>
            <p className="text-xs font-semibold text-slate-400">
              সকল নোটিশ, নোটিফিকেশন ও গুরুত্বপূর্ণ আপডেট
            </p>
          </div>
        </div>
      </div>

      {/* List of Notices */}
      <div className="space-y-3 pt-1">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#129AE8] bg-blue-50 px-2.5 py-0.5 rounded-full uppercase border border-blue-200">
              {"\uD83D\uDD14"} স্পেশাল আপডেট
            </span>
            <span className="text-[11px] font-bold text-slate-400">আজ, ১০:৩০ AM</span>
          </div>
          <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
            বিসিএস প্রিলিমিনারি ৪৫তম ও ৪৬তম স্পেশাল মডেল টেস্ট যুক্ত করা হয়েছে!
          </h4>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            সকল চাকরি প্রত্যাশীদের সুবিধার্থে বিসিএস ক্যাডার পরীক্ষার সিলেবাস ভিত্তিক সম্পূর্ণ নতুন বিষয়ভিত্তিক মক টেস্ট এবং ব্যাখ্যাসহ উত্তরপত্র যুক্ত করা হয়েছে। এখনই প্রস্তুতি নিন।
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase border border-blue-200">
              {"\uD83C\uDFC6"} ফল প্রকাশ
            </span>
            <span className="text-[11px] font-bold text-slate-400">গতকাল, ৮:০০ PM</span>
          </div>
          <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
            সাপ্তাহিক লাইভ কুইজ প্রতিযোগিতার মেধা তালিকা ও ফল প্রকাশ
          </h4>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            গতকালের লাইভ কুইজ প্রতিযোগিতায় অংশগ্রহণকারী সকল পরীক্ষার্থীর মেধা তালিকা এবং সঠিক উত্তরপত্র ‘Result’ ট্যাবে আপডেট করা হয়েছে।
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-purple-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-2.5 py-0.5 rounded-full uppercase border border-purple-200">
              {"\uD83D\uDCC5"} রুটিন আপডেট
            </span>
            <span className="text-[11px] font-bold text-slate-400">২৫ জুলাই, ২০২৬</span>
          </div>
          <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
            ব্যাংক নিয়োগ ও শিক্ষক নিবন্ধন মক টেস্ট সময়সূচী
          </h4>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            প্রতিদিনের লাইভ কুইজ সকাল ৯:০০ টা থেকে শুরু হয়ে রাত ১১:০০ টা পর্যন্ত চালু থাকে। আপনার পছন্দের বিষয় নির্বাচন করে অংশ নিন।
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-green-200 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full uppercase border border-green-200">
              ✨ নতুন ফিচার
            </span>
            <span className="text-[11px] font-bold text-slate-400">২০ জুলাই, ২০২৬</span>
          </div>
          <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
            ডেইলি রুটিন ট্র্যাকার ও বিষয়ভিত্তিক পরীক্ষা মডিউল
          </h4>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            পড়ার অভ্যাস বজায় রাখতে এবং নিয়মিত মূল্যায়ন করতে হোম স্ক্রিনের &apos;Routine&apos; এবং &apos;Preparation Hub&apos; অপশন ব্যবহার করুন।
          </p>
        </div>
      </div>
    </div>
  );
}
