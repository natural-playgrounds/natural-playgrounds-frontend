import Head from "next/head";
import { PrinterIcon } from "@heroicons/react/solid";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import ReactToPrint from "react-to-print";

const Instructions = ({ product, selectedOption }) => {
  const instructions = useRef(null);

  const pageStyle = `
  @page {
    size: 80mm 50mm;
  }

  @media all {
    .pagebreak {
      display: none;
    }
  }

  @media print {
    .pagebreak {
      page-break-before: always;
    }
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
            />
          </div>
        </div>
        <div className="w-full print:px-12" ref={instructions}>
          {selectedOption && <h2 className="text-xl font-bold mb-4">{selectedOption.name}</h2>}
          <div
            className="mt-1 font-medium text-gray-900"
            dangerouslySetInnerHTML={{
              __html: (selectedOption && product.option_instructions?.[selectedOption.id]) || product.instructions || "",
            }}
          />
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
