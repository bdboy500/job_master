"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { type AdminOffer } from "@/src/components/admin/admin_helpers";

interface AdminOffersTabProps {
  offers: AdminOffer[];
  onSaveOffers: (updatedOffers: AdminOffer[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

export default function AdminOffersTab({
  offers,
  onSaveOffers,
  onNotify,
}: AdminOffersTabProps) {
  const [newOfferTitle, setNewOfferTitle] = useState("");
  const [newOfferDesc, setNewOfferDesc] = useState("");
  const [newOfferActive, setNewOfferActive] = useState(true);

  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferTitle.trim() || !newOfferDesc.trim()) {
      onNotify("error", "অফারের শিরোনাম এবং বিবরণ উভয়ই প্রদান করুন।");
      return;
    }

    const newOffer: AdminOffer = {
      id: `o-${Date.now()}`,
      title: newOfferTitle.trim(),
      description: newOfferDesc.trim(),
      active: newOfferActive,
    };

    const updated = [newOffer, ...offers];
    onSaveOffers(updated);

    setNewOfferTitle("");
    setNewOfferDesc("");
    setNewOfferActive(true);
    onNotify("success", "নতুন অফার ব্যানারটি সফলভাবে তৈরি করা হয়েছে!");
  };

  const toggleOfferActive = (offerId: string) => {
    const updated = offers.map((offer) => {
      if (offer.id === offerId) {
        const nextActive = !offer.active;
        onNotify(
          "success",
          `ব্যানার "${offer.title.slice(0, 20)}..." ${nextActive ? "চালু" : "বন্ধ"} করা হয়েছে।`
        );
        return { ...offer, active: nextActive };
      }
      return offer;
    });
    onSaveOffers(updated);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Add Offer Form Card */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
          <div className="w-7 h-7 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center shrink-0">
            <Plus className="w-4 h-4 stroke-[2.5px]" />
          </div>
          <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
            নতুন অফার ও প্রমোশনাল ব্যানার যোগ করুন
          </h3>
        </div>

        <form onSubmit={handleAddOffer} className="space-y-4">
          {/* Title */}
          <div className="space-y-1">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              ব্যানার শিরোনাম (Title)
            </label>
            <input
              type="text"
              placeholder="যেমন: 🔥 বিসিএস মেগা কোর্স ২০% ছাড়!"
              value={newOfferTitle}
              onChange={(e) => setNewOfferTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              বিস্তারিত অফার বিবরণ (Description)
            </label>
            <textarea
              placeholder="অফারটির বিশদ বিবরণ, কুপন কোড এবং শেষ হওয়ার সময়সীমা ইত্যাদি সুন্দর করে উল্লেখ করুন..."
              value={newOfferDesc}
              onChange={(e) => setNewOfferDesc(e.target.value)}
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 resize-none"
              required
            />
          </div>

          {/* Toggle Active state immediately */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="offer-active-checkbox"
              checked={newOfferActive}
              onChange={(e) => setNewOfferActive(e.target.checked)}
              className="w-4.5 h-4.5 rounded border-slate-300 text-[#129AE8] focus:ring-[#129AE8] cursor-pointer"
            />
            <label
              htmlFor="offer-active-checkbox"
              className="text-xs font-bold text-slate-600 cursor-pointer select-none"
            >
              তৈরি করার সাথে সাথে ব্যানারটি সরাসরি ওয়েবসাইটে লাইভ দেখান
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/10 cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            ব্যানার যুক্ত করুন
          </button>
        </form>
      </div>

      {/* Offers List Display Grid */}
      <div className="space-y-3">
        <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider pl-1">
          বর্তমান সচল ও অচল ব্যানারসমূহ
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className={`bg-white border rounded-[2rem] p-5 shadow-sm transition-all space-y-3 ${
                offer.active ? "border-blue-100" : "border-slate-100 opacity-75"
              }`}
            >
              <div className="flex justify-between items-start gap-3">
                <div className="space-y-1 text-left">
                  <span
                    className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                      offer.active
                        ? "bg-blue-50 text-[#129AE8] border border-blue-100"
                        : "bg-slate-100 text-slate-400 border border-transparent"
                    }`}
                  >
                    {offer.active ? "ACTIVE BANNER" : "INACTIVE"}
                  </span>
                  <h4 className="text-xs sm:text-sm font-black text-slate-800 leading-snug">
                    {offer.title}
                  </h4>
                </div>

                {/* Slide Toggle Switch */}
                <button
                  onClick={() => toggleOfferActive(offer.id)}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-1 shrink-0 ${
                    offer.active ? "bg-[#129AE8]" : "bg-slate-300"
                  }`}
                  title="ব্যানার স্ট্যাটাস পরিবর্তন করুন"
                >
                  <span
                    className={`w-4 h-4 bg-white rounded-full shadow-sm transition-all transform ${
                      offer.active ? "translate-x-5" : "translate-x-0"
                    }`}
                  ></span>
                </button>
              </div>

              <p className="text-[11px] text-slate-500 font-semibold leading-relaxed text-left">
                {offer.description}
              </p>

              <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold text-slate-400">
                <span>ID: {offer.id}</span>
                <span className={offer.active ? "text-blue-600" : "text-slate-400"}>
                  {offer.active ? "● লাইভ প্রদর্শিত হচ্ছে" : "● ড্রাফট মোডে রয়েছে"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
