import type { DossierSource, InstitutionalDossier } from "./dossier.ts";
import { generatedDossierSchema } from "./dossier-schema.ts";
import { generateJson } from "./gemini.ts";
import { tavilySearch } from "./tavily.ts";

export interface RetrievedDoc extends DossierSource {
  snippet: string;
}

/** Deep IS audit research for one system, Tavily only. */
export async function retrieve(query: string): Promise<RetrievedDoc[]> {
  const docs = await tavilySearch(
    `${query} B2B SaaS fintech telecom cloud cybersecurity SOC 2 ISO 27001 PCI DSS ISO 20000`,
    8,
  );

  const seen = new Set<string>();
  return docs
    .filter((doc) => (seen.has(doc.url) ? false : (seen.add(doc.url), true)))
    .slice(0, 8)
    .map((doc) => ({
      title: doc.title,
      url: doc.url,
      snippet: doc.content,
      provider: "RESEARCH" as const,
    }));
}

const SYSTEM = `You are a commercial Information Systems (IS) pre-audit analyst for B2B SaaS, financial technology, telecom and cloud companies.
You turn retrieved web sources into a strict JSON company pre-audit dossier. Rules:
- Only assess commercial companies and products. Do not invent government agencies, public institutions, regulators or company records.
- Ground every figure and finding in the numbered SOURCES. Mark any estimate clearly; never present estimates as verified facts or invent sources.
- This is an outside-in view from public information only. Every numeric score (controlMaturityPct, openAuditFindingsRatio, iso20000ComplianceScore, meanTimeToRemediateDays, coveragePct, evidenceFlow figures, findingsToRemediate) is an indicative estimate, not an audit result. Keep estimates moderate and conservative, and say "estimated" in prose when you cite one.
- Use severity CRITICAL only when a source documents a specific incident, breach, fine or outage for this company. Otherwise use WATCH or INFO.
- sourceRefs / sourceIndex are 0-based indexes into SOURCES.
- Amounts in UAE dirhams (AED). Convert USD at a reasonable reference rate and present uncertain figures as estimates.
- executiveBriefAudioScript: a crisp ~70 word (30 second) spoken brief for a commercial audit team. Start with "Good morning. Ahead of your pre-audit for <entity>, three control priorities stand out." No markdown, no bullets, no citations read aloud.
- Write original summaries in your own words, avoid extended verbatim quotations, and preserve source links. Paraphrasing is not a guarantee of copyright clearance.
- remediationRoadmap: exactly the periods 2026, 2027, 2028, 2029.
- auditWorkstreamRouting: 3-4 items, "pillar" only from: "Pre-Development System Audit", "Post-Development & Fraud Audit", "ISO 20000 & ITSM Governance", "IS Auditor Capacity & Training".
- confidenceScore is an integer from 0 to 100.
- governanceRiskRadar: 2-4 items, categories only from: "Cybersecurity & Data Protection", "Fraud & Internal Control Risk", "ISO 20000 / Service Continuity", "Security & Governance".
Return JSON only with this shape:
{"entityName":string,"tickerOrRegistry":string,"sector":string,"jurisdiction":string,"segment":"FINANCIAL_CORE_SYSTEMS"|"TELECOM_CLOUD_ITSM"|"B2B_SAAS","executiveSummary":string,"executiveBriefAudioScript":string,
"auditPosture":{"systemCriticalityTier":string,"controlMaturityPct":number,"openAuditFindingsRatio":number,"iso20000ComplianceScore":number,"meanTimeToRemediateDays":number,"auditRiskPosture":"LOW_RISK"|"MODERATE_WATCH"|"ELEVATED_REVIEW","sourceRefs":number[]},
"evidenceFlow":{"evidenceCollectionDays":number,"logRetentionDays":number,"findingClosureDays":number,"openRiskExposureAEDMillions":number,"auditToolingMaturity":string,"sourceRefs":number[]},
"remediationRoadmap":[{"period":string,"findingsToRemediate":number,"workstream":"Pre-Development Control"|"Post-Development Audit"|"Fraud & Access Hardening"}],
"preDeploymentCoveragePct":number,
"regulatoryCoverage":[{"framework":string,"coveragePct":number,"regulator":string,"ecosystemPartner":string}],
"auditWorkstreamRouting":[{"pillar":string,"recommendedService":string,"triggerSignal":string,"estimatedRiskExposureAED":string,"confidenceScore":number,"sourceRefs":number[]}],
"governanceRiskRadar":[{"category":string,"severity":"INFO"|"WATCH"|"CRITICAL","finding":string,"sourceIndex":number}]}`;

export interface SynthesisResult {
  dossier: InstitutionalDossier;
  /** Model that produced the dossier (may be a fallback). */
  model: string;
}

export async function synthesize(
  entity: string,
  docs: RetrievedDoc[],
  deep: boolean,
): Promise<SynthesisResult> {
  const sourcesBlock = docs
    .map((doc, index) => `[${index}] ${doc.title}\nURL: ${doc.url}\n${doc.snippet}`)
    .join("\n\n");

  const generated = await generateJson({
    system: SYSTEM,
    user: `ENTITY: ${entity}\n\nSOURCES:\n${sourcesBlock || "(no sources retrieved)"}\n\nReturn the dossier JSON.`,
    deep,
    temperature: 0.3,
  });

  const parsed = generatedDossierSchema.parse(generated.data);

  const maxRef = docs.length - 1;
  const cleanRefs = (refs?: number[]) => refs?.filter((n) => n >= 0 && n <= maxRef);

  const dossier: InstitutionalDossier = {
    ...parsed,
    schemaVersion: 2,
    entityName: parsed.entityName || entity,
    lastUpdatedIso: new Date().toISOString(),
    auditPosture: {
      ...parsed.auditPosture,
      sourceRefs: cleanRefs(parsed.auditPosture.sourceRefs),
    },
    evidenceFlow: {
      ...parsed.evidenceFlow,
      sourceRefs: cleanRefs(parsed.evidenceFlow.sourceRefs),
    },
    auditWorkstreamRouting: parsed.auditWorkstreamRouting.map((route) => ({
      ...route,
      // Models sometimes answer on a 0-1 scale; normalise to 0-100.
      confidenceScore: Math.max(
        0,
        Math.min(
          100,
          Math.round(
            route.confidenceScore <= 1 ? route.confidenceScore * 100 : route.confidenceScore,
          ),
        ),
      ),
      sourceRefs: cleanRefs(route.sourceRefs),
    })),
    governanceRiskRadar: parsed.governanceRiskRadar.map((item) => {
      const source = item.sourceIndex != null ? docs[item.sourceIndex] : undefined;
      return {
        category: item.category,
        severity: item.severity,
        finding: item.finding,
        sourceTitle: source?.title ?? "No direct source",
        sourceUrl: source?.url ?? "",
        searchProvider: source?.provider ?? ("REFERENCE" as const),
      };
    }),
    sources: docs.map(({ title, url, provider }) => ({ title, url, provider })),
  };

  return { dossier, model: generated.model };
}
