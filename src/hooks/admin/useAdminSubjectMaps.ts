"use client";

import { useCallback, useMemo } from "react";
import { getSubjectVariants, matchesSubject } from "@/src/components/admin/admin_helpers";
import { ExamPaper, QUESTION_BANK_SUBJECT } from "@/src/lib/exams";
import {
  CourseItem,
  PrepSubjectItem,
  sanitizeSubSubjects,
} from "@/src/lib/courses_and_subjects";

// Predefined Subjects required for Exam MCQ Hub (module-level constant to avoid per-render allocation)
export const ADMIN_SUBJECTS: string[] = [
  "Bangla Literature",
  "Bangla Grammer",
  "English Literature",
  "English Grammer",
  "Bangladesh Affairs",
  "International Affairs",
  "Geography",
  "General Science",
  "Technology",
  "Mathematics (Arithmetic)",
  "Mathematics (Algebra )",
  "Mathematics (Geometry)",
  "Trigonometry",
  "Mental Ability",
  "Good Governance",
  "Physics",
  "Chemistry",
  "Biology",
  "Recent & Updated",
];

// Full MCQ repository subject options (Question Bank is kept strictly separate from regular exam subjects)
export const ALL_ADMIN_MCQ_SUBJECTS_CONST: string[] = [
  ...ADMIN_SUBJECTS,
  QUESTION_BANK_SUBJECT,
];

// Subject Bengali Names & Metadata Map
export const ADMIN_SUBJECT_BN_MAP: Record<string, { bn: string }> = {
  "Bangla Literature": { bn: "বাংলা সাহিত্য" },
  "Bangla Grammer": { bn: "বাংলা ব্যাকরণ" },
  "English Literature": { bn: "ইংরেজি সাহিত্য" },
  "English Grammer": { bn: "ইংরেজি ব্যাকরণ" },
  "Bangladesh Affairs": { bn: "বাংলাদেশ বিষয়াবলী" },
  "International Affairs": { bn: "আন্তর্জাতিক বিষয়াবলী" },
  Geography: { bn: "ভূগোল ও পরিবেশ" },
  "General Science": { bn: "সাধারণ বিজ্ঞান" },
  Technology: { bn: "তথ্যপ্রযুক্তি" },
  "Mathematics (Arithmetic)": { bn: "গণিত (পাটিগণিত)" },
  "Mathematics (Algebra )": { bn: "গণিত (বীজগণিত)" },
  "Mathematics (Geometry)": { bn: "গণিত (জ্যামিতি)" },
  Trigonometry: { bn: "গণিত (ত্রিকোণমিতি)" },
  "Mental Ability": { bn: "মানসিক দক্ষতা" },
  "Good Governance": { bn: "নৈতিকতা ও সুশাসন" },
  Physics: { bn: "পদার্থবিজ্ঞান" },
  Chemistry: { bn: "রসায়ন" },
  Biology: { bn: "জীববিজ্ঞান" },
  "Recent & Updated": { bn: "সাম্প্রতিক ও আপডেটেড" },
  আউটডেটেড: { bn: "আউটডেটেড" },
  "Question Bank": { bn: "আউটডেটেড" },
};

export const ADMIN_EXAM_TYPES = [
  { id: "model_test", name: "মডেল টেস্ট / রুটিন পরীক্ষা (Routine / Model Test)" },
  { id: "daily", name: "ডেইলি কুইক টেস্ট (Daily Quick Test)" },
];

