import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AudioBrief } from "./audio-brief";

const { synthesize } = vi.hoisted(() => ({ synthesize: vi.fn() }));

vi.mock("@tanstack/react-start", () => ({
  useServerFn: () => synthesize,
}));

vi.mock("@/lib/voice.functions", () => ({
  synthesizeSpeech: vi.fn(),
}));

class MockAudio {
  static instances: MockAudio[] = [];
  currentTime = 0;
  duration = 30;
  ontimeupdate: (() => void) | null = null;
  onended: (() => void) | null = null;
  play = vi.fn().mockResolvedValue(undefined);
  pause = vi.fn();

  constructor(public src: string) {
    MockAudio.instances.push(this);
  }
}

describe("AudioBrief", () => {
  beforeEach(() => {
    MockAudio.instances = [];
    synthesize.mockReset();
    vi.stubGlobal("Audio", MockAudio);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("uses the dossier script and resumes the same synthesized audio", async () => {
    const script = "Gemini's generated audit brief.";
    synthesize.mockResolvedValue({
      ok: true,
      audioBase64: "YXVkaW8=",
      mime: "audio/mpeg",
    });

    render(<AudioBrief script={script} cacheKey="dossier-test" />);

    fireEvent.click(screen.getByRole("button", { name: "Play 30-second dossier brief" }));
    await waitFor(() => expect(MockAudio.instances).toHaveLength(1));
    const audio = MockAudio.instances[0]!;

    expect(synthesize).toHaveBeenCalledWith({ data: { text: script } });
    expect(audio.src).toBe("data:audio/mpeg;base64,YXVkaW8=");

    fireEvent.click(screen.getByRole("button", { name: "Pause 30-second dossier brief" }));
    expect(audio.pause).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole("button", { name: "Play 30-second dossier brief" }));
    await waitFor(() => expect(audio.play).toHaveBeenCalledTimes(2));
    expect(MockAudio.instances).toHaveLength(1);
    expect(synthesize).toHaveBeenCalledOnce();
  });
});
