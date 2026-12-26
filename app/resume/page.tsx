import type { Metadata } from "next";
import Section from "@/components/sections/ResumeSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"Resume | Rushikesh Nimkar",alternates:{canonical:"/resume"}};
export default function Page(){return <main id="main-content"><ThemeScope id="resume"><Section /></ThemeScope></main>;}
