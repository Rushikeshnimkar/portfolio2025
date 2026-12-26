import { profile } from "@/data/portfolio/profile";
/** Server-rendered metadata derived from the same identity as chat cards. */
export function PersonSchema() {
  const data={"@context":"https://schema.org","@type":"Person",name:profile.name,url:profile.website,jobTitle:profile.title,sameAs:[profile.github,profile.linkedin]};
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
