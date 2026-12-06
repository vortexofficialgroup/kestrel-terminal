import { beforeEach, describe, expect, it, vi } from "vitest";
import { askDealDesk, firstSentence } from "./voice.functions";

const { invokeEdge } = vi.hoisted(() => ({ invokeEdge: vi.fn() }));

vi.mock("./edge", () => ({
  invokeEdge,
  invokeEdgeAudio: vi.fn(),
}));

describe("AuditDesk voice response", () => {
  beforeEach(() => {
    invokeEdge.mockReset();
  });

  it("limits the spoken and displayed response to its first sentence", () => {
    expect(firstSentence("Review access controls first. Then test the audit trail.")).toBe(
      "Review access controls first.",
    );
  });

  it("sends a spoken transcript to live search and returns its citations", async () => {
    invokeEdge.mockResolvedValue({
      ok: true,
      answerText: "Review the latest public guidance.",
      spokenText: "Review the latest public guidance.",
      results: [
        {
          title: "Public guidance",
          snippet: "Published guidance for the query.",
          url: "https://example.org/guidance",
        },
      ],
    });

    const dossierJson = JSON.stringify({
      entityName: "Example Corp",
      sources: [],
    });
    const result = await askDealDesk({
      data: {
        question: "What is the latest public guidance?",
        dossierJson,
        forceSearch: true,
      },
    });

    expect(invokeEdge).toHaveBeenCalledWith("dealdesk-qa", {
      questionText: "What is the latest public guidance?",
      entityName: "Example Corp",
      dossierJson,
      forceSearch: true,
    });
    expect(result).toMatchObject({
      ok: true,
      answer: "Review the latest public guidance.",
      searchResults: [
        {
          title: "Public guidance",
          url: "https://example.org/guidance",
        },
      ],
    });
  });
});
