export interface EducationItem {
  id: string;
  degree: string;
  subject: string;
  institution: string;
  board: string;
  result: string;
  passingYear: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  duration: string;
  details: string;
}

export interface TrainingItem {
  id: string;
  title: string;
  institute: string;
  duration: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  designation: string;
  organization: string;
  phone: string;
  email: string;
}

export interface CvData {
  language: "en" | "bn";
  template: "classic" | "modern";
  accentColor: string;
  showPhoto: boolean;
  photoDataUrl: string;
  fullName: string;
  headline: string;
  phone: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  website: string;
  careerObjective: string;
  fatherName: string;
  motherName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  religion: string;
  maritalStatus: string;
  bloodGroup: string;
  nidNumber: string;
  educations: EducationItem[];
  experiences: ExperienceItem[];
  skills: string;
  computerSkills: string;
  languages: string;
  trainings: TrainingItem[];
  projectsOrAchievements: string;
  hobbies: string;
  references: ReferenceItem[];
  showDeclaration: boolean;
  declarationText: string;
  signatureName: string;
  signatureDate: string;
}

export const STORAGE_KEY = "jobmaster_cv_builder_data_v1";

export const ACCENT_THEMES = [
  { id: "navy", label: "Classic Navy", color: "#1E293B" },
  { id: "orange", label: "JobMaster Orange", color: "#129AE8" },
  { id: "teal", label: "Deep Teal", color: "#0F766E" },
  { id: "blue", label: "Corporate Blue", color: "#0E82C6" },
];

export const DEFAULT_DECLARATION_EN =
  "I hereby declare that all the information stated above is true and accurate to the best of my knowledge and belief.";
export const DEFAULT_DECLARATION_BN =
  "আমি এই মর্মে অঙ্গীকার করছি যে, উপরে বর্ণিত সকল তথ্য আমার জানামতে সম্পূর্ণ সত্য ও সঠিক।";

export const EMPTY_CV_DATA = (initialName = "", initialEmail = ""): CvData => ({
  language: "en",
  template: "classic",
  accentColor: "#1E293B",
  showPhoto: true,
  photoDataUrl: "",
  fullName: initialName,
  headline: "",
  phone: "",
  email: initialEmail,
  presentAddress: "",
  permanentAddress: "",
  website: "",
  careerObjective: "",
  fatherName: "",
  motherName: "",
  dateOfBirth: "",
  gender: "",
  nationality: "",
  religion: "",
  maritalStatus: "",
  bloodGroup: "",
  nidNumber: "",
  educations: [
    {
      id: "edu-1",
      degree: "",
      subject: "",
      institution: "",
      board: "",
      result: "",
      passingYear: "",
    },
  ],
  experiences: [],
  skills: "",
  computerSkills: "",
  languages: "",
  trainings: [],
  projectsOrAchievements: "",
  hobbies: "",
  references: [],
  showDeclaration: true,
  declarationText: DEFAULT_DECLARATION_EN,
  signatureName: initialName,
  signatureDate: "",
});

