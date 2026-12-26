import { profile } from "./profile";


// Update the generateStructuredResponse function to handle specific project types
export function portfolioCardData(queryType: string): {type:string;data:unknown} | null {
    // Define individual project templates
    const projectTemplates: Record<string, unknown[]> = {
        gitsplit_project: [
            {
                title: "Gitsplit",
                description:
                    "A funding platform for open-source projects using Next.js, Golang, and PostgreSQL.",
                technologies: ["Next.js", "Golang", "PostgreSQL", "GitHub API"],
                link: "https://ethglobal.com/showcase/gitsplit-pkp5d",
            },
        ],
        cryptorage_project: [
            {
                title: "Cryptorage",
                description:
                    "Chrome extension using React.js and Supabase for secure data storage with blockchain integration.",
                technologies: [
                    "React.js",
                    "Supabase",
                    "Walrus Blockchain",
                    "OCR",
                    "Gemini Nano",
                ],
                link: "https://dorahacks.io/buidl/16435",
            },
        ],
        terminal_ai_project: [
            {
                title: "Terminal AI Assistant",
                description:
                    "Node.js CLI tool that converts natural language into Windows command line instructions.",
                technologies: ["Node.js", "DeepSeek-V3 AI", "CLI"],
                link: "https://www.npmjs.com/package/terminal-ai-assistant",
            },
        ],
        fleeman_project: [
            {
                title: "Fleet Management System (Fleeman)",
                description:
                    "A robust full-stack vehicle rental platform managing 100+ hubs, featuring dynamic pricing, role-based workflows, and Razorpay integration.",
                technologies: ["Java Spring Boot", "Next.js 14", "MySQL", "Razorpay", "JWT & OAuth2", "Docker"],
                link: "https://github.com/orgs/fleet-management-cdac/repositories",
                hubs: "100+ Locations",
                overview: "Engineered a full-stack vehicle rental platform handling 100+ hub locations with real-time inventory, dynamic pricing (monthly/weekly/daily rates), and booking workflows.",
                bookingFlow: [
                    { step: 1, title: "Search & Filter", desc: "Select pickup/return locations & dates. System queries available vehicles, filtering out blocked or maintained items." },
                    { step: 2, title: "Dynamic Pricing", desc: "Calculate pricing based on daily, weekly, or monthly durations dynamically." },
                    { step: 3, title: "Checkout", desc: "Secure profile auto-fill and dynamic billing." },
                    { step: 4, title: "Razorpay Payment", desc: "Integrated payment gateway. Success status confirms bookings." },
                    { step: 5, title: "Invoicing", desc: "Automatic PDF invoice generation, updating My Bookings section." }
                ],
                staffWorkflow: [
                    { step: 1, title: "Verification", desc: "Match customer license and identification details." },
                    { step: 2, title: "Inspection & Handover", desc: "Verify odometer reading, inspect damages, sign off. Set booking to ACTIVE." },
                    { step: 3, title: "Return Logistics", desc: "Check for late return or damages. Compute extra costs and close booking as COMPLETED." }
                ],
                adminWorkflow: [
                    { step: 1, title: "Fleet Allocation", desc: "Hub-level vehicle management, maintenance scheduling." },
                    { step: 2, title: "Staff Control", desc: "Create staff, assign hub permissions." },
                    { step: 3, title: "Analytics", desc: "Visual dashboard for bookings, revenue, and utilization stats." },
                    { step: 4, title: "Inter-City Transfers", desc: "Enable coordinate vehicle transfers between hubs." }
                ]
            }
        ],
    };

    // Define individual contact templates
    const contactTemplates: Record<string, { email?: string; phone?: string; location?: string; discord?: string; type: string }> = {
        email_contact: {
            email: profile.email,
            type: "Email",
        },
        phone_contact: {
            phone: profile.phone,
            type: "Phone",
        },
        location_contact: {
            location: profile.location,
            type: "Location",
        },
        discord_contact: {
            discord: "https://discord.com/users/748192618659315753",
            type: "Discord",
        },
    };

    // Define individual link templates
    const linkTemplates: Record<string, { title: string; url: string; description: string }[]> = {
        resume_link: [
            {
                title: "Resume",
                url: "https://www.rushikeshnimkar.com/resume",
                description:
                    "View my detailed resume with skills, experience, and education",
            },
        ],
        github_link: [
            {
                title: "GitHub Profile",
                url: profile.github,
                description:
                    "Check out my code repositories and open-source contributions",
            },
        ],
        linkedin_link: [
            {
                title: "LinkedIn Profile",
                url: profile.linkedin,
                description: "Connect with me professionally on LinkedIn",
            },
        ],
        discord_link: [
            {
                title: "Discord Server",
                url: "https://discord.com/users/748192618659315753",
                description: "Join my Discord community",
            },
        ],
        portfolio_link: [
            {
                title: "Portfolio Website",
                url: "https://www.rushikeshnimkar.com",
                description: "My personal portfolio showcasing projects and skills",
            },
        ],
        project_links: [
            {
                title: "Gitsplit Project",
                url: "https://ethglobal.com/showcase/gitsplit-pkp5d",
                description: "Funding platform for open-source projects",
            },
            {
                title: "Cryptorage Project",
                url: "https://dorahacks.io/buidl/16435",
                description: "Chrome extension for secure data storage",
            },
            {
                title: "Terminal AI Assistant",
                url: "https://www.npmjs.com/package/terminal-ai-assistant",
                description: "CLI tool for natural language command conversion",
            },
        ],
    };

    // Define the structured data templates for general categories
    const structuredDataTemplates: Record<string, unknown> = {
        skills: [
            { name: "JavaScript", category: "Programming Language" },
            { name: "Java", category: "Programming Language" },
            { name: "React.js", category: "Frontend Framework" },
            { name: "Next.js", category: "Frontend Framework" },
            { name: "TypeScript", category: "Programming Language" },
            { name: "Node.js", category: "Backend" },
            { name: "MySQL", category: "Database" },
            { name: "PostgreSQL", category: "Database" },
            { name: "Docker", category: "DevOps" },
            { name: "Terraform", category: "DevOps" },
            { name: "CDK", category: "Cloud & DevOps" },
            { name: "Jenkins", category: "CI/CD & DevOps" },
            { name: "Git", category: "Version Control" },
            { name: "AWS", category: "Cloud" },
            { name: "AWS EC2", category: "Cloud" },
            { name: "Google Cloud", category: "Cloud" },
            { name: "Claude Code", category: "AI & ML" },
            { name: "Codex", category: "AI & ML" },
            { name: "RAG", category: "AI & ML" },
            { name: "LangChain", category: "AI & ML" },
            { name: "LangGraph", category: "AI & ML" },
        ],
        projects: [
            {
                title: "Gitsplit",
                description:
                    "A funding platform for open-source projects using Next.js, Golang, and PostgreSQL.",
                technologies: ["Next.js", "Golang", "PostgreSQL", "GitHub API"],
                link: "https://ethglobal.com/showcase/gitsplit-pkp5d",
            },
            {
                title: "Cryptorage",
                description:
                    "Chrome extension using React.js and Supabase for secure data storage with blockchain integration.",
                technologies: [
                    "React.js",
                    "Supabase",
                    "Walrus Blockchain",
                    "OCR",
                    "Gemini Nano",
                ],
                link: "https://dorahacks.io/buidl/16435",
            },
            {
                title: "Terminal AI Assistant",
                description:
                    "Node.js CLI tool that converts natural language into Windows command line instructions.",
                technologies: ["Node.js", "DeepSeek-V3 AI", "CLI"],
                link: "https://www.npmjs.com/package/terminal-ai-assistant",
            },
        ],
        experience: [profile.employment],
        education: [{title:"Postgraduate Diploma in Advanced Computing",institution:"CDAC SMVITA, Mumbai",period:"2025 - Feb 2026",description:"Full-stack development, cloud technologies and hands-on project building."},
            {
                title: "BE Computer Engineering",
                institution: "AISSMS COE, Pune",
                period: "2020 - 2024",
                description: "Bachelor's degree in Computer Engineering",
            },
            {
                title: "12th Grade",
                institution: "DR. M.K. UMATHE COLLEGE, Nagpur",
                period: "2019 - 2020",
                description: "Higher secondary education",
            },
            {
                title: "10th Grade",
                institution: "SCHOOL OF SCHOLARS, Nagpur",
                period: "2017 - 2018",
                description: "Secondary education",
            },
        ],
        contact: {
            email: profile.email,
            phone: profile.phone,
            location: profile.location,
            linkedin: profile.linkedin,
            github: profile.github,
            discord: "https://discord.com/users/748192618659315753",
            portfolio: "https://www.rushikeshnimkar.com/",
        },
        awards: [
            {
                title: "Solana Radar Hackathon 2024",
                description:
                    "Achieved 4th place out of 200+ global teams, demonstrating expertise in blockchain technology and innovative problem-solving.",
            },
            {
                title: "Sui Overflow 2024",
                description:
                    "Awarded the Community Favorite Award for Mystic Tarot, an innovative Web3 tarot reading platform on the Sui Network.",
            },
        ],
        links: [
            {
                title: "Portfolio Website",
                url: "https://www.rushikeshnimkar.com",
                description: "My personal portfolio showcasing projects and skills",
            },
            {
                title: "Resume",
                url: "https://www.rushikeshnimkar.com/resume",
                description: "View my detailed resume",
            },
            {
                title: "GitHub Profile",
                url: profile.github,
                description: "Check out my code repositories and contributions",
            },
            {
                title: "LinkedIn",
                url: profile.linkedin,
                description: "Connect with me professionally",
            },
            {
                title: "Gitsplit Project",
                url: "https://ethglobal.com/showcase/gitsplit-pkp5d",
                description: "Funding platform for open-source projects",
            },
            {
                title: "Cryptorage Project",
                url: "https://dorahacks.io/buidl/16435",
                description: "Chrome extension for secure data storage",
            },
            {
                title: "Terminal AI Assistant",
                url: "https://www.npmjs.com/package/terminal-ai-assistant",
                description: "CLI tool for natural language command conversion",
            },
        ],
    };

    // Check if it's a specific project type
    if (queryType.includes("_project")) {
        return {
            type: queryType === "fleeman_project" ? "fleeman_project" : "projects",
            data: projectTemplates[queryType],
        };
    }

    // Check if it's a specific contact type
    if (queryType.includes("_contact")) {
        return {
            type: "contact",
            data: contactTemplates[queryType],
        };
    }

    // Check if it's a specific link type
    if (queryType.includes("_link")) {
        return {
            type: "links",
            data: linkTemplates[queryType],
        };
    }

    // Otherwise return the general category data
    if (structuredDataTemplates[queryType]) {
        return {
            type: queryType,
            data: structuredDataTemplates[queryType],
        };
    }

    return null;
}

