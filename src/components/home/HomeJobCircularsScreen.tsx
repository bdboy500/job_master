"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { Check, ChevronDown, ChevronUp, Search, FileText, Users, ArrowLeft, Clock, Download, Newspaper, Building2, Eye, Image as ImageIcon, Copy } from "lucide-react";
import { detectCircularFileType, getCircularPreviewUrl, getCircularDownloadUrl, incrementJobCircularViewCount, postMatchesCircularCategory, getCircularPostCategoryIds, getCircularDeadlineStatus, isCircularAutoExpired, getCircularPublicViewDisplay } from "@/src/lib/job_circulars";
import { quizAudio } from "@/src/lib/audio";
import { triggerAndroidInterstitialAd } from "@/src/lib/android_bridge";

export default function HomeJobCircularsScreen() {
  const {
    circularApplyLinkCopied,
    circularSearchQuery,
    isCircularPostsLoading,
    jobCircularCategories,
    jobCircularPosts,
    liveTick,
    selectedCircularCategoryId,
    selectedCircularPost,
    setCircularApplyLinkCopied,
    setCircularSearchQuery,
    setJobCircularPosts,
    setSelectedCircularPost,
    setShowCircularApplyLinkBox,
    shouldRestoreNextScrollRef,
    showCircularApplyLinkBox,
    soundEnabled,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 py-2.5 sm:py-4 space-y-3.5 animate-fade-in pb-16 text-left">
              {(() => {
                const activeCats = [...jobCircularCategories]
                  .filter((c) => c.active !== false)
                  .sort((a, b) => (a.serial || 99) - (b.serial || 99));

                const activeCategoryObj = activeCats.find((c) => c.id === selectedCircularCategoryId) || null;
                const query = circularSearchQuery.trim().toLowerCase();

                const visiblePosts = [...jobCircularPosts]
                  .filter((post) => post.active !== false && !isCircularAutoExpired(post))
                  .filter((post) => postMatchesCircularCategory(post, selectedCircularCategoryId))
                  .filter((post) => {
                    if (!query) return true;
                    return (
                      post.title.toLowerCase().includes(query) ||
                      (post.organization || "").toLowerCase().includes(query) ||
                      (post.description || "").toLowerCase().includes(query)
                    );
                  })
                  .sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0));

                const activeDetailPost = selectedCircularPost
                  ? jobCircularPosts.find((p) => p.id === selectedCircularPost.id) || selectedCircularPost
                  : null;

                if (activeDetailPost) {
                  const detailCatNames = getCircularPostCategoryIds(activeDetailPost)
                    .map((cid) => jobCircularCategories.find((c) => c.id === cid)?.name)
                    .filter((name): name is string => Boolean(name));
                  const mediaUrl = (activeDetailPost.fileUrl || "").trim() ||
                    ((activeDetailPost.applyUrl || "").includes("drive.google.com") || /\.(pdf|png|jpe?g|webp)(\?|$)/i.test(activeDetailPost.applyUrl || "")
                      ? (activeDetailPost.applyUrl || "").trim()
                      : "");
                  const fileType = detectCircularFileType(mediaUrl || activeDetailPost.applyUrl, activeDetailPost.fileType);
                  const previewSrc = mediaUrl ? getCircularPreviewUrl(mediaUrl, fileType) : "";
                  const downloadHref = mediaUrl ? getCircularDownloadUrl(mediaUrl, activeDetailPost.title, fileType) : "";

                  return (
                    <div className="space-y-3.5 animate-fade-in">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            shouldRestoreNextScrollRef.current = true;
                            setSelectedCircularPost(null);
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-[#129AE8] hover:bg-blue-50 text-xs font-extrabold cursor-pointer shadow-2xs transition-colors"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>তালিকায় ফিরে যান</span>
                        </button>
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {(detailCatNames.length > 0 ? detailCatNames : ["নিয়োগ বিজ্ঞপ্তি"]).map((cName) => (
                            <span
                              key={cName}
                              className="text-[11px] font-black text-[#129AE8] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"
                            >
                              {cName}
                            </span>
                          ))}
                          <span
                            className={`text-[11px] font-black text-white px-2.5 py-1 rounded-lg ${
                              fileType === "image" ? "bg-indigo-600" : "bg-[#129AE8]"
                            }`}
                          >
                            {fileType === "image" ? "IMAGE" : "PDF"}
                          </span>
                        </div>
                      </div>

                      <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
                        <div className="space-y-1.5">
                          <h3 className="font-black text-base sm:text-lg text-slate-900 leading-snug">
                            {activeDetailPost.title}
                          </h3>
                          {activeDetailPost.organization && (
                            <p className="text-xs sm:text-sm font-bold text-[#129AE8] flex items-center gap-1.5">
                              <Building2 className="w-4 h-4 shrink-0" />
                              <span>{activeDetailPost.organization}</span>
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-blue-50/60 border border-blue-100 rounded-xl p-3 text-xs font-bold">
                          {(() => {
                            const detailDeadlineStatus = getCircularDeadlineStatus(activeDetailPost.deadline);
                            return (
                              <div className="text-slate-700 flex items-center gap-1.5">
                                <Clock
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    detailDeadlineStatus.status === "expired_grace"
                                      ? "text-rose-600"
                                      : "text-[#129AE8]"
                                  }`}
                                />
                                {detailDeadlineStatus.status === "expired_grace" ? (
                                  <span className="text-rose-600 font-extrabold">
                                    {detailDeadlineStatus.displayText}
                                  </span>
                                ) : (
                                  <span>আবেদনের শেষ তারিখঃ {detailDeadlineStatus.displayText}</span>
                                )}
                              </div>
                            );
                          })()}
                          {activeDetailPost.vacancies && (
                            <div className="text-slate-700 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>
                                পদসংখ্যাঃ <span className="text-black font-black">{activeDetailPost.vacancies}</span>
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          {downloadHref && (
                            <a
                              href={downloadHref}
                              download
                              onClick={() => {
                                triggerAndroidInterstitialAd("download_circular");
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs sm:text-sm font-black shadow-md shadow-blue-600/20 active:scale-[0.98] transition-all"
                            >
                              <Download className="w-4 h-4 shrink-0" />
                              <span>১ ক্লিকে ডাউনলোড করুন ({fileType === "image" ? "Image" : "PDF"})</span>
                            </a>
                          )}

                          {activeDetailPost.applyUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowCircularApplyLinkBox((prev) => !prev);
                                setCircularApplyLinkCopied(false);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-xs transition-all cursor-pointer active:scale-[0.98] ${
                                showCircularApplyLinkBox
                                  ? "bg-[#129AE8] hover:bg-[#0E82C6] text-white"
                                  : "bg-slate-900 hover:bg-slate-800 text-white"
                              }`}
                            >
                              <span>আবেদন লিংক দেখুন</span>
                              {showCircularApplyLinkBox ? (
                                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                              )}
                            </button>
                          )}
                        </div>

                        {activeDetailPost.applyUrl && showCircularApplyLinkBox && (
                          <div className="bg-slate-50 border border-blue-200 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2.5 animate-fade-in">
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <span className="text-[10px] font-black text-[#129AE8] block">
                                অনলাইন আবেদন লিংকঃ
                              </span>
                              <p className="text-xs font-bold text-slate-800 break-all select-all">
                                {activeDetailPost.applyUrl}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                const textToCopy = activeDetailPost.applyUrl || "";
                                let copiedOk = false;
                                try {
                                  if (navigator.clipboard && navigator.clipboard.writeText) {
                                    await navigator.clipboard.writeText(textToCopy);
                                    copiedOk = true;
                                  }
                                } catch {}
                                if (!copiedOk && typeof document !== "undefined") {
                                  try {
                                    const ta = document.createElement("textarea");
                                    ta.value = textToCopy;
                                    ta.setAttribute("readonly", "");
                                    ta.style.position = "fixed";
                                    ta.style.opacity = "0";
                                    document.body.appendChild(ta);
                                    ta.select();
                                    copiedOk = document.execCommand("copy");
                                    document.body.removeChild(ta);
                                  } catch {}
                                }
                                setCircularApplyLinkCopied(true);
                                if (soundEnabled) quizAudio.playClick();
                                setTimeout(() => setCircularApplyLinkCopied(false), 2500);
                              }}
                              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer border ${
                                circularApplyLinkCopied
                                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                  : "bg-white hover:bg-blue-50 text-[#129AE8] border-blue-200 shadow-2xs"
                              }`}
                            >
                              {circularApplyLinkCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 shrink-0" />
                                  <span>কপি হয়েছে</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 shrink-0" />
                                  <span>কপি করুন</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      {previewSrc && (
                        <div className="bg-white border border-blue-100 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5">
                          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                              {fileType === "image" ? (
                                <ImageIcon className="w-4 h-4 text-[#129AE8]" />
                              ) : (
                                <FileText className="w-4 h-4 text-[#129AE8]" />
                              )}
                              <span>সার্কুলার এর ছবি</span>
                            </div>
                            {downloadHref && (
                              <a
                                href={downloadHref}
                                download
                                onClick={() => {
                                  triggerAndroidInterstitialAd("download_circular");
                                  if (soundEnabled) quizAudio.playClick();
                                }}
                                className="text-[11px] font-extrabold text-[#129AE8] hover:underline flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                <span>ডাউনলোড করুন</span>
                              </a>
                            )}
                          </div>

                          {fileType === "image" ? (
                            <img
                              src={previewSrc}
                              alt={activeDetailPost.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-auto max-h-[75vh] object-contain rounded-xl bg-slate-50 border border-slate-100"
                            />
                          ) : (
                            <iframe
                              src={previewSrc}
                              title={activeDetailPost.title}
                              className="w-full h-[500px] sm:h-[640px] rounded-xl border border-slate-200 bg-slate-50"
                              allow="autoplay"
                            />
                          )}

                          <p className="text-[11px] font-semibold text-slate-500 text-center">
                            ফাইল প্রিভিউ লোড হতে দেরি হলে উপরের &ldquo;১ ক্লিকে ডাউনলোড করুন&rdquo; বাটনে ক্লিক করুন।
                          </p>
                        </div>
                      )}

                      {activeDetailPost.description && (
                        <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-xs">
                          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-line bg-slate-50/70 rounded-xl p-3 border border-slate-100">
                            {activeDetailPost.description}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <>
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={circularSearchQuery}
                        onChange={(e) => setCircularSearchQuery(e.target.value)}
                        placeholder={
                          activeCategoryObj
                            ? `${activeCategoryObj.name} বিভাগে পদ বা প্রতিষ্ঠানের নাম খুঁজুন...`
                            : "প্রতিষ্ঠান বা পদের নাম দিয়ে খুঁজুন..."
                        }
                        className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none shadow-2xs"
                      />
                    </div>

                    {/* Circular Posts List matching reference card format & JobMaster #129AE8 theme */}
                    {isCircularPostsLoading && visiblePosts.length === 0 ? (
                      <div className="space-y-2.5">
                        {[1, 2, 3].map((sk) => (
                          <div
                            key={sk}
                            className="bg-white border border-blue-100 rounded-2xl p-3.5 shadow-xs flex items-center gap-3 animate-pulse"
                          >
                            <div className="w-[54px] h-[62px] rounded-xl bg-slate-100 shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-3.5 bg-blue-100/70 rounded w-28" />
                              <div className="h-4 bg-slate-200 rounded w-5/6" />
                              <div className="h-3 bg-slate-100 rounded w-1/2" />
                              <div className="flex justify-between pt-1">
                                <div className="h-3 bg-slate-100 rounded w-1/3" />
                                <div className="h-3 bg-slate-100 rounded w-16" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : visiblePosts.length === 0 ? (
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-2.5 shadow-2xs">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#129AE8] flex items-center justify-center mx-auto">
                          <Newspaper className="w-6 h-6" />
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-800">
                          এই ক্যাটাগরিতে এখনো কোনো বিজ্ঞপ্তি প্রকাশ হয়নি
                        </h4>
                        <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
                          অ্যাডমিন প্যানেল থেকে নতুন চাকরির বিজ্ঞপ্তি যুক্ত করা হলে সাথে সাথে এখানে দেখতে পাবেন।
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {visiblePosts.map((post) => {
                          const effectiveUrl = (post.fileUrl || post.applyUrl || "").trim();
                          const fileType = detectCircularFileType(effectiveUrl, post.fileType);
                          const isImage = fileType === "image";
                          const deadlineStatus = getCircularDeadlineStatus(post.deadline);

                          return (
                            <button
                              key={post.id}
                              type="button"
                              onClick={() => {
                                triggerAndroidInterstitialAd("job_circular_post_click");
                                setSelectedCircularPost(post);
                                setJobCircularPosts((prev) =>
                                  prev.map((p) => (p.id === post.id ? { ...p, views: (p.views || 0) + 1 } : p))
                                );
                                incrementJobCircularViewCount(post.id);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="w-full text-left bg-white border border-blue-100 hover:border-[#129AE8]/60 rounded-2xl p-3 sm:p-3.5 shadow-xs flex items-center gap-3 transition-colors cursor-pointer"
                            >
                              {/* Left Document Badge (Folded Page + PDF / IMG Pill matching reference card) */}
                              <div className="w-[54px] h-[62px] shrink-0 relative flex items-center justify-end pr-0.5">
                                <div className="w-[44px] h-[56px] bg-slate-100 border border-slate-200/90 rounded-lg relative overflow-hidden flex flex-col items-end">
                                  <div className="w-3.5 h-3.5 bg-slate-200 rounded-bl-md" />
                                  <div className="w-full px-1.5 pt-1 space-y-1 opacity-45">
                                    <div className="h-1 bg-slate-300 rounded-full w-3/4" />
                                    <div className="h-1 bg-slate-300 rounded-full w-full" />
                                  </div>
                                </div>
                                <span
                                  className={`absolute left-0 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md text-[10px] font-black tracking-wide text-white shadow-xs ${
                                    isImage ? "bg-indigo-600" : "bg-[#129AE8]"
                                  }`}
                                >
                                  {isImage ? "PNG" : "PDF"}
                                </span>
                              </div>

                              {/* Right Stacked Circular Details */}
                              <div className="flex-1 min-w-0 space-y-1">
                                <h4 className="font-extrabold text-[13.5px] sm:text-[15px] text-slate-900 leading-snug line-clamp-2">
                                  {post.title}
                                </h4>

                                {/* পদ সংখ্যা (left) + মন্ত্রণালয়/প্রতিষ্ঠানের নাম (right) on the same line */}
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/80 text-[#129AE8] text-[10.5px] sm:text-[11px] font-black leading-tight shrink-0">
                                    <span>পদ সংখ্যাঃ</span>
                                    <span className="text-black font-black">{post.vacancies || "বিজ্ঞপ্তি অনুযায়ী"}</span>
                                  </span>
                                  {post.organization && (
                                    <p className="text-[12px] sm:text-[13px] font-bold text-[#129AE8] leading-snug truncate min-w-0">
                                      {post.organization}
                                    </p>
                                  )}
                                </div>

                                {/* Bottom Row: Deadline / Expired status on Left, Dynamic Public View pushed Far Right */}
                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                  {deadlineStatus.status === "expired_grace" ? (
                                    <p className="text-[11px] sm:text-xs font-extrabold text-rose-600 leading-snug truncate">
                                      {deadlineStatus.displayText}
                                    </p>
                                  ) : (
                                    <p className="text-[11px] sm:text-xs font-bold text-[#085483] leading-snug truncate">
                                      আবেদনের শেষ তারিখঃ {deadlineStatus.displayText}
                                    </p>
                                  )}
                                  <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 shrink-0 ml-auto">
                                    <Eye className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span>মোট ভিউঃ {getCircularPublicViewDisplay(post.publishedAt, post.views || 0, liveTick)}</span>
                                  </p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
  );
}
