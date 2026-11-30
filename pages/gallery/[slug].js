import Hero from "../../components/hero";
import Image from "next/image";
export default function Gallery({ gallery }) {
  return (
    <main>
      <Hero title={gallery.title} />
      <div className="max-w-2xl mx-auto lg:max-w-none">
        <div className="relative">
          <div className="wide-load space-y-12 sm:grid sm:grid-cols-2 sm:gap-12 sm:space-y-0 lg:gap-x-8">
            {gallery.gallery_images &&
              gallery.gallery_images.map((image, idx) => (
                <div
                  className="col-span-2 sm:col-span-1 flex flex-col"
                  key={idx}
                >
                  <div className="relative image h-full">
                    {image.image_url && (
                      <Image
                        className="object-cover shadow-lg"
                        src={image.image_url}
                        alt=""
                        fill
                      />
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </main>
  );
}

export async function getServerSideProps({ params, res }) {
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/gallery/${encodeURIComponent(params.slug)}/?format=json`, { cache: "no-store", headers: { "Cache-Control": "no-cache" } });
  if (response.status === 404) return { notFound: true };
  if (!response.ok) throw new Error("Gallery API request failed");
  const body = await response.json();
  if (!Array.isArray(body) || !body[0]) return { notFound: true };
  return { props: { gallery: body[0] } };
}
