import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Draft terms for Kestrel Terminal's company pre-audit research, AuditDesk, voice, and impact-model tools.",
      },
    ],
  }),
  component: Terms,
});

interface TermsSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

const SECTIONS: TermsSection[] = [
  {
    id: "acceptance",
    title: "1. Acceptance and order of precedence",
    paragraphs: [
      "These draft terms govern access to Kestrel Terminal's commercial B2B pre-audit workspace (the Service). By accessing or using the Service, you confirm that you are acting for business purposes, have authority to accept these terms for yourself or your organisation, and agree to follow them.",
      "If you and Kestrel have a separately signed order form, statement of work, data-processing addendum, or other service agreement, that signed document controls where it conflicts with these product terms. No website content changes a signed agreement.",
    ],
  },
  {
    id: "service",
    title: "2. The Service and its intended purpose",
    paragraphs: [
      "The Service provides research-assisted workflows for preliminary information-systems pre-audit planning. Depending on the feature available, it can retrieve public web sources, synthesize a company dossier, display control and risk indicators, answer AuditDesk questions, transcribe or speak audio, and model audit capacity and estimated impact.",
      "The Service is a planning and decision-support aid. It is not a complete audit engagement, penetration test, certification, compliance assessment, managed security service, legal service, or substitute for evidence collected and validated by your organisation.",
      "Features, providers, supported sectors, and limits may evolve. Kestrel may modify, suspend, or discontinue a feature, subject to any commitments in a signed agreement.",
    ],
  },
  {
    id: "access",
    title: "3. Access and organisational responsibility",
    paragraphs: [
      "You are responsible for the devices, browser profiles, network connections, and people through which you access the Service. Where an organisation provides access to its personnel, that organisation is responsible for their use and for ensuring that they understand these terms.",
      "You must use the Service only for purposes you are authorised to pursue and comply with applicable laws, regulations, contractual obligations, and third-party terms. You are responsible for independently checking that information entered into the Service may be processed as described here.",
    ],
  },
  {
    id: "acceptable-use",
    title: "4. Acceptable use and restrictions",
    paragraphs: [
      "You must not misuse the Service, its providers, or any source website. In particular, you must not:",
    ],
    bullets: [
      "Use the Service to attempt unauthorised access, probe or disrupt third-party systems, evade access controls, or conduct security testing without the system owner's permission.",
      "Submit information you do not have the right to use, or use outputs to infringe intellectual-property, privacy, confidentiality, or other rights.",
      "Upload credentials, payment-card data, authentication secrets, special-category personal data, or confidential client information unless your organisation has approved that use and the applicable processing arrangements.",
      "Interfere with the Service, bypass technical limits, introduce malicious code, scrape it in an abusive way, or use it to develop a competing service from non-public materials.",
      "Represent generated or estimated content as a verified audit finding, certification, professional opinion, or confirmed fact without appropriate validation.",
    ],
  },
  {
    id: "your-content",
    title: "5. Information you submit",
    paragraphs: [
      "You retain any rights you already hold in information you submit. You confirm that you have the permissions and legal basis needed to submit it and to allow the Service and its selected providers to process it to perform the requested feature.",
      "You should submit only the minimum information needed for a request. Unless a separate written agreement says otherwise, do not treat the public Service as an approved repository for confidential, regulated, personal, or security-sensitive information.",
    ],
  },
  {
    id: "generated-content",
    title: "6. Research, generated content, and source materials",
    paragraphs: [
      "Generated dossiers, summaries, risk signals, recommendations, answers, and impact estimates may be incomplete, inaccurate, stale, or unsuitable for your situation. Modelled figures depend on assumptions and are not forecasts or guarantees of realised savings, risk reduction, or audit outcomes.",
      "Research outputs can include excerpts, links, or facts from third-party sources. The Service does not transfer ownership of those materials or grant permission to copy, publish, redistribute, or commercially exploit them. You are responsible for reviewing source terms and obtaining any permissions required for your intended use.",
      "Citations and source links are provided to support review, not to certify that a source is authoritative, current, complete, or applicable. Verify material claims directly against the source and with qualified personnel.",
    ],
  },
  {
    id: "providers",
    title: "7. Third-party providers and external websites",
    paragraphs: [
      "The Service routes feature requests through server-side integrations. Current roles include Tavily for research retrieval, Gemini for dossier synthesis, SerpAPI for AuditDesk web search, and Deepgram for speech generation or transcription. Providers may change as the Service evolves.",
      "The browser does not receive provider API secrets. Information needed to fulfil a selected request may be sent to the relevant provider. Provider services are subject to their own terms, privacy notices, security practices, and retention policies; Kestrel does not control those terms. Review them before submitting information, and do not use a feature if the provider processing is not approved for your use case.",
      "External links are provided for convenience and verification. Kestrel does not control third-party websites and is not responsible for their availability, content, security, or privacy practices.",
    ],
  },
  {
    id: "data-and-storage",
    title: "8. Browser storage, audio, and data handling",
    paragraphs: [
      "Generated company dossiers and recent-dossier shortcuts are kept in browser memory and are cleared when the page is refreshed or the browser session is otherwise discarded. The research endpoint returns the generated dossier to the browser and does not read or write dossier records in the application database.",
      "Pilot-simulation scenarios are stored in the browser's local storage on the device and browser profile used to create them. They are not written to the application database. Clearing site data removes these saved scenarios. Browser local storage is not encrypted by the application and may be accessible to someone with access to the same browser profile.",
      "Audio generated for playback is temporarily cached in browser memory to support playback and pause/resume; it is not saved by the application for later sessions. Speech recorded for transcription is sent to the speech-processing path for the requested transcription. Avoid recording other people without their permission and any consent required by applicable law.",
      "These browser-storage details describe the current product implementation and may change. They do not replace a privacy notice or a signed data-processing agreement where one is required.",
    ],
  },
  {
    id: "privacy",
    title: "9. Privacy and personal information",
    paragraphs: [
      "Do not submit personal information unless it is necessary, lawfully collected, and approved for the selected provider processing. You are responsible for providing notices and obtaining consents required for your use, including for voice recording and transcription.",
      "The Service is not represented as a system of record, regulated-data vault, or means of meeting your organisation's retention, deletion, residency, or compliance obligations. If your use requires specific privacy, security, residency, or retention commitments, obtain them in a signed agreement before using the Service for that purpose.",
    ],
  },
  {
    id: "ownership",
    title: "10. Intellectual property and licence",
    paragraphs: [
      "Kestrel and its licensors retain all rights in the Service, including its software, interface, design, documentation, and Kestrel-created materials. Except for the limited access right expressly granted here or in a signed agreement, no rights are transferred to you.",
      "Subject to these terms and any signed agreement, Kestrel grants you a limited, non-exclusive, non-transferable, revocable right to use the Service for your internal business evaluation and audit-planning purposes. You may not resell, sublicense, or make the Service available to third parties as a standalone product.",
      "Feedback you choose to provide may be used by Kestrel to improve the Service, without obligation to you, provided that this does not transfer ownership of your submitted information or override a signed confidentiality agreement.",
    ],
  },
  {
    id: "availability",
    title: "11. Availability, support, and changes",
    paragraphs: [
      "Unless a signed agreement expressly provides otherwise, the Service is provided on an evolving, as-available basis. Kestrel does not promise uninterrupted operation, a particular response time, specific research coverage, or continued availability of any provider or feature.",
      "The Service may depend on network access and third-party systems outside Kestrel's control. Kestrel is not responsible for interruptions or failures caused by those systems, subject to any non-excludable rights under applicable law.",
    ],
  },
  {
    id: "disclaimers",
    title: "12. No professional advice; validation required",
    paragraphs: [
      "The Service and its outputs do not constitute legal, financial, accounting, regulatory, cybersecurity, or other professional advice. No output certifies compliance, establishes that a system is secure, or guarantees that a control is effective.",
      "Before relying on an output, your organisation must check its accuracy, date, sources, assumptions, calculations, applicability, and completeness. Decisions and actions based on outputs remain your responsibility. Engage appropriately qualified independent professionals for material decisions.",
    ],
  },
  {
    id: "warranties-liability",
    title: "13. Warranties and liability",
    paragraphs: [
      "To the extent permitted by applicable law, and except for any commitments expressly made in a signed agreement, the Service is provided without a promise that it will be error-free, uninterrupted, fit for a particular purpose, or produce a specific audit, financial, or compliance outcome. Nothing in these terms excludes a warranty or right that cannot legally be excluded.",
      "Any allocation of risk, exclusions, liability cap, indemnity, or remedy applicable to a commercial deployment must be expressly agreed in a signed contract. To the extent permitted by law, neither party is liable under these product terms for indirect or consequential loss, loss of profits, or loss of business opportunity arising from use of an unvalidated output. This does not limit liability that cannot legally be limited.",
    ],
  },
  {
    id: "suspension",
    title: "14. Suspension and termination",
    paragraphs: [
      "You may stop using the Service at any time. Kestrel may restrict or suspend access where reasonably necessary to protect the Service, a provider, a user, or a third party; respond to suspected misuse; comply with law; or address a material security or operational risk.",
      "On ending access, stop using the Service. Browser-memory dossiers will no longer be available after refresh or session disposal. Local pilot scenarios remain in the browser until removed by you or until browser data is cleared, unless a product change or separate agreement provides otherwise.",
    ],
  },
  {
    id: "changes-law",
    title: "15. Changes, governing terms, and legal review",
    paragraphs: [
      "Kestrel may update these product terms as the Service changes. The current version will be posted on this page. Continued use after an update takes effect constitutes acceptance to the extent permitted by law. A signed agreement may set a different process for contractual changes.",
      "These product terms do not specify a governing law, venue, service level, commercial price, or complete data-processing schedule. Those matters should be agreed in an executed commercial contract. This page is a product draft for discussion and is not legal advice; have qualified counsel review it before relying on it or presenting it as final terms.",
    ],
  },
];

