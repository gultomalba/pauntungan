// JSON-LD dirender di server sebagai script biasa, sesuai panduan
// Next.js. Karakter < diganti bentuk unicode supaya isi data tidak
// bisa menutup tag script.
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
