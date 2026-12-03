import { UniverseExperience } from "@/components/UniverseExperience";

const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Avorria",
  url: "https://avorria.com",
  description:
    "Creative technology studio delivering Digital Growth, Digital Experiences, and Intelligent Systems.",
  areaServed: "Global",
  serviceType: [
    "Digital Growth",
    "Digital Experiences",
    "Intelligent Systems",
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_SCHEMA) }}
      />
      <UniverseExperience />
    </>
  );
}
