import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { getEmbeddings } from "@/lib/embeddings";
import { ApiError } from "./api";

/** Read the existing page-structure index. This module never writes vectors. */
export async function retrieveThemeContext(prompt: string): Promise<string> {
    if (!process.env.PINECONE_API_KEY || !process.env.GOOGLE_API_KEY)
        throw new ApiError(503, "Page structure retrieval is not configured.");
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([
            (async () => {
                const client = new Pinecone({apiKey:process.env.PINECONE_API_KEY!});
                const store = await PineconeStore.fromExistingIndex(getEmbeddings(), {
                    pineconeIndex:client.Index(process.env.THEME_INDEX_NAME || "theme"),
                    namespace:process.env.THEME_NAMESPACE || "",
                });
                const documents = await store.similaritySearch(prompt, 3);
                if (!documents.length) throw new Error("No stored page structure found");
                return documents.map(document => document.pageContent).join("\n\n").slice(0, 12000);
            })(),
            new Promise<never>((_, reject) => {timer=setTimeout(()=>reject(new Error("Page retrieval timed out")),8000);}),
        ]);
    } catch {
        throw new ApiError(503, "Could not retrieve the stored page structure. Please try again shortly.");
    } finally {
        clearTimeout(timer);
    }
}
