export type { StructuredContent } from "./card-schema";
import type { StructuredContent } from "./card-schema";
export interface ChatMessage {type:"user"|"assistant";content:string;}
export interface ChatResponse {content:string;structuredContent?:StructuredContent;isSearchPerformed?:boolean;}
