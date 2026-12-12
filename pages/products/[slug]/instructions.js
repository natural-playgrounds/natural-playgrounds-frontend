import Head from "next/head";
import { PrinterIcon } from "@heroicons/react/solid";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import ReactToPrint from "react-to-print";

const Instructions = ({ product, selectedOption }) => {
  const instructions = useRef(null);

  const pageStyle = `
    @page { size: letter; margin: 0.65in; }
    .manual { font-family: Arial, sans-serif; color: #202520; line-height: 1.65; font-size: 16px; }
    .manual h1 { font-size: 26px; font-weight: 700; margin: 0 0 12px; }
    .manual h2, .manual h3, .manual h4 { font-weight: 700; margin: 1.4em 0 0.5em; line-height: 1.3; }
    .manual h2 { font-size: 22px; }
    .manual h3 { font-size: 19px; }
    .manual p { margin: 0 0 1em; }
    .manual ul, .manual ol { padding-left: 1.6em; margin: 0.8em 0 1.2em; }
    .manual ul { list-style: disc; }
    .manual ol { list-style: decimal; }
    .manual li { margin-bottom: 0.6em; }
    .manual img { max-width: 100% !important; height: auto !important; display: block; margin: 1em auto; }
    .manual img[data-instruction-logo] { width: 200px !important; max-width: 100% !important; height: auto !important; }
    .manual table { max-width: 100%; border-collapse: collapse; }
    .manual td, .manual th { padding: 0.4em; overflow-wrap: anywhere; }
    @media print {
      .manual { font-size: 11pt; color: black; }
      .manual h1, .manual h2, .manual h3, .manual h4 { break-after: avoid; }
      .manual img, .manual tr { break-inside: avoid; }
      .manual { width: 100%; max-width: none; padding: 0; }
    }
  `;

  return (
    <main className="max-w-6xl mx-auto sm:pt-16 sm:px-6 lg:px-8 print:m-8">
      <Head>
        <title>{product.name}</title>
      </Head>
      <div className="max-w-2xl mx-auto lg:max-w-none">
        <div className="flex flex-row justify-between items-center">
          <div>
            <Link href={`/products/${product.slug}`} className="text-gray-600 text-sm">
              View Product
            </Link>
            <Link href={`/products/${product.slug}`}>
              <h1>{product.name}</h1>
            </Link>
          </div>
          <div className="w-1/4 flex justify-end">
            <ReactToPrint
              trigger={() => (
                <button className="flex flex-row space-x-2 items-center button py-4 px-2">
                  <PrinterIcon
                    className="h-6 w-6 text-white"
                    aria-hidden="true"
                  />
                  <p className="text-white text-md">Save as PDF</p>
                </button>
              )}
              content={() => instructions.current}
              pageStyle={pageStyle}
            />
          </div>
        </div>
        <div className="manual w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 print:p-0" ref={instructions}>
          <style>{pageStyle}</style>
          <h1>Installation Instructions</h1>
          <h2>{product.name}</h2>
          {selectedOption && <h2 className="text-xl font-bold mb-4">{selectedOption.name}</h2>}
          <div
            className="mt-4 overflow-x-auto"
            dangerouslySetInnerHTML={{
              __html: ((selectedOption && product.option_instructions?.[selectedOption.id]) || product.instructions || "<p>Installation instructions are not currently available online. Please contact us for product-specific guidance before installation.</p>").replace(/<img\b[^>]*>/i, (tag, offset, html) => html.slice(0, offset).replace(/<[^>]*>/g, "").trim().length < 160 && !/<(?:ol|li)\b/i.test(html.slice(0, offset)) ? tag.replace(/<img\b/i, "<img data-instruction-logo") : tag),
            }}
          />
          <aside className="mt-8 pt-4 border-t border-gray-300">
            <h3>Need Installation Assistance?</h3>
            <p>We provide real-time installation support. Call <a href="tel:8882908405">888-290-8405</a>.</p>
          </aside>
        </div>
      </div>
    </main>
  );
};

export async function getServerSideProps({ params, query, res }) {
  res.setHeader("Cache-Control", "no-store");
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/products/${encodeURIComponent(params.slug)}/?format=json`
  );
  if (response.status === 404) return { notFound: true };
  if (!response.ok) throw new Error("Unable to load current instructions");
  const product = await response.json();
  const selectedOption = (product.options || []).find(o => String(o.id) === query.option) || null;
  return { props: { product, selectedOption } };
}

export default Instructions;
