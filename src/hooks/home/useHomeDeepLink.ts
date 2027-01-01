"use client";

import { useEffect, useRef, useCallback, type Dispatch, type SetStateAction } from "react";
import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { QUIZ_QUESTIONS, type Question } from "@/src/data";
import { type ExamPaper, DEFAULT_EXAM_PAPERS } from "@/src/lib/exams";
import { type PackageItem, DEFAULT_PACKAGES } from "@/src/lib/packages";
import { DEFAULT_PRO_SECTION, type SubCategoryItem } from "@/src/lib/courses_and_subjects";
import type { JobCircularPost } from "@/src/lib/job_circulars";
import {
  ALL_COURSES_DATA,
  BANGLA_QUESTIONS,
  ENGLISH_QUESTIONS,
  MATH_QUESTIONS,
  SCIENCE_QUESTIONS,
} from "@/src/lib/home_helpers";
import {
  DEFAULT_PREP_SUBJECTS_DATA,
  type DrawerModalId,
  type HomeScreenId,
  type SelectedPrepSubSubject,
} from "./homeUtils";

interface UseHomeDeepLinkParams {
  router: AppRouterInstance;
  examPapers: ExamPaper[];
  packagesList: PackageItem[];
  allCoursesData: any[];
  allPrepSubjectsData: any[];
  allProSectionData: any[];
  qbSubjectsList: SubCategoryItem[];
  isQuestionBankTarget: (val?: string | null) => boolean;
  startQuizFlow: (
    title: string,
    subtitle: string,
    customQuestionSet?: Question[],
    skipAuthCheck?: boolean
  ) => void;
  setCurrentScreen: Dispatch<SetStateAction<HomeScreenId>>;
  setSelectedLiveExamModal: Dispatch<SetStateAction<ExamPaper | null>>;
  setSelectedPurchasePkg: Dispatch<SetStateAction<any | null>>;
  setSelectedCourseId: Dispatch<SetStateAction<string | null>>;
  setSelectedCourseDetail: Dispatch<SetStateAction<any | null>>;
  setIsProSectionActive: Dispatch<SetStateAction<boolean>>;
  setIsQuestionBankActive: Dispatch<SetStateAction<boolean>>;
  setSelectedPrepSubject: Dispatch<SetStateAction<string>>;
  setSelectedPrepSubSubject: Dispatch<SetStateAction<SelectedPrepSubSubject | null>>;
  setSelectedCircularCategoryId: Dispatch<SetStateAction<string>>;
  setSelectedCircularPost: Dispatch<SetStateAction<JobCircularPost | null>>;
  setDesktopSearchQuery: Dispatch<SetStateAction<string>>;
  setActiveDrawerModal: Dispatch<SetStateAction<DrawerModalId>>;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
}

