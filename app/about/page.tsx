import type { Metadata } from "next";
import Section from "@/components/sections/AboutSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"About | Rushikesh Nimkar",alternates:{canonical:"/about"}};
export default function Page(){return <main id="main-content"><ThemeScope id="about"><Section /></ThemeScope></main>;}
