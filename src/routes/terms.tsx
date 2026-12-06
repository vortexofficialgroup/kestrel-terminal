import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Commercial terms for using Kestrel Terminal's B2B pre-audit intelligence service.",
      },
    ],
  }),
  component: Terms,
});

const SECTIONS = [
  {
    title: "1. Service and acceptance",
    paragraphs: [
      "Kestrel Terminal provides research-assisted pre-audit workflows for commercial software, financial technology, telecom and cloud teams. By accessing the service, you agree to these terms and any signed order form or service agreement that applies to your organisation.",
      "The service is a decision-support tool. It does not replace your organisation's controls, professional judgement or independent assurance process.",
    ],
  },
  {
    title: "2. Commercial licence and intellectual property",
    paragraphs: [
      "Kestrel and its licensors retain all rights in the application, source code, user interface, orchestration logic, product documentation and original Kestrel materials. These materials are not released into the public domain.",
      "Subject to your applicable commercial agreement, Kestrel grants your organisation a limited, non-exclusive, non-transferable right to access the service for its internal business purposes. You retain your rights in the information you submit.",
    ],
  },
  {
    title: "3. Research sources and third-party services",
    paragraphs: [
      "Tavily retrieves web research for a dossier. Gemini structures and rephrases that research into a synthesized draft; paraphrasing does not itself grant rights to third-party material or guarantee that an output is free of infringement. SerpAPI supplies live search results for AuditDesk questions, separately from dossier synthesis. Deepgram converts the Gemini-generated brief into speech and may transcribe audio questions in the voice chat flow.",
      "Only the information needed for each selected action is sent to its provider. Provider processing is governed by the providers' own terms and privacy controls; review those terms before submitting confidential or regulated information. Retrieved excerpts are used transiently to produce analysis and source links. The service is not a content archive and does not grant rights to copy, resell, sublicense or redistribute third-party source material.",
    ],
  },
  {
    title: "4. Browser storage and data handling",
    paragraphs: [
      "Generated dossiers, recent-dossier shortcuts and pilot-simulation inputs are stored in your browser's local storage on the device where you use the service. They are not saved to Kestrel's application database. Clearing this browser's site data removes those local records.",
      "Browser storage is not encrypted by this application and may be accessible to other people who use the same device or browser profile. Do not enter credentials, payment-card data, personal data or confidential client information unless your organisation has approved the relevant provider processing and deployment arrangement.",
    ],
  },
  {
    title: "5. Preliminary analysis and no professional advice",
    paragraphs: [
      "Research and generated findings can be incomplete, outdated or incorrect. They are preliminary intelligence for planning and prioritisation only, not a certified audit, legal opinion, financial recommendation, compliance determination or guarantee of security.",
      "Your organisation is responsible for validating sources, assumptions, calculations and findings with qualified professionals before relying on them or making business decisions.",
    ],
  },
  {
    title: "6. Acceptable use",
    paragraphs: [
      "Use the service only for lawful business purposes and only with information you are authorised to submit. Do not use it to bypass access controls, interfere with third-party systems, violate source-provider terms or infringe another party's intellectual-property or privacy rights.",
    ],
  },
  {
    title: "7. Availability, liability and changes",
    paragraphs: [
      "The service is provided on an evolving basis and may change or become unavailable. Any service levels, warranties, liability limits and governing-law terms must be set out in a signed commercial agreement. To the extent permitted by law, do not rely on the service as the sole basis for a material decision.",
      "These terms are a product draft and are not legal advice. Have qualified counsel review them and the applicable provider agreements before commercial launch.",
    ],
  },
];

function Terms() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 lg:px-6 lg:py-14">
      <div className="eyebrow">Commercial service</div>
      <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Terms & Conditions</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Draft terms for Kestrel Terminal's B2B pre-audit intelligence service.
      </p>
      <div className="panel top-hairline mt-8 space-y-7 p-5 md:p-8">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="text-base font-semibold">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-2 text-sm leading-6 text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      <Link to="/" className="mt-6 inline-flex text-sm text-muted-foreground hover:text-gold">
        Return to Kestrel Terminal
      </Link>
    </article>
  );
}
