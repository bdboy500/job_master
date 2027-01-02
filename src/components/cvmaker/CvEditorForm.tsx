"use client";

import React from "react";
import { Download, Eye, Loader2 } from "lucide-react";
import { type CvData } from "@/src/lib/cvmaker_data";
import CvStyleAndPhotoSection from "./editor/CvStyleAndPhotoSection";
import { CvBasicSection, CvObjectiveSection } from "./editor/CvCoreProfileSections";
import {
  CvEducationSection,
  CvExperienceSection,
  CvSkillsSection,
  CvTrainingSection,
} from "./editor/CvExperienceEducationSections";
import {
  CvDeclarationSection,
  CvExtrasSection,
  CvPersonalInfoSection,
  CvReferencesSection,
} from "./editor/CvAdditionalSections";

interface CvEditorFormProps {
  activeMode: "edit" | "preview";
  setActiveMode: React.Dispatch<React.SetStateAction<"edit" | "preview">>;
  cv: CvData;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  openSections: Record<string, boolean>;
  toggleSection: (key: string) => void;
  getSectionCardClass: (key: string) => string;
  getSectionBtnClass: (key: string) => string;
  renderSectionChevron: (key: string) => React.ReactNode;
  applyLanguageChange: (prev: CvData, nextLang: "en" | "bn") => CvData;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleDownloadPdf: () => Promise<void>;
  isGeneratingPdf: boolean;
  playClick?: () => void;
}

export default function CvEditorForm({
  activeMode,
  setActiveMode,
  cv,
  setCv,
  openSections,
  toggleSection,
  getSectionCardClass,
  getSectionBtnClass,
  renderSectionChevron,
  applyLanguageChange,
  fileInputRef,
  handlePhotoUpload,
  handleDownloadPdf,
  isGeneratingPdf,
  playClick,
}: CvEditorFormProps) {
  if (activeMode !== "edit") {
    return null;
  }

  return (
    <div className="space-y-3">
      <CvStyleAndPhotoSection
        isOpen={Boolean(openSections.photo)}
        showPhoto={cv.showPhoto}
        photoDataUrl={cv.photoDataUrl}
        language={cv.language}
        template={cv.template}
        accentColor={cv.accentColor}
        toggleSection={toggleSection}
        setCv={setCv}
        applyLanguageChange={applyLanguageChange}
        fileInputRef={fileInputRef}
        handlePhotoUpload={handlePhotoUpload}
        playClick={playClick}
      />

      <CvBasicSection
        isOpen={Boolean(openSections.basic)}
        cardClass={getSectionCardClass("basic")}
        btnClass={getSectionBtnClass("basic")}
        chevron={renderSectionChevron("basic")}
        toggleSection={toggleSection}
        fullName={cv.fullName}
        headline={cv.headline}
        phone={cv.phone}
        email={cv.email}
        presentAddress={cv.presentAddress}
        permanentAddress={cv.permanentAddress}
        website={cv.website}
        setCv={setCv}
      />

      <CvObjectiveSection
        isOpen={Boolean(openSections.objective)}
        cardClass={getSectionCardClass("objective")}
        btnClass={getSectionBtnClass("objective")}
        chevron={renderSectionChevron("objective")}
        toggleSection={toggleSection}
        careerObjective={cv.careerObjective}
        setCv={setCv}
        applyLanguageChange={applyLanguageChange}
        playClick={playClick}
      />

      <CvEducationSection
        isOpen={Boolean(openSections.education)}
        cardClass={getSectionCardClass("education")}
        btnClass={getSectionBtnClass("education")}
        chevron={renderSectionChevron("education")}
        toggleSection={toggleSection}
        educations={cv.educations}
        setCv={setCv}
        playClick={playClick}
      />

      <CvExperienceSection
        isOpen={Boolean(openSections.experience)}
        cardClass={getSectionCardClass("experience")}
        btnClass={getSectionBtnClass("experience")}
        chevron={renderSectionChevron("experience")}
        toggleSection={toggleSection}
        experiences={cv.experiences}
        setCv={setCv}
        playClick={playClick}
      />

      <CvSkillsSection
        isOpen={Boolean(openSections.skills)}
        cardClass={getSectionCardClass("skills")}
        btnClass={getSectionBtnClass("skills")}
        chevron={renderSectionChevron("skills")}
        toggleSection={toggleSection}
        skills={cv.skills}
        computerSkills={cv.computerSkills}
        languages={cv.languages}
        setCv={setCv}
      />

      <CvTrainingSection
        isOpen={Boolean(openSections.training)}
        cardClass={getSectionCardClass("training")}
        btnClass={getSectionBtnClass("training")}
        chevron={renderSectionChevron("training")}
        toggleSection={toggleSection}
        trainings={cv.trainings}
        setCv={setCv}
        playClick={playClick}
      />

      <CvPersonalInfoSection
        isOpen={Boolean(openSections.personal)}
        cardClass={getSectionCardClass("personal")}
        btnClass={getSectionBtnClass("personal")}
        chevron={renderSectionChevron("personal")}
        toggleSection={toggleSection}
        fatherName={cv.fatherName}
        motherName={cv.motherName}
        dateOfBirth={cv.dateOfBirth}
        gender={cv.gender}
        nationality={cv.nationality}
        religion={cv.religion}
        maritalStatus={cv.maritalStatus}
        bloodGroup={cv.bloodGroup}
        nidNumber={cv.nidNumber}
        setCv={setCv}
      />

      <CvExtrasSection
        isOpen={Boolean(openSections.extras)}
        cardClass={getSectionCardClass("extras")}
        btnClass={getSectionBtnClass("extras")}
        chevron={renderSectionChevron("extras")}
        toggleSection={toggleSection}
        projectsOrAchievements={cv.projectsOrAchievements}
        hobbies={cv.hobbies}
        setCv={setCv}
      />

      <CvReferencesSection
        isOpen={Boolean(openSections.references)}
        cardClass={getSectionCardClass("references")}
        btnClass={getSectionBtnClass("references")}
        chevron={renderSectionChevron("references")}
        toggleSection={toggleSection}
        references={cv.references}
        setCv={setCv}
        playClick={playClick}
      />

      <CvDeclarationSection
        isOpen={Boolean(openSections.declaration)}
        cardClass={getSectionCardClass("declaration")}
        btnClass={getSectionBtnClass("declaration")}
        chevron={renderSectionChevron("declaration")}
        toggleSection={toggleSection}
        language={cv.language}
        showDeclaration={cv.showDeclaration}
        declarationText={cv.declarationText}
        signatureName={cv.signatureName}
        signatureDate={cv.signatureDate}
        setCv={setCv}
      />

      {/* Bottom Preview & Download Call-to-Action */}
      <div className="grid grid-cols-2 gap-2.5 pt-2">
        <button
          type="button"
          onClick={() => {
            playClick?.();
            setActiveMode("preview");
          }}
          className="py-3 px-4 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 active:scale-95 transition-all cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          <span>সিভি প্রিভিউ দেখুন</span>
        </button>

        <button
          type="button"
          disabled={isGeneratingPdf}
          onClick={handleDownloadPdf}
          className="py-3 px-4 rounded-2xl bg-[#129AE8] hover:bg-[#0E82C6] disabled:opacity-60 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 active:scale-95 transition-all cursor-pointer"
        >
          {isGeneratingPdf ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>তৈরি হচ্ছে...</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>PDF ডাউনলোড</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
