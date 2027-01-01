import type { Metadata } from "next";
import CvMakerPageClient from "./CvMakerPageClient";

const PAGE_URL = "https://jobmaster.com.bd/cvmaker";
const PAGE_TITLE = "CV Maker – ফ্রি প্রফেশনাল সিভি তৈরি | Job Master";
const PAGE_DESCRIPTION =
  "Job Master CV Maker দিয়ে সহজেই বাংলা ও ইংরেজিতে আধুনিক ও প্রফেশনাল চাকরির সিভি তৈরি করে এক ক্লিকে PDF ডাউনলোড করুন।";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
    siteName: "Job Master",
    locale: "bn_BD",
    type: "website",
    images: [
      {
        url: "/api/icons/icon-192.png",
        width: 192,
        height: 192,
        alt: "Job Master CV Maker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/icon-192.png"],
  },
};

const cvMakerStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Job Master CV Maker",
  alternateName: "জব মাস্টার সিভি মেকার",
  url: PAGE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "All",
  inLanguage: ["bn-BD", "en"],
  description: PAGE_DESCRIPTION,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "BDT",
  },
  publisher: {
    "@type": "Organization",
    name: "Job Master",
    url: "https://jobmaster.com.bd",
  },
};

export default function CvMakerPage() {
  return (
    <>
      <script
        id="cvmaker-json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cvMakerStructuredData) }}
      />
      <CvMakerPageClient />
    </>
  );
}
