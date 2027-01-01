"use client";

import { useRef, useState } from "react";
import { CourseItem, PrepSubjectItem, SUB_SUBJECT_BG_PRESETS, SubCategory2Item, SubCategoryItem, getCachedCourses, getCachedPrepSubjects, mergeSubSubjectAliases, saveCoursesToDb, savePrepSubjectsToDb } from "@/src/lib/courses_and_subjects";
import { CircularFileType, JobCircularCategory, JobCircularPost, deleteJobCircularPostInDb, detectCircularFileType, fetchJobCircularsPageFromDb, getCachedJobCircularCategories, getCachedJobCircularPosts, getCircularPostCategoryIds, saveJobCircularCategoriesToDb, toggleJobCircularPostInDb, upsertJobCircularPostInDb } from "@/src/lib/job_circulars";
import { syncRenamedSubSubjectInExamPapers } from "@/src/lib/exams";

export function useAdminCatalogAndCirculars(params: {
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
}) {
  const { triggerNotification, requestDeleteConfirmation } = params;

  // Our Courses Management State
  const [coursesList, setCoursesList] = useState<CourseItem[]>(getCachedCourses());
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseFormSerial, setCourseFormSerial] = useState<number>(1);
  const [courseFormId, setCourseFormId] = useState<string>("");
  const [courseFormName, setCourseFormName] = useState<string>("");
  const [courseFormTitle, setCourseFormTitle] = useState<string>("");
  const [courseFormDesc, setCourseFormDesc] = useState<string>("");
  const [courseFormCategory, setCourseFormCategory] = useState<string>("BCS");
  const [courseFormIcon, setCourseFormIcon] = useState<string>("BookOpen");
  const [courseFormBg, setCourseFormBg] = useState<string>("bg-[#EDF7FD]");
  const [courseFormIconColor, setCourseFormIconColor] = useState<string>("text-blue-700");
  const [courseFormSubSubjects, setCourseFormSubSubjects] = useState<SubCategoryItem[]>([]);

  // Preparation Hub Management State
  const [prepSubjectsList, setPrepSubjectsList] = useState<PrepSubjectItem[]>(getCachedPrepSubjects());
  const [editingPrepId, setEditingPrepId] = useState<string | null>(null);
  const [prepFormSerial, setPrepFormSerial] = useState<number>(1);
  const [prepFormId, setPrepFormId] = useState<string>("");
  const [prepFormName, setPrepFormName] = useState<string>("");
  const [prepFormBnName, setPrepFormBnName] = useState<string>("");
  const [prepFormSub, setPrepFormSub] = useState<string>("");
  const [prepFormIcon, setPrepFormIcon] = useState<string>("BookOpen");
  const [prepFormBg, setPrepFormBg] = useState<string>("bg-[#EDF7FD]");
  const [prepFormText, setPrepFormText] = useState<string>("text-blue-700");
  const [prepFormShowQuickTools, setPrepFormShowQuickTools] = useState<boolean>(true);
  const [prepFormSubSubjects, setPrepFormSubSubjects] = useState<SubCategoryItem[]>([]);
  const [hasUnsavedPrepChanges, setHasUnsavedPrepChanges] = useState<boolean>(false);


  // Job Circulars Management State
  const [circularCategories, setCircularCategories] = useState<JobCircularCategory[]>(getCachedJobCircularCategories());
  const [circularPosts, setCircularPosts] = useState<JobCircularPost[]>(() => getCachedJobCircularPosts().slice(0, 10));
  const [circularVisibleLimit, setCircularVisibleLimit] = useState<number>(10);
  const [circularTotalCount, setCircularTotalCount] = useState<number>(0);
  const [circularCategoryCounts, setCircularCategoryCounts] = useState<Record<string, number>>({});
  const [circularHasMore, setCircularHasMore] = useState<boolean>(false);
  const [isLoadingCirculars, setIsLoadingCirculars] = useState<boolean>(false);
  const [isLoadingMoreCirculars, setIsLoadingMoreCirculars] = useState<boolean>(false);
  const [editingCircularCatId, setEditingCircularCatId] = useState<string | null>(null);
  const [circularCatSerial, setCircularCatSerial] = useState<number>(9);
  const [circularCatName, setCircularCatName] = useState<string>("");
  const [circularCatImageUrl, setCircularCatImageUrl] = useState<string>("/assets/circulars/govt.svg");
  const [circularCatIcon, setCircularCatIcon] = useState<string>("Briefcase");
  const [circularCatActive, setCircularCatActive] = useState<boolean>(true);

  const [editingCircularPostId, setEditingCircularPostId] = useState<string | null>(null);
  const [circularPostCategoryIds, setCircularPostCategoryIds] = useState<string[]>(["circ-govt"]);
  const [circularPostTitle, setCircularPostTitle] = useState<string>("");
  const [circularPostOrganization, setCircularPostOrganization] = useState<string>("");
  const [circularPostVacancies, setCircularPostVacancies] = useState<string>("");
  const [circularPostDeadline, setCircularPostDeadline] = useState<string>("");
  const [circularPostFileType, setCircularPostFileType] = useState<CircularFileType>("pdf");
  const [circularPostFileUrl, setCircularPostFileUrl] = useState<string>("");
  const [circularPostApplyUrl, setCircularPostApplyUrl] = useState<string>("");
  const [circularPostDescription, setCircularPostDescription] = useState<string>("");
  const [circularPostActive, setCircularPostActive] = useState<boolean>(true);
  const [showCircularSqlBox, setShowCircularSqlBox] = useState<boolean>(false);
  const circularDeadlineInputRef = useRef<HTMLInputElement | null>(null);


  const handleEditCourse = (course: CourseItem) => {
    setEditingCourseId(course.id);
    setCourseFormSerial(course.serial || 1);
    setCourseFormId(course.id);
    setCourseFormName(course.name);
    setCourseFormTitle(course.title);
    setCourseFormDesc(course.desc);
    setCourseFormIcon(course.icon || "BookOpen");
    setCourseFormBg(course.bg || "bg-[#EDF7FD]");
    setCourseFormIconColor(course.iconColor || "text-blue-700");
    setCourseFormSubSubjects(course.subSubjects ? JSON.parse(JSON.stringify(course.subSubjects)) : []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelCourseEdit = () => {
    setEditingCourseId(null);
    setCourseFormSerial(coursesList.length + 1);
    setCourseFormId("");
    setCourseFormName("");
    setCourseFormTitle("");
    setCourseFormDesc("");
    setCourseFormIcon("BookOpen");
    setCourseFormBg("bg-[#EDF7FD]");
    setCourseFormIconColor("text-blue-700");
    setCourseFormSubSubjects([]);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseFormName.trim() || !courseFormTitle.trim()) {
      triggerNotification("error", "কোর্সের নাম এবং টাইটেল দেওয়া বাধ্যতামূলক।");
      return;
    }
    const cId = courseFormId.trim() || courseFormName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    const previousCourse = editingCourseId
      ? coursesList.find(c => c.id === editingCourseId)
      : coursesList.find(c => c.id === cId);
    const prevSubById = new Map<string, SubCategoryItem>();
    for (const ps of previousCourse?.subSubjects || []) {
      if (ps?.id) prevSubById.set(ps.id, ps);
    }

    const renamedPairs: Array<{ oldNames: string[]; newName: string }> = [];
    const normalizedSubs = (courseFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => {
        const cleanName = s.name.trim();
        const prevSub = s.id ? prevSubById.get(s.id) : undefined;
        const mergedAliases = mergeSubSubjectAliases(
          [...(prevSub?.aliases || []), ...(s.aliases || [])],
          prevSub?.name,
          cleanName
        );
        if (prevSub?.name && prevSub.name.trim().toLowerCase() !== cleanName.toLowerCase()) {
          renamedPairs.push({ oldNames: [prevSub.name, ...mergedAliases], newName: cleanName });
        }
        const prevSub2ById = new Map<string, SubCategory2Item>();
        for (const ps2 of prevSub?.subCategories2 || []) {
          if (ps2?.id) prevSub2ById.set(ps2.id, ps2);
        }
        const normalizedSub2 = Array.isArray(s.subCategories2)
          ? s.subCategories2.map((s2, s2Idx) => {
              const cleanS2Name = (s2.name || "").trim();
              const prevS2 = s2.id ? prevSub2ById.get(s2.id) : undefined;
              const s2Aliases = mergeSubSubjectAliases(
                [...(prevS2?.aliases || []), ...(s2.aliases || [])],
                prevS2?.name,
                cleanS2Name
              );
              if (prevS2?.name && prevS2.name.trim().toLowerCase() !== cleanS2Name.toLowerCase()) {
                renamedPairs.push({ oldNames: [prevS2.name, ...s2Aliases], newName: cleanS2Name });
              }
              return {
                ...s2,
                name: cleanS2Name,
                serial: s2Idx + 1,
                ...(s2Aliases.length > 0 ? { aliases: s2Aliases } : {}),
              };
            })
          : s.subCategories2;

        return {
          ...s,
          name: cleanName,
          sub: (s.sub || "").trim(),
          serial: idx + 1,
          ...(mergedAliases.length > 0 ? { aliases: mergedAliases } : {}),
          ...(normalizedSub2 ? { subCategories2: normalizedSub2 } : {}),
          bannerTitle: (s.bannerTitle || "").trim(),
          bannerSubtitle: (s.bannerSubtitle || "").trim(),
          icon: s.icon || "GraduationCap",
          badgeText: (s.badgeText || "").trim(),
          badgeColor: s.badgeColor || "red",
          bgColor: s.bgColor || SUB_SUBJECT_BG_PRESETS[idx % SUB_SUBJECT_BG_PRESETS.length].key,
        };
      });

    const newCourse: CourseItem = {
      id: cId,
      name: courseFormName.trim(),
      title: courseFormTitle.trim(),
      desc: courseFormDesc.trim(),
      category: "",
      icon: courseFormIcon,
      bg: courseFormBg,
      iconColor: courseFormIconColor,
      serial: Number(courseFormSerial) || 1,
      subSubjects: normalizedSubs
    };

    let updatedList = [...coursesList];
    if (editingCourseId) {
      const idx = updatedList.findIndex(c => c.id === editingCourseId);
      if (idx >= 0) updatedList[idx] = newCourse;
      else updatedList.push(newCourse);
    } else {
      updatedList.push(newCourse);
    }

    updatedList.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    setCoursesList(updatedList);
    await saveCoursesToDb(updatedList);

    if (renamedPairs.length > 0) {
      const parentKeys = [
        cId,
        previousCourse?.id || "",
        newCourse.name,
        previousCourse?.name || "",
        newCourse.title,
        previousCourse?.title || "",
      ].filter(Boolean);
      let totalSynced = 0;
      for (const pair of renamedPairs) {
        totalSynced += await syncRenamedSubSubjectInExamPapers({
          oldNames: pair.oldNames,
          newName: pair.newName,
          parentKeys,
          categoryTypes: ["our_course"],
        });
      }
      if (totalSynced > 0) {
        triggerNotification("success", `কোর্স আপডেট হয়েছে এবং ${totalSynced}টি প্রশ্নপত্র নতুন নামে যুক্ত রাখা হয়েছে!`);
        handleCancelCourseEdit();
        return;
      }
    }

    triggerNotification("success", "কোর্স সফলভাবে সার্ভারে আপডেট করা হয়েছে!");
    handleCancelCourseEdit();
  };

  const handleDeleteCourse = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "কোর্স ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" কোর্সটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = coursesList.filter(c => c.id !== id);
        setCoursesList(updated);
        await saveCoursesToDb(updated);
        triggerNotification("success", "কোর্স সফলভাবে ডিলিট করা হয়েছে।");
        if (editingCourseId === id) handleCancelCourseEdit();
      },
    });
  };

  const handleMoveCourseSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= coursesList.length) return;
    const newList = [...coursesList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setCoursesList(newList);
    await saveCoursesToDb(newList);
    triggerNotification("success", "কোর্স সিরিয়াল আপডেট করা হয়েছে!");
  };

  // --- PREPARATION HUB HANDLERS ---
  const handleEditPrep = (prep: PrepSubjectItem) => {
    setEditingPrepId(prep.id);
    setPrepFormSerial(prep.serial || 1);
    setPrepFormId(prep.id);
    setPrepFormName(prep.name || prep.bnName || "");
    setPrepFormBnName(prep.bnName || prep.name || "");
    setPrepFormSub(prep.sub || "");
    setPrepFormIcon(prep.icon || "BookOpen");
    setPrepFormBg(prep.bg || "bg-[#EDF7FD]");
    setPrepFormText(prep.text || "text-blue-700");
    setPrepFormShowQuickTools(prep.showQuickTools !== false);
    setPrepFormSubSubjects(prep.subSubjects ? JSON.parse(JSON.stringify(prep.subSubjects)) : []);
    setHasUnsavedPrepChanges(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelPrepEdit = () => {
    setEditingPrepId(null);
    setPrepFormSerial(prepSubjectsList.length + 1);
    setPrepFormId("");
    setPrepFormName("");
    setPrepFormBnName("");
    setPrepFormSub("");
    setPrepFormIcon("BookOpen");
    setPrepFormBg("bg-[#EDF7FD]");
    setPrepFormText("text-blue-700");
    setPrepFormShowQuickTools(true);
    setPrepFormSubSubjects([]);
    setHasUnsavedPrepChanges(false);
  };

  const handleSavePrep = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameVal = prepFormName.trim() || prepFormBnName.trim();
    if (!nameVal) {
      triggerNotification("error", "সাবজেক্টের নাম দেওয়া বাধ্যতামূলক।");
      return;
    }
    const pId = prepFormId.trim() || `prep_${nameVal.toLowerCase().replace(/\s+/g, "_")}`;
    const previousPrep = editingPrepId
      ? prepSubjectsList.find(p => p.id === editingPrepId)
      : prepSubjectsList.find(p => p.id === pId);
    const prevPrepSubById = new Map<string, SubCategoryItem>();
    for (const ps of previousPrep?.subSubjects || []) {
      if (ps?.id) prevPrepSubById.set(ps.id, ps);
    }

    const prepRenamedPairs: Array<{ oldNames: string[]; newName: string }> = [];
    const normalizedPrepSubs = (prepFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => {
        const cleanName = s.name.trim();
        const prevSub = s.id ? prevPrepSubById.get(s.id) : undefined;
        const mergedAliases = mergeSubSubjectAliases(
          [...(prevSub?.aliases || []), ...(s.aliases || [])],
          prevSub?.name,
          cleanName
        );
        if (prevSub?.name && prevSub.name.trim().toLowerCase() !== cleanName.toLowerCase()) {
          prepRenamedPairs.push({ oldNames: [prevSub.name, ...mergedAliases], newName: cleanName });
        }
        const prevSub2ById = new Map<string, SubCategory2Item>();
        for (const ps2 of prevSub?.subCategories2 || []) {
          if (ps2?.id) prevSub2ById.set(ps2.id, ps2);
        }
        const normalizedSub2 = Array.isArray(s.subCategories2)
          ? s.subCategories2.map((s2, s2Idx) => {
              const cleanS2Name = (s2.name || "").trim();
              const prevS2 = s2.id ? prevSub2ById.get(s2.id) : undefined;
              const s2Aliases = mergeSubSubjectAliases(
                [...(prevS2?.aliases || []), ...(s2.aliases || [])],
                prevS2?.name,
                cleanS2Name
              );
              if (prevS2?.name && prevS2.name.trim().toLowerCase() !== cleanS2Name.toLowerCase()) {
                prepRenamedPairs.push({ oldNames: [prevS2.name, ...s2Aliases], newName: cleanS2Name });
              }
              return {
                ...s2,
                name: cleanS2Name,
                serial: s2Idx + 1,
                ...(s2Aliases.length > 0 ? { aliases: s2Aliases } : {}),
              };
            })
          : s.subCategories2;

        return {
          ...s,
          name: cleanName,
          sub: (s.sub || "").trim(),
          serial: idx + 1,
          ...(mergedAliases.length > 0 ? { aliases: mergedAliases } : {}),
          ...(normalizedSub2 ? { subCategories2: normalizedSub2 } : {}),
        };
      });

    const newPrep: PrepSubjectItem = {
      id: pId,
      name: nameVal,
      bnName: nameVal,
      sub: prepFormSub.trim(),
      icon: prepFormIcon,
      bg: prepFormBg,
      text: prepFormText,
      showQuickTools: prepFormShowQuickTools,
      serial: Number(prepFormSerial) || 1,
      subSubjects: normalizedPrepSubs
    };

    let updatedList = [...prepSubjectsList];
    if (editingPrepId) {
      const idx = updatedList.findIndex(p => p.id === editingPrepId);
      if (idx >= 0) updatedList[idx] = newPrep;
      else updatedList.push(newPrep);
    } else {
      updatedList.push(newPrep);
    }

    updatedList.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    setPrepSubjectsList(updatedList);
    await savePrepSubjectsToDb(updatedList);

    if (prepRenamedPairs.length > 0) {
      const parentKeys = [
        pId,
        previousPrep?.id || "",
        newPrep.name,
        previousPrep?.name || "",
        newPrep.bnName || "",
        previousPrep?.bnName || "",
      ].filter(Boolean);
      let totalSynced = 0;
      for (const pair of prepRenamedPairs) {
        totalSynced += await syncRenamedSubSubjectInExamPapers({
          oldNames: pair.oldNames,
          newName: pair.newName,
          parentKeys,
          categoryTypes: ["prep_hub"],
        });
      }
      if (totalSynced > 0) {
        setHasUnsavedPrepChanges(false);
        triggerNotification("success", `সাবজেক্ট আপডেট হয়েছে এবং ${totalSynced}টি প্রশ্নপত্র নতুন নামে যুক্ত রাখা হয়েছে!`);
        handleCancelPrepEdit();
        return;
      }
    }

    setHasUnsavedPrepChanges(false);
    triggerNotification("success", "প্রিপারেশন সাবজেক্ট সফলভাবে সার্ভারে আপডেট হয়েছে!");
    handleCancelPrepEdit();
  };

  const handleDeletePrep = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "প্রিপারেশন সাবজেক্ট ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" প্রিপারেশন সাবজেক্টটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = prepSubjectsList.filter(p => p.id !== id);
        setPrepSubjectsList(updated);
        await savePrepSubjectsToDb(updated);
        triggerNotification("success", "সাবজেক্ট ডিলিট করা হয়েছে।");
        if (editingPrepId === id) handleCancelPrepEdit();
      },
    });
  };

  const handleMovePrepSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= prepSubjectsList.length) return;
    const newList = [...prepSubjectsList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setPrepSubjectsList(newList);
    await savePrepSubjectsToDb(newList);
    triggerNotification("success", "সাবজেক্ট সিরিয়াল আপডেট করা হয়েছে!");
  };

  // Job Circulars CRUD & Reorder Handlers
  const handleCircularImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 360;
        const maxH = 270;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#FFF5EE";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setCircularCatImageUrl(dataUrl);
          triggerNotification("success", "ছবি আপলোড এবং অপটিমাইজ সম্পন্ন হয়েছে!");
        }
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCircularCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circularCatName.trim()) {
      triggerNotification("error", "দয়া করে সাবজেক্ট / ক্যাটাগরির নাম লিখুন।");
      return;
    }

    const newCat: JobCircularCategory = {
      id: editingCircularCatId || `circ_${Date.now()}`,
      name: circularCatName.trim(),
      imageUrl: circularCatImageUrl.trim(),
      icon: circularCatIcon || "Briefcase",
      serial: Number(circularCatSerial) || (circularCategories.length + 1),
      active: circularCatActive,
    };

    const updated = [...circularCategories];
    if (editingCircularCatId) {
      const idx = updated.findIndex((c) => c.id === editingCircularCatId);
      if (idx >= 0) updated[idx] = newCat;
      else updated.push(newCat);
    } else {
      updated.push(newCat);
    }
    updated.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    updated.forEach((c, idx) => { c.serial = idx + 1; });

    setCircularCategories(updated);
    await saveJobCircularCategoriesToDb(updated);
    triggerNotification("success", editingCircularCatId ? "ক্যাটাগরি আপডেট করা হয়েছে!" : "নতুন ক্যাটাগরি যোগ করা হয়েছে!");
    handleCancelCircularCatEdit(updated.length + 1);
  };

  const handleCancelCircularCatEdit = (nextSerial?: number) => {
    setEditingCircularCatId(null);
    setCircularCatSerial(nextSerial ?? circularCategories.length + 1);
    setCircularCatName("");
    setCircularCatImageUrl("/assets/circulars/govt.svg");
    setCircularCatIcon("Briefcase");
    setCircularCatActive(true);
  };

  const handleEditCircularCat = (cat: JobCircularCategory) => {
    setEditingCircularCatId(cat.id);
    setCircularCatSerial(cat.serial || 1);
    setCircularCatName(cat.name || "");
    setCircularCatImageUrl(cat.imageUrl || "");
    setCircularCatIcon(cat.icon || "Briefcase");
    setCircularCatActive(cat.active !== false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteCircularCat = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "চাকরির ক্যাটাগরি ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" ক্যাটাগরিটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = circularCategories
          .filter((c) => c.id !== id)
          .map((c, idx) => ({ ...c, serial: idx + 1 }));
        setCircularCategories(updated);
        await saveJobCircularCategoriesToDb(updated);
        triggerNotification("success", `"${name}" ডিলিট করা হয়েছে।`);
        if (editingCircularCatId === id) handleCancelCircularCatEdit(updated.length + 1);
      },
    });
  };

  const handleToggleCircularCatActive = async (id: string) => {
    const updated = circularCategories.map((c) =>
      c.id === id ? { ...c, active: c.active === false } : c
    );
    setCircularCategories(updated);
    await saveJobCircularCategoriesToDb(updated);
    triggerNotification("success", "ক্যাটাগরি স্ট্যাটাস আপডেট করা হয়েছে!");
  };

  const handleMoveCircularCatSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= circularCategories.length) return;
    const newList = [...circularCategories];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setCircularCategories(newList);
    await saveJobCircularCategoriesToDb(newList);
    triggerNotification("success", "সাবজেক্টের সিরিয়াল পরিবর্তন সেভ হয়েছে!");
  };

  const mergeCircularPosts = (prev: JobCircularPost[], incoming: JobCircularPost[]) => {
    const map = new Map<string, JobCircularPost>();
    for (const p of prev) map.set(p.id, p);
    for (const p of incoming) map.set(p.id, p);
    return Array.from(map.values()).sort(
      (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)
    );
  };

  const ensureCircularPostsLoaded = async (targetCount: number) => {
    if (circularPosts.length >= targetCount || !circularHasMore || isLoadingMoreCirculars) return;
    const needed = Math.max(1, targetCount - circularPosts.length);
    setIsLoadingMoreCirculars(true);
    try {
      const page = await fetchJobCircularsPageFromDb({
        limit: needed,
        offset: circularPosts.length,
        postsOnly: true,
      });
      if (page.posts.length > 0) {
        setCircularPosts((prev) => mergeCircularPosts(prev, page.posts));
      }
      setCircularTotalCount(page.total);
      setCircularHasMore(page.hasMore);
    } finally {
      setIsLoadingMoreCirculars(false);
    }
  };

  const handleSelectCircularLimit = (lim: number) => {
    setCircularVisibleLimit(lim);
    void ensureCircularPostsLoaded(lim);
  };

  const handleLoadMoreCirculars = () => {
    const nextLimit = circularVisibleLimit + 5;
    setCircularVisibleLimit(nextLimit);
    void ensureCircularPostsLoaded(nextLimit);
  };

  const handleSaveCircularPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCatIds = circularPostCategoryIds.filter(Boolean);
    if (!circularPostTitle.trim() || cleanCatIds.length === 0) {
      triggerNotification("error", "শিরোনাম ও অন্তত একটি ক্যাটাগরি নির্বাচন করুন।");
      return;
    }
    const existing = editingCircularPostId ? circularPosts.find((p) => p.id === editingCircularPostId) : null;
    const cleanFileUrl = circularPostFileUrl.trim();
    const cleanApplyUrl = circularPostApplyUrl.trim();
    const post: JobCircularPost = {
      id: editingCircularPostId || `circ_post_${Date.now()}`,
      categoryId: cleanCatIds[0],
      categoryIds: cleanCatIds,
      title: circularPostTitle.trim(),
      organization: circularPostOrganization.trim(),
      vacancies: circularPostVacancies.trim(),
      deadline: circularPostDeadline.trim(),
      fileType: detectCircularFileType(cleanFileUrl || cleanApplyUrl, circularPostFileType),
      fileUrl: cleanFileUrl,
      applyUrl: cleanApplyUrl,
      description: circularPostDescription.trim(),
      views: existing?.views ?? 0,
      publishedAt: existing?.publishedAt || new Date().toISOString(),
      active: circularPostActive,
    };

    const updated = (editingCircularPostId
      ? circularPosts.map((p) => (p.id === editingCircularPostId ? post : p))
      : [post, ...circularPosts]
    ).sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0));

    setCircularPosts(updated);
    if (!editingCircularPostId) {
      setCircularTotalCount((prev) => Math.max(prev, circularPosts.length) + 1);
    }
    if (Object.keys(circularCategoryCounts).length > 0) {
      setCircularCategoryCounts((prev) => {
        const next = { ...prev };
        if (existing) {
          getCircularPostCategoryIds(existing).forEach((cid) => {
            if (next[cid]) next[cid] = Math.max(0, next[cid] - 1);
          });
        }
        getCircularPostCategoryIds(post).forEach((cid) => {
          next[cid] = (next[cid] || 0) + 1;
        });
        return next;
      });
    }
    await upsertJobCircularPostInDb(post);
    triggerNotification("success", editingCircularPostId ? "বিজ্ঞপ্তি আপডেট ও Supabase-এ সেভ হয়েছে!" : "নতুন চাকরির বিজ্ঞপ্তি প্রকাশ ও সেভ হয়েছে!");
    handleCancelCircularPostEdit();
  };

  const handleCancelCircularPostEdit = () => {
    setEditingCircularPostId(null);
    setCircularPostCategoryIds([circularCategories[0]?.id || "circ-govt"]);
    setCircularPostTitle("");
    setCircularPostOrganization("");
    setCircularPostVacancies("");
    setCircularPostDeadline("");
    setCircularPostFileType("pdf");
    setCircularPostFileUrl("");
    setCircularPostApplyUrl("");
    setCircularPostDescription("");
    setCircularPostActive(true);
  };

  const handleEditCircularPost = (post: JobCircularPost) => {
    setEditingCircularPostId(post.id);
    const ids = getCircularPostCategoryIds(post);
    setCircularPostCategoryIds(ids.length > 0 ? ids : [circularCategories[0]?.id || ""]);
    setCircularPostTitle(post.title || "");
    setCircularPostOrganization(post.organization || "");
    setCircularPostVacancies(post.vacancies || "");
    setCircularPostDeadline(post.deadline || "");
    setCircularPostFileType(post.fileType || detectCircularFileType(post.fileUrl || post.applyUrl));
    setCircularPostFileUrl(post.fileUrl || "");
    setCircularPostApplyUrl(post.applyUrl || "");
    setCircularPostDescription(post.description || "");
    setCircularPostActive(post.active !== false);
  };

  const handleToggleCircularPostActive = async (id: string) => {
    const target = circularPosts.find((p) => p.id === id);
    const nextActive = target ? target.active === false : true;
    const updated = circularPosts.map((p) =>
      p.id === id ? { ...p, active: nextActive } : p
    );
    setCircularPosts(updated);
    await toggleJobCircularPostInDb(id, nextActive);
    triggerNotification("success", "বিজ্ঞপ্তির স্ট্যাটাস আপডেট হয়েছে!");
  };

  const handleDeleteCircularPost = (id: string, title?: string) => {
    requestDeleteConfirmation({
      title: "চাকরির বিজ্ঞপ্তি ডিলেট সতর্কবার্তা",
      itemName: title || "চাকরির বিজ্ঞপ্তি",
      message: `আপনি কি নিশ্চিত যে ${title ? `"${title}" ` : "এই "}বিজ্ঞপ্তিটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const target = circularPosts.find((p) => p.id === id);
        const updated = circularPosts.filter((p) => p.id !== id);
        setCircularPosts(updated);
        setCircularTotalCount((prev) => Math.max(updated.length, prev - 1));
        if (target && Object.keys(circularCategoryCounts).length > 0) {
          setCircularCategoryCounts((prev) => {
            const next = { ...prev };
            getCircularPostCategoryIds(target).forEach((cid) => {
              if (next[cid]) next[cid] = Math.max(0, next[cid] - 1);
            });
            return next;
          });
        }
        await deleteJobCircularPostInDb(id);
        triggerNotification("success", "বিজ্ঞপ্তি ডিলিট করা হয়েছে।");
        if (editingCircularPostId === id) handleCancelCircularPostEdit();
      },
    });
  };

  const handleMoveCourseSubSubjectInList = async (courseIndex: number, subIndex: number, direction: "up" | "down") => {
    const course = coursesList[courseIndex];
    if (!course || !course.subSubjects) return;
    const targetSubIdx = direction === "up" ? subIndex - 1 : subIndex + 1;
    if (targetSubIdx < 0 || targetSubIdx >= course.subSubjects.length) return;
    const updatedSubs = [...course.subSubjects];
    const temp = updatedSubs[subIndex];
    updatedSubs[subIndex] = updatedSubs[targetSubIdx];
    updatedSubs[targetSubIdx] = temp;
    updatedSubs.forEach((s, i) => { s.serial = i + 1; });

    const newList = coursesList.map((c, idx) =>
      idx === courseIndex ? { ...c, subSubjects: updatedSubs } : c
    );
    setCoursesList(newList);
    if (editingCourseId === course.id) {
      setCourseFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
    }
    await saveCoursesToDb(newList);
    triggerNotification("success", "সাব-সাবজেক্টের সিরিয়াল আপডেট করা হয়েছে!");
  };

  const handleMovePrepSubSubjectInList = async (prepIndex: number, subIndex: number, direction: "up" | "down") => {
    const prep = prepSubjectsList[prepIndex];
    if (!prep || !prep.subSubjects) return;
    const targetSubIdx = direction === "up" ? subIndex - 1 : subIndex + 1;
    if (targetSubIdx < 0 || targetSubIdx >= prep.subSubjects.length) return;
    const updatedSubs = [...prep.subSubjects];
    const temp = updatedSubs[subIndex];
    updatedSubs[subIndex] = updatedSubs[targetSubIdx];
    updatedSubs[targetSubIdx] = temp;
    updatedSubs.forEach((s, i) => { s.serial = i + 1; });

    const newList = prepSubjectsList.map((p, idx) =>
      idx === prepIndex ? { ...p, subSubjects: updatedSubs } : p
    );
    setPrepSubjectsList(newList);
    if (editingPrepId === prep.id) {
      setPrepFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
    }
    await savePrepSubjectsToDb(newList);
    triggerNotification("success", "সাব-সাবজেক্টের সিরিয়াল আপডেট করা হয়েছে!");
  };

  const handleDeletePrepSubSubjectInList = (prepIndex: number, subIndex: number) => {
    const prep = prepSubjectsList[prepIndex];
    if (!prep || !prep.subSubjects) return;
    const subItem = prep.subSubjects[subIndex];
    if (!subItem) return;

    requestDeleteConfirmation({
      title: "সাব-সাবজেক্ট ডিলেট সতর্কবার্তা",
      itemName: `${prep.bnName || prep.name} → ${subItem.name}`,
      message: `আপনি কি নিশ্চিত যে "${prep.bnName || prep.name}" থেকে "${subItem.name}" সাব-সাবজেক্টটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updatedSubs = prep.subSubjects!
          .filter((_, i) => i !== subIndex)
          .map((s, i) => ({ ...s, serial: i + 1 }));

        const newList = prepSubjectsList.map((p, idx) =>
          idx === prepIndex ? { ...p, subSubjects: updatedSubs } : p
        );
        setPrepSubjectsList(newList);
        if (editingPrepId === prep.id) {
          setPrepFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
          setHasUnsavedPrepChanges(false);
        }
        await savePrepSubjectsToDb(newList);
        triggerNotification("success", "সাব-সাবজেক্ট স্থায়ীভাবে ডিলিট ও সার্ভারে সেভ করা হয়েছে!");
      },
    });
  };

  return {
    coursesList,
    setCoursesList,
    editingCourseId,
    setEditingCourseId,
    courseFormSerial,
    setCourseFormSerial,
    courseFormId,
    setCourseFormId,
    courseFormName,
    setCourseFormName,
    courseFormTitle,
    setCourseFormTitle,
    courseFormDesc,
    setCourseFormDesc,
    courseFormCategory,
    setCourseFormCategory,
    courseFormIcon,
    setCourseFormIcon,
    courseFormBg,
    setCourseFormBg,
    courseFormIconColor,
    setCourseFormIconColor,
    courseFormSubSubjects,
    setCourseFormSubSubjects,
    prepSubjectsList,
    setPrepSubjectsList,
    editingPrepId,
    setEditingPrepId,
    prepFormSerial,
    setPrepFormSerial,
    prepFormId,
    setPrepFormId,
    prepFormName,
    setPrepFormName,
    prepFormBnName,
    setPrepFormBnName,
    prepFormSub,
    setPrepFormSub,
    prepFormIcon,
    setPrepFormIcon,
    prepFormBg,
    setPrepFormBg,
    prepFormText,
    setPrepFormText,
    prepFormShowQuickTools,
    setPrepFormShowQuickTools,
    prepFormSubSubjects,
    setPrepFormSubSubjects,
    hasUnsavedPrepChanges,
    setHasUnsavedPrepChanges,
    circularCategories,
    setCircularCategories,
    circularPosts,
    setCircularPosts,
    circularVisibleLimit,
    setCircularVisibleLimit,
    circularTotalCount,
    setCircularTotalCount,
    circularCategoryCounts,
    setCircularCategoryCounts,
    circularHasMore,
    setCircularHasMore,
    isLoadingCirculars,
    setIsLoadingCirculars,
    isLoadingMoreCirculars,
    setIsLoadingMoreCirculars,
    editingCircularCatId,
    setEditingCircularCatId,
    circularCatSerial,
    setCircularCatSerial,
    circularCatName,
    setCircularCatName,
    circularCatImageUrl,
    setCircularCatImageUrl,
    circularCatIcon,
    setCircularCatIcon,
    circularCatActive,
    setCircularCatActive,
    editingCircularPostId,
    setEditingCircularPostId,
    circularPostCategoryIds,
    setCircularPostCategoryIds,
    circularPostTitle,
    setCircularPostTitle,
    circularPostOrganization,
    setCircularPostOrganization,
    circularPostVacancies,
    setCircularPostVacancies,
    circularPostDeadline,
    setCircularPostDeadline,
    circularPostFileType,
    setCircularPostFileType,
    circularPostFileUrl,
    setCircularPostFileUrl,
    circularPostApplyUrl,
    setCircularPostApplyUrl,
    circularPostDescription,
    setCircularPostDescription,
    circularPostActive,
    setCircularPostActive,
    showCircularSqlBox,
    setShowCircularSqlBox,
    circularDeadlineInputRef,
    handleEditCourse,
    handleCancelCourseEdit,
    handleSaveCourse,
    handleDeleteCourse,
    handleMoveCourseSerial,
    handleEditPrep,
    handleCancelPrepEdit,
    handleSavePrep,
    handleDeletePrep,
    handleMovePrepSerial,
    handleCircularImageUpload,
    handleSaveCircularCat,
    handleCancelCircularCatEdit,
    handleEditCircularCat,
    handleDeleteCircularCat,
    handleToggleCircularCatActive,
    handleMoveCircularCatSerial,
    mergeCircularPosts,
    ensureCircularPostsLoaded,
    handleSelectCircularLimit,
    handleLoadMoreCirculars,
    handleSaveCircularPost,
    handleCancelCircularPostEdit,
    handleEditCircularPost,
    handleToggleCircularPostActive,
    handleDeleteCircularPost,
    handleMoveCourseSubSubjectInList,
    handleMovePrepSubSubjectInList,
    handleDeletePrepSubSubjectInList,
  };
}