function Terms() {
  return (
    <article className="mx-auto max-w-[1200px] px-5 py-8 sm:py-10 lg:px-8 lg:py-14">
      <header className="max-w-3xl">
        <div className="eyebrow">Commercial service · Draft for review</div>
        <h1 className="mt-2 text-[32px] font-semibold tracking-[-0.035em] md:text-4xl">Terms & Conditions</h1>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          These terms describe the intended use and current product behavior of Kestrel Terminal’s
          company pre-audit research, AuditDesk, voice, and impact-model tools.
        </p>
        <p className="mt-3 rounded-xl border border-amber/25 bg-amber/[0.06] p-4 text-sm leading-6 text-muted-foreground">
          <strong className="text-foreground">Important:</strong> This page is a product draft, not
          a signed commercial agreement or legal advice. Provider terms, privacy obligations,
          governing law, and commercial liability should be reviewed and completed by qualified
          counsel for your deployment.
        </p>
      </header>

      <div className="mt-6 grid gap-4 sm:mt-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
        <details className="group rounded-2xl border border-border bg-card lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[14px] font-medium [&::-webkit-details-marker]:hidden">
            Sections on this page
            <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <ol className="space-y-1 border-t border-border px-4 py-3">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block py-1 text-[13px] leading-relaxed text-muted-foreground transition-colors hover:text-gold lg:py-0 lg:text-xs"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </details>
        <nav aria-label="Terms sections" className="panel hidden h-fit p-5 lg:sticky lg:top-24 lg:block">
          <h2 className="eyebrow !text-[10px]">On this page</h2>
          <ol className="mt-3 space-y-2.5">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block py-1 text-[13px] leading-relaxed text-muted-foreground transition-colors hover:text-gold lg:py-0 lg:text-xs"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="lg:space-y-4">
          {SECTIONS.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-20 border-b border-border py-6 lg:scroll-mt-24 lg:rounded-2xl lg:border lg:bg-card lg:p-7 lg:shadow-[0_1px_2px_rgb(17_20_18/4%),0_10px_28px_-18px_rgb(17_20_18/14%)]">
              <h2 className="text-base font-semibold md:text-lg">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-[14.5px] leading-7 text-muted-foreground lg:text-sm">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground marker:text-gold">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <Link to="/" className="inline-flex py-2 text-sm text-muted-foreground hover:text-gold">
            Return to Kestrel Terminal
          </Link>
        </div>
      </div>
    </article>
  );
}
