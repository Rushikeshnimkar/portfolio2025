import { portfolioCardData } from "@/data/portfolio/cards";import { cardSchema } from "./card-schema";
export function generateStructuredResponse(queryType:string){const value=portfolioCardData(queryType);if(!value)return null;const parsed=cardSchema.safeParse(value);return parsed.success?parsed.data:null;}