export const SAMPLE_CV_DATA: CvData = {
  language: "en",
  template: "classic",
  accentColor: "#1E293B",
  showPhoto: true,
  photoDataUrl: "",
  fullName: "Md. Tariqul Islam",
  headline: "Officer / Management Trainee Candidate",
  phone: "+880 1711-000000",
  email: "tariqul.example@gmail.com",
  presentAddress: "House 24, Road 6, Mirpur-10, Dhaka-1216",
  permanentAddress: "Village: Shantipur, Post: Sadar, Cumilla",
  website: "linkedin.com/in/tariqul-islam",
  careerObjective:
    "Seeking a challenging and growth-oriented position in a reputed organization where I can utilize my analytical, administrative, and problem-solving skills to contribute to organizational excellence.",
  fatherName: "Md. Abdul Karim",
  motherName: "Mrs. Rahima Begum",
  dateOfBirth: "15 March 1999",
  gender: "Male",
  nationality: "Bangladeshi",
  religion: "Islam",
  maritalStatus: "Unmarried",
  bloodGroup: "O+",
  nidNumber: "19991234567890",
  educations: [
    {
      id: "s-edu-1",
      degree: "MBA / Masters",
      subject: "Finance & Banking",
      institution: "University of Dhaka",
      board: "Dhaka",
      result: "CGPA 3.75 / 4.00",
      passingYear: "2023",
    },
    {
      id: "s-edu-2",
      degree: "BBA / Honours",
      subject: "Finance",
      institution: "University of Dhaka",
      board: "Dhaka",
      result: "CGPA 3.68 / 4.00",
      passingYear: "2022",
    },
    {
      id: "s-edu-3",
      degree: "HSC",
      subject: "Business Studies",
      institution: "Dhaka City College",
      board: "Dhaka",
      result: "GPA 5.00 / 5.00",
      passingYear: "2017",
    },
    {
      id: "s-edu-4",
      degree: "SSC",
      subject: "Business Studies",
      institution: "Cumilla Zilla School",
      board: "Cumilla",
      result: "GPA 5.00 / 5.00",
      passingYear: "2015",
    },
  ],
  experiences: [
    {
      id: "s-exp-1",
      role: "Junior Executive (Intern)",
      company: "ABC Financial Services Ltd.",
      location: "Motijheel, Dhaka",
      duration: "Jan 2024 – Dec 2024",
      details:
        "Assisted in preparing daily financial reports, client documentation verification, and data analysis using MS Excel.",
    },
  ],
  skills:
    "Analytical Thinking, Team Leadership, Report Writing, Time Management, Public Speaking",
  computerSkills:
    "MS Word, MS Excel (Advanced), MS PowerPoint, Google Workspace, Bangla & English Typing",
  languages: "Bengali (Native), English (Fluent in Reading, Writing & Speaking)",
  trainings: [
    {
      id: "s-trn-1",
      title: "Certificate Course on Banking & Financial Modeling",
      institute: "BIBM Training Center",
      duration: "3 Months (2024)",
    },
  ],
  projectsOrAchievements:
    "• Champion in Inter-Department Case Competition 2022\n• Active Member of University Career & Debate Club",
  hobbies: "Reading Non-Fiction, Volunteering, Chess",
  references: [
    {
      id: "s-ref-1",
      name: "Prof. Dr. Kamal Uddin",
      designation: "Professor, Dept. of Finance",
      organization: "University of Dhaka",
      phone: "+880 1811-000000",
      email: "kamal.du@example.edu",
    },
  ],
  showDeclaration: true,
  declarationText: DEFAULT_DECLARATION_EN,
  signatureName: "Md. Tariqul Islam",
  signatureDate: "",
};

export const OBJECTIVE_PRESETS = [
  {
    label: "বাংলা অবজেক্টিভ",
    text: "একটি স্বনামধন্য প্রতিষ্ঠানে দায়িত্বশীল পদে কাজ করে আমার শিক্ষাগত যোগ্যতা, দক্ষতা ও নিষ্ঠার মাধ্যমে প্রতিষ্ঠানের উন্নয়নে সক্রিয় ভূমিকা রাখতে চাই।",
    lang: "bn" as const,
  },
  {
    label: "ফ্রেশ গ্র্যাজুয়েট (বাংলা)",
    text: "একটি গতিশীল ও প্রবৃদ্ধিশীল প্রতিষ্ঠানে দীর্ঘমেয়াদী ক্যারিয়ার গড়তে চাই, যেখানে আমার একাডেমিক জ্ঞান, বিশ্লেষণধর্মী চিন্তাভাবনা এবং নিষ্ঠার মাধ্যমে প্রতিষ্ঠানের লক্ষ্য অর্জনে কার্যকর অবদান রাখতে পারব।",
    lang: "bn" as const,
  },
  {
    label: "ব্যাংক ও কর্পোরেট (বাংলা)",
    text: "একজন নিবেদিতপ্রাণ ও দায়িত্বশীল স্নাতক হিসেবে ব্যাংক ও কর্পোরেট প্রতিষ্ঠানে অফিসার পদে যুক্ত হয়ে আমার গাণিতিক, আর্থিক বিশ্লেষণ এবং গ্রাহকসেবা দক্ষতার মাধ্যমে প্রতিষ্ঠানের সাফল্যে অবদান রাখতে চাই।",
    lang: "bn" as const,
  },
  {
    label: "ফ্রেশ গ্র্যাজুয়েট (English)",
    text: "To build a long-term career in a dynamic and growth-oriented organization where my academic knowledge, analytical thinking, and strong work ethic can add measurable value.",
    lang: "en" as const,
  },
  {
    label: "ব্যাংক ও কর্পোরেট (English)",
    text: "Dedicated and detail-oriented graduate seeking an Officer position to leverage strong quantitative, financial analysis, and customer service skills toward institutional success.",
    lang: "en" as const,
  },
];

