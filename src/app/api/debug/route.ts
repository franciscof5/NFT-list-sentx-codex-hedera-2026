import { NextResponse } from "next/server";

export async function GET() {
  const MIRROR = "https://mainnet-public.mirrornode.hedera.com/api/v1";
  const topicId = "0.0.10466593";

  const res = await fetch(`${MIRROR}/topics/${topicId}/messages`);
  const data = await res.json();
  const messages = (data.messages ?? []).sort(
    (a: { sequence_number: number }, b: { sequence_number: number }) =>
      a.sequence_number - b.sequence_number
  );

  // Collect all chunks
  const chunks: { o: number; c: string }[] = [];
  for (const msg of messages) {
    const raw = Buffer.from(msg.message, "base64").toString("utf-8");
    try {
      const p = JSON.parse(raw);
      chunks.push({ o: p.o, c: p.c ?? "" });
    } catch { /* skip */ }
  }

  // Strategy A: concatenate all c values (chunk1_data + chunk2_continuation)
  // then split on comma once to get the full base64
  let fullStr = chunks.map(c => c.c).join("");
  const commaIdx = fullStr.indexOf(",");
  const fullB64 = commaIdx >= 0 ? fullStr.slice(commaIdx + 1) : fullStr;
  const fullBuf = Buffer.from(fullB64, "base64");

  // Strategy B: only chunk with data:
  const dataChunk = chunks.find(c => c.c.startsWith("data:"));
  const onlyB64 = dataChunk ? dataChunk.c.split(",")[1] : "";
  const onlyBuf = Buffer.from(onlyB64, "base64");

  return NextResponse.json({
    chunks: chunks.map(c => ({ o: c.o, c_len: c.c.length, c_start: c.c.slice(0, 30) })),
    strategyA: {
      fullB64_len: fullB64.length,
      buf_hex: fullBuf.slice(0, 12).toString("hex"),
      buf_len: fullBuf.length,
      starts_brace: fullBuf.toString("utf-8").trimStart().startsWith("{"),
      plain_preview: fullBuf.toString("utf-8").slice(0, 100),
    },
    strategyB: {
      buf_hex: onlyBuf.slice(0, 12).toString("hex"),
      buf_len: onlyBuf.length,
      starts_brace: onlyBuf.toString("utf-8").trimStart().startsWith("{"),
    },
  });
}
