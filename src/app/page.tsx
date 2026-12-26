import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import { solicitarAcceso } from "./acciones-portada";
import { Portada } from "@/components/portada/portada";
import { cn } from "@/lib/utils";

const display = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display" });
const texto = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans" });

const descripcion =
  "Responde el WhatsApp de tu taller, agenda la hora y se la recuerda al cliente, de día y de noche.";

export const metadata: Metadata = {
  title: "MecanicoApp — Recepcionista con IA para talleres mecánicos",
  description: descripcion,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Contesta tu WhatsApp y te llena la agenda",
    description: descripcion,
    url: "/",
    siteName: "MecanicoApp",
    locale: "es_CL",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

/** Barra del navegador en el celular, del mismo tono que el fondo. */
export const viewport: Viewport = { themeColor: "#e4e9ff" };

/** Datos estructurados: le dicen a Google qué es el producto y para quién. */
const datosGoogle = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MecanicoApp",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, Android, iOS",
  description: descripcion,
  url: "https://mecanicoapp.com",
  audience: { "@type": "Audience", audienceType: "Talleres mecánicos en Chile" },
};

export default function Home() {
  return (
    <div className={cn(display.variable, texto.variable)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosGoogle) }} />
      <Portada enviar={solicitarAcceso} />
    </div>
  );
}