export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

export type CvBlock =
  | { id: string; kind: "header"; keepWithNext?: boolean }
  | { id: string; kind: "sectionTitle"; title: string; keepWithNext: true }
  | { id: string; kind: "paragraph"; text: string; justify?: boolean }
  | { id: string; kind: "experienceItem"; exp: ExperienceItem }
  | { id: string; kind: "eduThead"; keepWithNext: true }
  | { id: string; kind: "eduRow"; edu: EducationItem }
  | { id: string; kind: "skillRow"; label: string; value: string }
  | { id: string; kind: "trainingItem"; trn: TrainingItem }
  | { id: string; kind: "personalRow"; label: string; value: string }
  | { id: string; kind: "refPair"; refs: ReferenceItem[]; twoCols: boolean }
  | { id: string; kind: "declarationFooter" };

export function getBlockMarginTop(prevKind: CvBlock["kind"] | null, currKind: CvBlock["kind"]): number {
  if (!prevKind) return 0;
  if (prevKind === "header") return 20;
  if (currKind === "sectionTitle") return 15;
  if (prevKind === "sectionTitle") return 8;
  if (currKind === "declarationFooter") return 16;
  if (currKind === "eduRow" && (prevKind === "eduThead" || prevKind === "eduRow")) return 0;
  if (currKind === "personalRow" && prevKind === "personalRow") return 0;
  if (currKind === "experienceItem" && prevKind === "experienceItem") return 10;
  if (currKind === "trainingItem" && prevKind === "trainingItem") return 6;
  if (currKind === "skillRow" && prevKind === "skillRow") return 5;
  if (currKind === "paragraph" && prevKind === "paragraph") return 4;
  if (currKind === "refPair" && prevKind === "refPair") return 10;
  return 6;
}

export interface CvMakerViewProps {
  initialName?: string;
  initialEmail?: string;
  soundEnabled?: boolean;
  quizAudio?: any;
}

export const hasText = (v?: string | null): boolean => Boolean(v && v.trim().length > 0);

// Process uploaded image into crisp passport aspect ratio (3.5 : 4.5) DataURL
export function processPassportPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("ফাইল পড়া যায়নি"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ছবি লোড করা যায়নি"));
      img.onload = () => {
        const targetRatio = 35 / 45; // Standard passport ratio (35mm x 45mm)
        const targetWidth = 420;
        const targetHeight = 540;

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        const imgRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sWidth = img.width;
        let sHeight = img.height;

        if (imgRatio > targetRatio) {
          sWidth = img.height * targetRatio;
          sx = (img.width - sWidth) / 2;
        } else {
          sHeight = img.width / targetRatio;
          sy = Math.max(0, (img.height - sHeight) * 0.25); // Bias slightly upward for portrait head framing
        }

        ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL("image/jpeg", 0.92));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
