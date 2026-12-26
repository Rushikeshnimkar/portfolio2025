import type { Metadata } from "next";
import Section from "@/components/sections/ExperienceSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"Experience | Rushikesh Nimkar",alternates:{canonical:"/experience"}};
export default function Page(){return <main id="main-content"><ThemeScope id="experience"><Section /></ThemeScope></main>;}
