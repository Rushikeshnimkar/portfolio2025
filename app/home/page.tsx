import type { Metadata } from "next";
import Section from "@/components/sections/HomeSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"Home | Rushikesh Nimkar",alternates:{canonical:"/home"}};
export default function Page(){return <main id="main-content"><ThemeScope id="hero"><Section /></ThemeScope></main>;}
