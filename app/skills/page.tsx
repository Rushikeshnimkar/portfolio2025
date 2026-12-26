import type { Metadata } from "next";
import Section from "@/components/sections/SkillsSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"Skills | Rushikesh Nimkar",alternates:{canonical:"/skills"}};
export default function Page(){return <main id="main-content"><ThemeScope id="skills"><Section /></ThemeScope></main>;}
