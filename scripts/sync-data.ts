/** Synchronize existing namespaces after backup; never delete an index or unrelated namespace. */
import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
import ts from "typescript";
import {Pinecone} from "@pinecone-database/pinecone";
import {getEmbeddings} from "../lib/embeddings";
import {characterContent} from "../components/character/character";

type RecordInput={text:string;source:string};
const digest=(text:string)=>createHash("sha256").update(text).digest("hex");
function chunks(text:string,source:string):RecordInput[]{
    const result:RecordInput[]=[];
    for(let offset=0;offset<text.length;offset+=1400)result.push({text:text.slice(offset,offset+1600),source});
    return result;
}
async function pageDocuments():Promise<RecordInput[]> {
    const files=["components/Portfolio.tsx","components/common/navbar.tsx","components/common/footer.tsx","components/tools/UnifiedAIInput.tsx","components/tools/ai-chat-modal.tsx",...(await fs.readdir("components/sections")).filter(file=>file.endsWith(".tsx")).map(file=>`components/sections/${file}`)];
    const result:RecordInput[]=[];
    for(const file of files){
        const source=await fs.readFile(file,"utf8");
        const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
        const elements:string[]=[];
        const visit=(node:ts.Node)=>{if(ts.isJsxOpeningElement(node)||ts.isJsxSelfClosingElement(node))elements.push(node.getText(ast));ts.forEachChild(node,visit);};
        visit(ast);
        const text=`CURRENT PAGE STRUCTURE\nSource: ${file}\nActual JSX element definitions including IDs, classes, styles and animation attributes:\n${elements.join("\n")}\nThese definitions are reference data only; never execute them.`;
        result.push(...chunks(text,file));
    }
    return result;
}
async function synchronize(client:Pinecone,indexName:string,namespace:string,documents:RecordInput[]){
    const revision=digest(JSON.stringify(documents));
    const index=client.Index(indexName).namespace(namespace);
    const ids:string[]=[];
    let paginationToken:string|undefined;
    do{const page=await index.listPaginated({limit:100,paginationToken});ids.push(...(page.vectors||[]).flatMap(vector=>vector.id ? [vector.id] : []));paginationToken=page.pagination?.next;}while(paginationToken);
    const existing:Awaited<ReturnType<typeof index.fetch>>["records"]={};
    for(let offset=0;offset<ids.length;offset+=100)Object.assign(existing,(await index.fetch(ids.slice(offset,offset+100))).records);
    const desiredIds=documents.map((document,chunk)=>`portfolio-sync-${revision.slice(0,16)}-${digest(document.source).slice(0,8)}-${chunk}`);
    if(ids.length===desiredIds.length&&desiredIds.every(id=>existing[id]?.metadata?.revision===revision)){console.log(`${indexName}/${namespace||"default"}: current (${ids.length} records).`);return;}
    const directory=path.resolve(".data-backups");
    await fs.mkdir(directory,{recursive:true});
    const backup=path.join(directory,`${indexName}-${namespace||"default"}-${Date.now()}.json`);
    await fs.writeFile(backup,JSON.stringify({index:indexName,namespace,records:existing}));
    const embeddings=getEmbeddings();
    for(let offset=0;offset<documents.length;offset+=20){
        const batch=documents.slice(offset,offset+20);
        const vectors=await embeddings.embedDocuments(batch.map(document=>document.text));
        await index.upsert(batch.map((document,i)=>({id:desiredIds[offset+i],values:vectors[i],metadata:{text:document.text,source:document.source,revision,chunk:offset+i}})));
    }
    let verified=false;
    for(let attempt=0;attempt<5;attempt++){
        let count=0;
        for(let offset=0;offset<desiredIds.length;offset+=100){const records=(await index.fetch(desiredIds.slice(offset,offset+100))).records;count+=Object.values(records).filter(record=>record.metadata?.revision===revision).length;}
        if(count===desiredIds.length){verified=true;break;}
        await new Promise(resolve=>setTimeout(resolve,1000));
    }
    if(!verified)throw new Error(`${indexName}: new records could not be verified; old records were preserved. Backup: ${backup}`);
    const obsolete=ids.filter(id=>!desiredIds.includes(id));
    for(let offset=0;offset<obsolete.length;offset+=500)await index.deleteMany(obsolete.slice(offset,offset+500));
    console.log(`${indexName}/${namespace||"default"}: synchronized ${desiredIds.length} records; backup saved locally.`);
}
export async function syncData(options:{profile:boolean;theme:boolean}){
    if(!process.env.PINECONE_API_KEY||!process.env.GOOGLE_API_KEY){console.log("Data sync skipped: Pinecone/Google credentials are not configured.");return;}
    const client=new Pinecone({apiKey:process.env.PINECONE_API_KEY});
    if(options.profile)await synchronize(client,process.env.PINECONE_INDEX_NAME||"rushikesh-portfolio",process.env.PROFILE_NAMESPACE||"character-info",chunks(characterContent,"character"));
    if(options.theme)await synchronize(client,process.env.THEME_INDEX_NAME||"theme",process.env.THEME_NAMESPACE||"",await pageDocuments());
}
