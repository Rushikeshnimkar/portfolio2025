import type { Metadata } from "next";
import Section from "@/components/sections/ContactSection";
import { ThemeScope } from "@/features/theme/ThemeProvider";
export const metadata:Metadata={title:"Contact | Rushikesh Nimkar",alternates:{canonical:"/contact"}};
export default function Page(){return <main id="main-content"><ThemeScope id="contact"><Section /></ThemeScope></main>;}
