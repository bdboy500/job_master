import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "এডমিন প্যানেল - Job Master",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