export function useAdminSubjectMaps(
  coursesList: CourseItem[],
  prepSubjectsList: PrepSubjectItem[]
) {
  // Dynamic Courses & Exam Types list
  const COURSES = useMemo(
    () =>
      coursesList.map((c) => ({
        id: c.id,
        name: `${c.name} (${c.title})`,
      })),
    [coursesList]
  );

  // Dynamic Sub Subjects Map from dynamic Preparation Subjects and Courses
  const SUB_SUBJECTS_MAP = useMemo(() => {
    const map: Record<string, { id: string; name: string }[]> = {};

    prepSubjectsList.forEach((subject) => {
      const cleanPrepSubs = sanitizeSubSubjects([subject])[0]?.subSubjects || [];
      const subs: { id: string; name: string }[] = [];
      cleanPrepSubs.forEach((sub) => {
        const subName = (sub.name || "").trim();
        if (!subName) return;
        subs.push({ id: subName, name: `${subName}${sub.sub ? ` (${sub.sub})` : ""}` });
        (sub.subCategories2 || []).forEach((sub2) => {
          const sub2Name = (sub2.name || "").trim();
          if (sub2Name) {
            subs.push({ id: sub2Name, name: `└─ ${sub2Name}` });
          }
        });
      });

      if (subject.id) {
        map[subject.id] = subs;
        map[subject.id.toLowerCase()] = subs;
      }
      if (subject.name) {
        map[subject.name] = subs;
        map[subject.name.toLowerCase()] = subs;
      }
      if (subject.bnName) {
        map[subject.bnName] = subs;
        map[subject.bnName.toLowerCase()] = subs;
      }
    });

    coursesList.forEach((course) => {
      const cleanCourseSubs = sanitizeSubSubjects([course])[0]?.subSubjects || [];
      const subs: { id: string; name: string }[] = [];
      cleanCourseSubs.forEach((sub) => {
        const subName = (sub.name || "").trim();
        if (!subName) return;
        subs.push({ id: subName, name: `${subName}${sub.sub ? ` (${sub.sub})` : ""}` });
        (sub.subCategories2 || []).forEach((sub2) => {
          const sub2Name = (sub2.name || "").trim();
          if (sub2Name) {
            subs.push({ id: sub2Name, name: `└─ ${sub2Name}` });
          }
        });
      });

      if (course.id) {
        map[course.id] = subs;
        map[course.id.toLowerCase()] = subs;
      }
      if (course.name) {
        map[course.name] = subs;
        map[course.name.toLowerCase()] = subs;
      }
      if (course.title) {
        map[course.title] = subs;
        map[course.title.toLowerCase()] = subs;
      }
    });

    return map;
  }, [prepSubjectsList, coursesList]);

  // Helpers to canonically resolve Course / Prep Subject IDs and Sub-Subject option IDs
  const resolveAdminCourseId = useCallback(
    (
      sectionType: "our_course" | "prep_hub" | "weekly_model_test",
      rawCourse?: string
    ): string => {
      const raw = (rawCourse || "").trim();
      const low = raw.toLowerCase();

      if (sectionType === "weekly_model_test") return "weekly_model_test";

      if (sectionType === "prep_hub") {
        const matched = prepSubjectsList.find(
          (s) =>
            (s.id && s.id.trim().toLowerCase() === low) ||
            (s.name && s.name.trim().toLowerCase() === low) ||
            (s.bnName && s.bnName.trim().toLowerCase() === low)
        );
        if (matched) return matched.id || matched.name;
        return prepSubjectsList[0]?.id || prepSubjectsList[0]?.name || raw || "prep-bangla";
      }

      const matchedCourse = coursesList.find(
        (c) =>
          (c.id && c.id.trim().toLowerCase() === low) ||
          (c.name && c.name.trim().toLowerCase() === low) ||
          (c.title && c.title.trim().toLowerCase() === low)
      );
      if (matchedCourse) return matchedCourse.id;
      return coursesList[0]?.id || raw || "bcs";
    },
    [prepSubjectsList, coursesList]
  );

  const findAdminParentObject = useCallback(
    (
      sectionType: "our_course" | "prep_hub" | "weekly_model_test",
      parentId?: string
    ): any | null => {
      const low = (parentId || "").trim().toLowerCase();
      if (!low || sectionType === "weekly_model_test") return null;

      if (sectionType === "prep_hub") {
        return (
          prepSubjectsList.find(
            (s) =>
              (s.id && s.id.trim().toLowerCase() === low) ||
              (s.name && s.name.trim().toLowerCase() === low) ||
              (s.bnName && s.bnName.trim().toLowerCase() === low)
          ) || null
        );
      }

      return (
        coursesList.find(
          (c) =>
            (c.id && c.id.trim().toLowerCase() === low) ||
            (c.name && c.name.trim().toLowerCase() === low) ||
            (c.title && c.title.trim().toLowerCase() === low)
        ) || null
      );
    },
    [prepSubjectsList, coursesList]
  );

  const getAdminSubOptions = useCallback(
    (
      sectionType: "our_course" | "prep_hub" | "weekly_model_test",
      parentId?: string
    ): { id: string; name: string }[] => {
      if (sectionType === "weekly_model_test") return [];
      const raw = (parentId || "").trim();
      const low = raw.toLowerCase();
      const direct = SUB_SUBJECTS_MAP[raw] || SUB_SUBJECTS_MAP[low];
      if (direct && direct.length > 0) return direct;

      const parentObj = findAdminParentObject(sectionType, raw);
      if (!parentObj) return [];
      return (
        (parentObj.id &&
          (SUB_SUBJECTS_MAP[parentObj.id] || SUB_SUBJECTS_MAP[parentObj.id.toLowerCase()])) ||
        (parentObj.name &&
          (SUB_SUBJECTS_MAP[parentObj.name] || SUB_SUBJECTS_MAP[parentObj.name.toLowerCase()])) ||
        (parentObj.bnName &&
          (SUB_SUBJECTS_MAP[parentObj.bnName] ||
            SUB_SUBJECTS_MAP[parentObj.bnName.toLowerCase()])) ||
        (parentObj.title &&
          (SUB_SUBJECTS_MAP[parentObj.title] ||
            SUB_SUBJECTS_MAP[parentObj.title.toLowerCase()])) ||
        []
      );
    },
    [SUB_SUBJECTS_MAP, findAdminParentObject]
  );

  const resolveAdminSubOptionId = useCallback(
    (
      sectionType: "our_course" | "prep_hub" | "weekly_model_test",
      parentId: string,
      rawSub?: string
    ): string => {
      const subOptions = getAdminSubOptions(sectionType, parentId);
      if (subOptions.length === 0) return "";

      const cleaned = (rawSub || "").trim();
      const cleanedLow = cleaned.toLowerCase();
      if (
        cleaned &&
        cleanedLow !== "none" &&
        cleanedLow !== "all" &&
        cleanedLow !== "all subjects" &&
        cleanedLow !== "all_courses"
      ) {
        const directOpt = subOptions.find(
          (opt) =>
            opt.id.trim().toLowerCase() === cleanedLow ||
            opt.name.replace(/^└─\s*/, "").trim().toLowerCase() === cleanedLow
        );
        if (directOpt) return directOpt.id;

        const parentObj = findAdminParentObject(sectionType, parentId);
        if (parentObj && Array.isArray(parentObj.subSubjects)) {
          for (const sub of parentObj.subSubjects) {
            if (sub.id && sub.id.trim().toLowerCase() === cleanedLow) {
              const optByName = subOptions.find(
                (o) => o.id.trim().toLowerCase() === (sub.name || "").trim().toLowerCase()
              );
              if (optByName) return optByName.id;
            }
            for (const sub2 of sub.subCategories2 || []) {
              if (sub2.id && sub2.id.trim().toLowerCase() === cleanedLow) {
                const optByName = subOptions.find(
                  (o) => o.id.trim().toLowerCase() === (sub2.name || "").trim().toLowerCase()
                );
                if (optByName) return optByName.id;
              }
            }
          }
        }
      }

      return subOptions[0].id;
    },
    [getAdminSubOptions, findAdminParentObject]
  );

  const resolveFilterSubjectsForEdit = useCallback(
    (
      targetPaper: ExamPaper,
      targetCategory: "our_course" | "prep_hub" | "weekly_model_test"
    ): string[] => {
      if (Array.isArray(targetPaper.filterSubjects)) {
        if (targetCategory !== "prep_hub" && targetPaper.filterSubjects.includes("All")) {
          return ["All"];
        }
        const cleaned = targetPaper.filterSubjects.filter((s) => s && s !== "All");
        if (targetCategory === "prep_hub") {
          return cleaned;
        }
        return cleaned.length > 0 ? cleaned : ["All"];
      }

      // Legacy papers saved before filterSubjects existed: infer subjects from attached questions if clear
      if (Array.isArray(targetPaper.questions) && targetPaper.questions.length > 0) {
        const inferredSet = new Set<string>();
        targetPaper.questions.forEach((q) => {
          const qSub = String(q?.subject || q?.subjectName || "").trim();
          if (!qSub) return;
          const directMatch = ADMIN_SUBJECTS.find((s) => {
            const sLow = s.toLowerCase().trim();
            const qLow = qSub.toLowerCase();
            if (sLow === qLow) return true;
            return getSubjectVariants(s).some((v) => v.toLowerCase().trim() === qLow);
          });
          if (directMatch) {
            inferredSet.add(directMatch);
          } else {
            const fuzzyMatches = ADMIN_SUBJECTS.filter((s) => matchesSubject(qSub, [s]));
            if (fuzzyMatches.length === 1) {
              inferredSet.add(fuzzyMatches[0]);
            }
          }
        });

        const inferred = Array.from(inferredSet);
        if (inferred.length > 0 && inferred.length < ADMIN_SUBJECTS.length) {
          return inferred;
        }
      }

      return targetCategory === "prep_hub" ? [] : ["All"];
    },
    []
  );

  return {
    SUBJECTS: ADMIN_SUBJECTS,
    ALL_ADMIN_MCQ_SUBJECTS: ALL_ADMIN_MCQ_SUBJECTS_CONST,
    SUBJECT_BN_MAP: ADMIN_SUBJECT_BN_MAP,
    COURSES,
    SUB_SUBJECTS_MAP,
    EXAM_TYPES: ADMIN_EXAM_TYPES,
    resolveAdminCourseId,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminSubOptionId,
    resolveFilterSubjectsForEdit,
  };
}