export function useHomeDeepLink(params: UseHomeDeepLinkParams) {
  const {
    router,
    examPapers,
    packagesList,
    allCoursesData,
    allPrepSubjectsData,
    allProSectionData,
    qbSubjectsList,
    isQuestionBankTarget,
    startQuizFlow,
    setCurrentScreen,
    setSelectedLiveExamModal,
    setSelectedPurchasePkg,
    setSelectedCourseId,
    setSelectedCourseDetail,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setSelectedPrepSubject,
    setSelectedPrepSubSubject,
    setSelectedCircularCategoryId,
    setSelectedCircularPost,
    setDesktopSearchQuery,
    setActiveDrawerModal,
    setDrawerOpen,
  } = params;

  const initialDeepLinkHandledRef = useRef<boolean>(false);
  const initialUrlSearchRef = useRef<string>(typeof window !== "undefined" ? window.location.search : "");
  const pendingDeepLinkRef = useRef<{ view: string; id?: string | null; subId?: string | null; q?: string | null } | null>(null);

  const processDeepLinkQuery = useCallback(
    (searchStr: string): boolean => {
      if (!searchStr || searchStr.length < 2) return false;

      try {
        const searchParams = new URLSearchParams(searchStr);
        const view = searchParams.get("view");
        const id = searchParams.get("id");
        const subId = searchParams.get("subId");
        const q = searchParams.get("q");
        const modal = searchParams.get("modal");

        if (!view && !id && !modal) return false;

        if (view === "privacy" || view === "privacy-policy" || view === "privacy_policy" || modal === "privacy") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("privacy-policy");
          return true;
        }

        if (view === "live-quiz" || view === "live_quiz" || (view === "quiz" && (!id || id === "Live Quiz Game" || id === "live" || id === "live-quiz"))) {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          startQuizFlow("Live Quiz Game", "কুইজ খেলে Gift জিতুন");
          return true;
        }

        if (view === "quiz") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          if (id === "Daily Challenge" || id?.toLowerCase().includes("daily")) {
            startQuizFlow("General Quiz Game", "Daily Challenge", QUIZ_QUESTIONS);
          } else if (id?.toLowerCase().includes("math") || id === "mathematics") {
            startQuizFlow("Mathematics practice #12", "Equations & Geometry", MATH_QUESTIONS);
          } else if (id?.toLowerCase().includes("bangla") || id?.toLowerCase().includes("english")) {
            startQuizFlow("Bangla & English Mastery", "Grammar & Authors", [...BANGLA_QUESTIONS, ...ENGLISH_QUESTIONS]);
          } else if (id?.toLowerCase().includes("science")) {
            startQuizFlow("General Science Mock", "Anatomy & Climate", SCIENCE_QUESTIONS);
          } else {
            startQuizFlow("General Quiz Game", id || "45th BCS International Affairs", QUIZ_QUESTIONS);
          }
          return true;
        }

        if (view === "exam" || view === "live-exam" || view === "live_exam" || view === "liveexam") {
          if (id) {
            const normId = id.trim().toLowerCase();
            let matchedExam = examPapers.find(
              (p) =>
                String(p.id).toLowerCase() === normId ||
                p.title.toLowerCase() === normId ||
                p.title.toLowerCase().includes(normId) ||
                (p.subject && p.subject.toLowerCase().includes(normId)) ||
                (p.topic && p.topic.toLowerCase().includes(normId))
            );

            if (!matchedExam) {
              matchedExam = DEFAULT_EXAM_PAPERS.find(
                (p) =>
                  String(p.id).toLowerCase() === normId ||
                  p.title.toLowerCase() === normId ||
                  p.title.toLowerCase().includes(normId) ||
                  (p.subject && p.subject.toLowerCase().includes(normId)) ||
                  (p.topic && p.topic.toLowerCase().includes(normId))
              );
            }

            if (matchedExam) {
              initialDeepLinkHandledRef.current = true;
              pendingDeepLinkRef.current = null;
              setSelectedLiveExamModal(matchedExam);
              return true;
            }

            if (examPapers && examPapers.length > 0) {
              initialDeepLinkHandledRef.current = true;
              pendingDeepLinkRef.current = null;
              setCurrentScreen("all-live-exams");
              return true;
            }

            pendingDeepLinkRef.current = { view, id, subId, q };
            return false;
          } else {
            initialDeepLinkHandledRef.current = true;
            pendingDeepLinkRef.current = null;
            setCurrentScreen("all-live-exams");
            return true;
          }
        }

        if (view === "all-live-exams" || view === "live-exams" || view === "all_live_exams") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("all-live-exams");
          return true;
        }

        if (view === "daily-quick-test" || view === "daily_quick_test" || view === "daily-test" || view === "daily" || view === "weekly-model-test" || view === "weekly_model_test") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("daily-quick-test");
          return true;
        }

        if (view === "tests" || view === "all-tests" || view === "archive") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("tests");
          return true;
        }

        if (view === "package" || view === "packages") {
          if (id && view !== "packages") {
            const normPkgId = id.trim().toLowerCase();
            const matchedPkg =
              packagesList.find(
                (p) =>
                  String(p.id).toLowerCase() === normPkgId ||
                  p.title.toLowerCase() === normPkgId ||
                  p.title.toLowerCase().includes(normPkgId)
              ) ||
              DEFAULT_PACKAGES.find(
                (p) =>
                  String(p.id).toLowerCase() === normPkgId ||
                  p.title.toLowerCase() === normPkgId ||
                  p.title.toLowerCase().includes(normPkgId)
              );

            initialDeepLinkHandledRef.current = true;
            pendingDeepLinkRef.current = null;
            setCurrentScreen("packages");
            if (matchedPkg) {
              setSelectedPurchasePkg(matchedPkg);
            }
            return true;
          } else {
            initialDeepLinkHandledRef.current = true;
            pendingDeepLinkRef.current = null;
            setCurrentScreen("packages");
            return true;
          }
        }

        if (view === "course" || view === "courses") {
          if (id && view !== "courses") {
            const normCourseId = id.trim().toLowerCase();
            const matchedCourse =
              allCoursesData.find(
                (c) =>
                  c.id.toLowerCase() === normCourseId ||
                  c.name.toLowerCase() === normCourseId ||
                  c.title.toLowerCase().includes(normCourseId)
              ) ||
              ALL_COURSES_DATA.find(
                (c) =>
                  c.id.toLowerCase() === normCourseId ||
                  c.name.toLowerCase() === normCourseId ||
                  c.title.toLowerCase().includes(normCourseId)
              );

            if (matchedCourse) {
              initialDeepLinkHandledRef.current = true;
              pendingDeepLinkRef.current = null;
              setSelectedCourseId(matchedCourse.id);
              setSelectedCourseDetail(matchedCourse);
              setCurrentScreen("course-detail");
              return true;
            }
          }
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("courses");
          return true;
        }

        if (view === "question-bank" || view === "question_bank") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setSelectedCourseDetail(null);
          setIsProSectionActive(false);
          setIsQuestionBankActive(true);
          setSelectedPrepSubject("প্রশ্ন ব্যাংক");

          const targetQbSub = subId || (id && !isQuestionBankTarget(id) ? id : null);
          if (targetQbSub) {
            const normChild = targetQbSub.trim().toLowerCase();
            const childSub = qbSubjectsList.find(
              (sc) =>
                sc.name.toLowerCase() === normChild ||
                sc.name.includes(targetQbSub) ||
                (sc.id && sc.id.toLowerCase() === normChild)
            );
            if (childSub) {
              setSelectedPrepSubSubject({
                id: childSub.id,
                name: childSub.name,
                sub: childSub.sub || "বিগত সালের প্রশ্নপত্র ও অনুশীলন",
                questions: QUIZ_QUESTIONS,
                subCategories2: childSub.subCategories2 || [],
              });
              setCurrentScreen("prep-sub-detail");
              return true;
            }
          }
          setCurrentScreen("prep-sub");
          return true;
        }

        if (view === "prep-sub" || view === "prep_sub") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          if (id) {
            const normSubId = id.trim().toLowerCase();
            if (isQuestionBankTarget(normSubId)) {
              setSelectedCourseDetail(null);
              setIsProSectionActive(false);
              setIsQuestionBankActive(true);
              setSelectedPrepSubject("প্রশ্ন ব্যাংক");
              setCurrentScreen("prep-sub");
              return true;
            }

            const matchedPro =
              allProSectionData.find(
                (p) => p.name.toLowerCase() === normSubId || p.id.toLowerCase() === normSubId || p.name.includes(id)
              ) ||
              DEFAULT_PRO_SECTION.filter((p) => p.id !== "pro-question-bank").find(
                (p) => p.name.toLowerCase() === normSubId || p.id.toLowerCase() === normSubId || p.name.includes(id)
              );

            if (matchedPro) {
              setSelectedCourseDetail(null);
              setIsQuestionBankActive(false);
              setIsProSectionActive(true);
              setSelectedPrepSubject(matchedPro.name);
              setCurrentScreen("prep-sub");
            } else {
              const matchedSub =
                allPrepSubjectsData.find(
                  (s: any) =>
                    s.id?.toLowerCase() === normSubId ||
                    s.name.toLowerCase() === normSubId ||
                    (s.bnName && s.bnName.toLowerCase() === normSubId) ||
                    (s.enName && s.enName.toLowerCase() === normSubId) ||
                    s.name.includes(id)
                ) ||
                DEFAULT_PREP_SUBJECTS_DATA.find(
                  (s: any) =>
                    s.id?.toLowerCase() === normSubId ||
                    s.name.toLowerCase() === normSubId ||
                    (s.bnName && s.bnName.toLowerCase() === normSubId) ||
                    (s.enName && s.enName.toLowerCase() === normSubId) ||
                    s.name.includes(id)
                );

              setSelectedCourseDetail(null);
              setIsQuestionBankActive(false);
              setIsProSectionActive(false);
              setSelectedPrepSubject(matchedSub?.name || id);
              setCurrentScreen("prep-sub");
            }
          } else {
            setSelectedCourseDetail(null);
            setIsQuestionBankActive(false);
            setCurrentScreen("prep-all-subjects");
          }
          return true;
        }

        if (view === "prep-sub-detail" || view === "prep_sub_detail") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          if (id) {
            const normSubId = id.trim().toLowerCase();
            if (isQuestionBankTarget(normSubId)) {
              setSelectedCourseDetail(null);
              setIsProSectionActive(false);
              setIsQuestionBankActive(true);
              setSelectedPrepSubject("প্রশ্ন ব্যাংক");
              if (subId) {
                const normChild = subId.trim().toLowerCase();
                const childSub = qbSubjectsList.find(
                  (sc) =>
                    sc.name.toLowerCase() === normChild ||
                    sc.name.includes(subId) ||
                    (sc.id && sc.id.toLowerCase() === normChild)
                );
                if (childSub) {
                  setSelectedPrepSubSubject({
                    id: childSub.id,
                    name: childSub.name,
                    sub: childSub.sub || "বিগত সালের প্রশ্নপত্র ও অনুশীলন",
                    questions: QUIZ_QUESTIONS,
                    subCategories2: childSub.subCategories2 || [],
                  });
                }
              }
              setCurrentScreen("prep-sub-detail");
              return true;
            }

            const matchedCourse =
              allCoursesData.find(
                (c: any) =>
                  c.id?.toLowerCase() === normSubId ||
                  c.name?.toLowerCase() === normSubId ||
                  c.title?.toLowerCase() === normSubId
              ) ||
              ALL_COURSES_DATA.find(
                (c: any) =>
                  c.id?.toLowerCase() === normSubId ||
                  c.name?.toLowerCase() === normSubId ||
                  c.title?.toLowerCase() === normSubId
              );

            if (matchedCourse) {
              setSelectedCourseId(matchedCourse.id);
              setSelectedCourseDetail(matchedCourse);
              setIsQuestionBankActive(false);
              setIsProSectionActive(false);
              setSelectedPrepSubject(matchedCourse.title || matchedCourse.name || id);
              if (subId) {
                const normChild = subId.trim().toLowerCase();
                const childSub = ((matchedCourse as any)?.subSubjects || []).find(
                  (sc: any) =>
                    sc.name?.toLowerCase() === normChild ||
                    sc.name?.includes(subId) ||
                    (sc.id && sc.id.toLowerCase() === normChild) ||
                    (Array.isArray(sc.aliases) &&
                      sc.aliases.some((a: string) => (a || "").trim().toLowerCase() === normChild))
                );
                if (childSub) setSelectedPrepSubSubject(childSub);
              }
              setCurrentScreen("prep-sub-detail");
              return true;
            }

            const matchedSub =
              allPrepSubjectsData.find(
                (s: any) =>
                  s.id?.toLowerCase() === normSubId ||
                  s.name.toLowerCase() === normSubId ||
                  (s.bnName && s.bnName.toLowerCase() === normSubId) ||
                  (s.enName && s.enName.toLowerCase() === normSubId) ||
                  s.name.includes(id)
              ) ||
              DEFAULT_PREP_SUBJECTS_DATA.find(
                (s: any) =>
                  s.id?.toLowerCase() === normSubId ||
                  s.name.toLowerCase() === normSubId ||
                  (s.bnName && s.bnName.toLowerCase() === normSubId) ||
                  (s.enName && s.enName.toLowerCase() === normSubId) ||
                  s.name.includes(id)
              );

            const mainSubName = matchedSub?.name || id;
            setSelectedCourseDetail(null);
            setIsQuestionBankActive(false);
            setIsProSectionActive(false);
            setSelectedPrepSubject(mainSubName);

            if (subId) {
              const normChild = subId.trim().toLowerCase();
              const childSub = ((matchedSub as any)?.subSubjects || (matchedSub as any)?.subCategories)?.find(
                (sc: any) =>
                  sc.name.toLowerCase() === normChild ||
                  sc.name.includes(subId) ||
                  (sc.id && sc.id.toLowerCase() === normChild)
              );
              if (childSub) setSelectedPrepSubSubject(childSub);
            }
            setCurrentScreen("prep-sub-detail");
          } else {
            setSelectedCourseDetail(null);
            setIsQuestionBankActive(false);
            setCurrentScreen("prep-all-subjects");
          }
          return true;
        }

        if (view === "prep-all-subjects" || view === "prep_all_subjects") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("prep-all-subjects");
          return true;
        }

        if (view === "routine") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("routine");
          return true;
        }

        if (view === "rankings" || view === "leaderboard") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("rankings");
          return true;
        }

        if (view === "profile") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("profile");
          return true;
        }

        if (view === "notice") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("notice");
          return true;
        }

        if (view === "job-circulars" || view === "job_circulars" || view === "circulars") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          if (id) setSelectedCircularCategoryId(id);
          setSelectedCircularPost(null);
          setCurrentScreen("job-circulars");
          return true;
        }

        if (view === "cv-maker" || view === "cv_maker" || view === "cv" || view === "cvmaker") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          router.replace("/cvmaker");
          return true;
        }

        if (view === "age-checker" || view === "age_checker") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("age-checker");
          return true;
        }

        if (view === "lecture-sheets" || view === "lecture_sheets") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("lecture-sheets");
          return true;
        }

        if (view === "pdf-section" || view === "pdf_section") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("pdf-section");
          return true;
        }

        if (view === "search") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("search");
          if (q) setDesktopSearchQuery(q);
          return true;
        }

        if (view === "settings" || modal === "settings") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setActiveDrawerModal("settings");
          setDrawerOpen(true);
          return true;
        }

        if (view === "contact" || modal === "contact") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("contact");
          setDrawerOpen(false);
          return true;
        }

        if (view === "ourapps" || modal === "ourapps") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setActiveDrawerModal("ourapps");
          setDrawerOpen(true);
          return true;
        }

        if (view === "bookstore" || modal === "bookstore") {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setActiveDrawerModal("bookstore");
          setDrawerOpen(true);
          return true;
        }
      } catch (e) {
        console.warn("Deep linking processing error:", e);
      }
      return false;
    },
    [
      examPapers,
      packagesList,
      allCoursesData,
      allPrepSubjectsData,
      allProSectionData,
      qbSubjectsList,
      startQuizFlow,
      isQuestionBankTarget,
      router,
      setCurrentScreen,
      setSelectedLiveExamModal,
      setSelectedPurchasePkg,
      setSelectedCourseId,
      setSelectedCourseDetail,
      setIsProSectionActive,
      setIsQuestionBankActive,
      setSelectedPrepSubject,
      setSelectedPrepSubSubject,
      setSelectedCircularCategoryId,
      setSelectedCircularPost,
      setDesktopSearchQuery,
      setActiveDrawerModal,
      setDrawerOpen,
    ]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const searchToProcess = initialUrlSearchRef.current;
    if (!initialDeepLinkHandledRef.current) {
      if (searchToProcess && searchToProcess.length > 1) {
        processDeepLinkQuery(searchToProcess);
      } else {
        initialDeepLinkHandledRef.current = true;
      }
    } else if (pendingDeepLinkRef.current) {
      if (searchToProcess && searchToProcess.length > 1) {
        processDeepLinkQuery(searchToProcess);
      } else {
        pendingDeepLinkRef.current = null;
      }
    }
  }, [processDeepLinkQuery, examPapers, packagesList, allCoursesData, allPrepSubjectsData]);
}
