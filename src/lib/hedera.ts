import { gunzipSync, inflateSync, inflateRawSync, brotliDecompressSync } from "zlib";
import { HederaNFT, HederaNFTResponse, NFTMetadata } from "@/types/hedera";

const MIRROR_NODE_URL = "https://mainnet-public.mirrornode.hedera.com/api/v1";

// ── HCS message format ────────────────────────────────────────────────────────
// NFT metadata field (base64) → "hcs://1/{topicId}"
// Topic messages: [{o:0, c:"data:application/json;base64,<compressed_b64>"},
//                  {o:1, c:"<checksum>"}]
// The base64 after the data-URI prefix decodes to GZIP/ZLIB compressed JSON.
// ─────────────────────────────────────────────────────────────────────────────

export async function fetchNFTs(tokenId: string, limit = 100): Promise<HederaNFT[]> {
  try {
    const res = await fetch(`${MIRROR_NODE_URL}/tokens/${tokenId}/nfts?limit=${limit}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(res.statusText);
    const data: HederaNFTResponse = await res.json();
    return data.nfts.filter((nft) => !nft.deleted);
  } catch (err) {
    console.error("fetchNFTs error:", err);
    return [];
  }
}

export async function resolveMetadata(base64Metadata: string): Promise<NFTMetadata | null> {
  try {
    const decoded = Buffer.from(base64Metadata, "base64").toString("utf-8").trim();

    if (decoded.startsWith("hcs://")) {
      const topicId = decoded.split("/").pop()!.trim();
      return resolveHCSMetadata(topicId);
    }

    if (decoded.startsWith("ipfs://")) {
      const url = decoded.replace("ipfs://", "https://nftstorage.link/ipfs/");
      return fetchIPFSJson(url);
    }

    return JSON.parse(decoded) as NFTMetadata;
  } catch (err) {
    console.error("resolveMetadata error:", err);
    return null;
  }
}

// ── HCS topic resolver ───────────────────────────────────────────────────────
async function resolveHCSMetadata(topicId: string): Promise<NFTMetadata | null> {
  try {
    const res = await fetch(`${MIRROR_NODE_URL}/topics/${topicId}/messages`);
    if (!res.ok) return null;

    const data = await res.json();
    const messages: Array<{ message: string; sequence_number: number }> =
      (data.messages ?? []).sort(
        (a: { sequence_number: number }, b: { sequence_number: number }) =>
          a.sequence_number - b.sequence_number
      );

    // Two-pass collection:
    // 1. Find the data URI chunk (o=0, c starts with "data:")
    // 2. Find genuine continuation chunks (c is very long raw base64, NOT a hash)
    //    SHA-512 checksums in base64 are exactly 88 chars ending with "==".
    //    Continuation chunks are much longer (hundreds of chars).
    const dataChunks: Map<number, string> = new Map();
    for (const msg of messages) {
      const raw = Buffer.from(msg.message, "base64").toString("utf-8");
      let parsed: { o?: number; c?: string };
      try {
        parsed = JSON.parse(raw);
      } catch {
        continue;
      }
      const o = parsed.o ?? -1;
      const c = parsed.c ?? "";

      if (c.startsWith("data:")) {
        // Primary data chunk — always include
        dataChunks.set(o, c);
      } else if (c.length > 200) {
        // Genuine continuation chunk (hashes are ≤ 88 chars)
        dataChunks.set(o, c);
      }
      // else: checksum / hash — skip
    }

    if (dataChunks.size === 0) return null;

    // Reconstruct in order: the data: chunk first, then continuations by key
    const sortedKeys = Array.from(dataChunks.keys()).sort((a, b) => a - b);
    let dataUri = "";
    for (const key of sortedKeys) {
      dataUri += dataChunks.get(key);
    }

    if (!dataUri) return null;

    // Strip "data:application/json;base64," prefix
    const commaIdx = dataUri.indexOf(",");
    if (commaIdx === -1) return null;
    const b64Content = dataUri.slice(commaIdx + 1);

    // Decode base64 → Buffer (may be compressed)
    const rawBuf = Buffer.from(b64Content, "base64");

    // Try each decompression method in order
    const jsonStr = tryDecompress(rawBuf);
    if (!jsonStr) return null;

    const meta = JSON.parse(jsonStr) as NFTMetadata;
    normalizeImageUrl(meta);
    return meta;
  } catch (err) {
    console.error("resolveHCSMetadata error:", err);
    return null;
  }
}

// ── IPFS helper ──────────────────────────────────────────────────────────────
async function fetchIPFSJson(url: string): Promise<NFTMetadata | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const meta = (await res.json()) as NFTMetadata;
    normalizeImageUrl(meta);
    return meta;
  } catch {
    return null;
  }
}

// ── Normalize IPFS image URLs ─────────────────────────────────────────────────
function normalizeImageUrl(meta: NFTMetadata) {
  if (meta.image?.startsWith("ipfs://")) {
    meta.image = meta.image.replace("ipfs://", "https://nftstorage.link/ipfs/");
  }
}

// ── tryDecompress: attempt all known compression formats ─────────────────────
function tryDecompress(buf: Buffer): string | null {
  const attempts: Array<() => Buffer> = [
    // gzip: magic bytes 1F 8B
    () => gunzipSync(buf),
    // zlib: magic byte 78
    () => inflateSync(buf),
    // raw deflate (no header) — most likely for 0x1B start
    () => inflateRawSync(buf),
    // brotli
    () => brotliDecompressSync(buf),
  ];

  // First try: plain UTF-8 if it looks like JSON
  const plain = buf.toString("utf-8");
  if (plain.trimStart().startsWith("{")) return plain;

  for (const attempt of attempts) {
    try {
      const result = attempt().toString("utf-8");
      if (result.trimStart().startsWith("{")) return result;
    } catch {
      // try next
    }
  }

  // Last resort: return plain even if not JSON-looking
  return plain.trimStart().startsWith("{") ? plain : null;
}
