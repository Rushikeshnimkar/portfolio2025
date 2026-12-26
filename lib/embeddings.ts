import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { TaskType } from "@google/generative-ai";

// Custom class to handle Matryoshka slicing for Gemini embeddings
class GeminiEmbeddings extends GoogleGenerativeAIEmbeddings {
  constructor(fields: ConstructorParameters<typeof GoogleGenerativeAIEmbeddings>[0]) {
    super(fields);
  }

  async embedDocuments(documents: string[]): Promise<number[][]> {
    const embeddings = await super.embedDocuments(documents);
    // Slice to 768 dimensions
    return embeddings.map((embedding) => embedding.slice(0, 768));
  }

  async embedQuery(document: string): Promise<number[]> {
    const embedding = await super.embedQuery(document);
    // Slice to 768 dimensions
    return embedding.slice(0, 768);
  }
}

// Initialize Google Gemini embeddings
export const getEmbeddings = () => {
  return new GeminiEmbeddings({
    apiKey: process.env.GOOGLE_API_KEY!,
    modelName: "models/gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_DOCUMENT,
  });
};

/** Read-only retrieval; publishing is an explicit script, never part of a request. */
export async function queryVectorStore(query: string, k = 5, filter?: object) {
  const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY!, fetchApi: (input, init) => fetch(input, {...init, signal: AbortSignal.timeout(10000)}) });
  const index = pinecone.Index(process.env.PINECONE_INDEX_NAME || "rushikesh-portfolio");
  const store = await PineconeStore.fromExistingIndex(getEmbeddings(), {
    pineconeIndex: index,
    namespace: process.env.PROFILE_NAMESPACE || "character-info",
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      store.similaritySearch(query, k, filter),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Retrieval deadline exceeded")), 12000); }),
    ]);
  } finally { clearTimeout(timer); }
}
