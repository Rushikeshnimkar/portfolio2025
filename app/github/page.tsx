import type { Metadata } from "next";
import Section from "@/components/sections/GithubSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"Github | Rushikesh Nimkar",alternates:{canonical:"/github"}};
export default function Page(){return <main id="main-content"><ThemeScope id="github"><Section /></ThemeScope></main>;}
