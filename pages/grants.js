import Head from "next/head";
import Link from "next/link";
import { useState } from "react";

const states = "Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming,District of Columbia".split(",");
const types = ["Public school","Private school","Childcare / preschool","Municipality / parks","Nonprofit","Library","Tribal organization","Community organization","Faith-based organization"];
const purposes = ["Playground equipment","Public recreation","Outdoor learning","Gardens","Shade","Accessibility"];
export default function Grants({ grants, unavailable }) {
 const [query,Q]=useState(""); const [state,S]=useState(""); const [type,T]=useState(""); const [purpose,P]=useState(""); const [status,A]=useState("");
 const today=new Date().toISOString().slice(0,10);
 const current=g=>g.deadline && g.deadline<today ? "Closed" : g.status;
 const results=grants.filter(g=>(!state||g.states.includes("Nationwide")||g.states.includes(state))&&(!type||g.types.includes(type))&&(!purpose||g.purposes.includes(purpose))&&(!status||current(g)===status)&&JSON.stringify(g).toLowerCase().includes(query.toLowerCase()));
 const field=(label,value,set,options)=><label className="block text-sm font-semibold">{label}<select className="mt-1 block w-full border rounded p-2 bg-white" value={value} onChange={e=>set(e.target.value)}><option value="">All</option>{options.map(x=><option key={x}>{x}</option>)}</select></label>;
 return <main className="max-w-6xl mx-auto px-4 py-12"><Head><title>Playground Grants & Funding Opportunities | Natural Playgrounds</title><meta name="description" content="Find funding for playgrounds, outdoor classrooms and community recreation by state, organization and project type."/></Head><h1 className="text-3xl font-bold">Playground Grants & Funding Opportunities</h1><p className="mt-4">Explore funding for natural play and outdoor learning. Confirm eligibility, deadlines and purchasing restrictions with each funding organization.</p><div className="grid gap-4 sm:grid-cols-2 mt-8"><label className="block text-sm font-semibold">Search funding opportunities<input className="mt-1 block w-full border rounded p-2" value={query} onChange={e=>Q(e.target.value)}/></label>{field("State",state,S,states)}{field("Organization type",type,T,types)}{field("Project type",purpose,P,purposes)}{field("Application status",status,A,["Open","Upcoming","Rolling","Unconfirmed","Closed"])}</div><button className="underline mt-4" onClick={()=>{Q("");S("");T("");P("");A("");}}>Clear filters</button><p className="mt-6 font-semibold" aria-live="polite">{unavailable?"Funding directory temporarily unavailable.":results.length+" funding resources found"}</p><div className="grid gap-4 mt-4">{results.map(g=><article key={g.id} className="border rounded-lg p-5"><h2 className="text-xl font-bold">{g.name}</h2><p className="text-sm text-gray-600">{g.kind} · {current(g)} · {g.states.join(", ")}</p><p className="mt-2">{g.description}</p>{g.amount&&<p>Funding: {g.amount}</p>}{g.deadline&&<p>Deadline: {g.deadline}</p>}{g.verified&&<p className="text-sm">Last verified: {g.verified}</p>}<a className="underline block mt-3" href={g.url} target="_blank" rel="noopener noreferrer">Official funding resource</a></article>)}</div><section className="border-t mt-10 pt-6"><h2 className="text-xl font-bold">Planning a grant application?</h2><p>We can help with playground plans and equipment estimates.</p><Link href="/contact" className="underline">Request a playground estimate</Link></section></main>;
}
export async function getServerSideProps({res}) {
 res.setHeader("Cache-Control","no-store");
 try {
 const r=await fetch(process.env.NEXT_PUBLIC_API_URL+"/api/pages/grants/?format=json");
 if(!r.ok)throw Error("Unavailable");
 const page=await r.json();
 const grants=page.widgets.filter(w=>w.title==="Grant data").flatMap(w=>JSON.parse(w.content.replace(/<[^>]*>/g,"").replace(/&quot;/g,'"').replace(/&amp;/g,"&")));
 return {props:{grants,unavailable:false}};
 }catch(e){return {props:{grants:[],unavailable:true}};}
}
