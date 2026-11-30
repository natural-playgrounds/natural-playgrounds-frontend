import Head from "next/head";
import Hero from "../components/hero";
import WidgetChooser from "../components/widgetChooser";

export default function Page({ page, results, selected, category }) {
  return (
    <main>
      <Hero title={page.title} sub_title={page.sub_title} />
      <Head>
        <title>Natural Playgrounds</title>
      </Head>
      <div className="flex flex-col space-y-16 relative">
        {page.widgets &&
          page.widgets.map((object, i) => (
            <WidgetChooser
              obj={object}
              key={i}
              category={category}
              results={results}
              selected={selected}
            />
          ))}
      </div>
    </main>
  );
}

export async function getServerSideProps({ res }) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  const base = process.env.NEXT_PUBLIC_API_URL;
  const responses = await Promise.all(["pages/homepage","search/home","search/selected","search/category"].map(path => fetch(`${base}/api/${path}/?format=json`, { cache: "no-store", headers: { "Cache-Control": "no-cache" } })));
  if (responses.some(response => !response.ok)) throw new Error("Homepage API request failed");
  const [page, results, selected, category] = await Promise.all(responses.map(response => response.json()));
  return { props: { page, results, selected, category } };
}
