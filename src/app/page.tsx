import { fetchNFTs, resolveMetadata } from "@/lib/hedera";
import { NFTData } from "@/types/hedera";
import NFTGrid from "@/components/NFTGrid";

const TOKEN_ID = "0.0.10466597";

export const revalidate = 3600; // Cache de 1h

export default async function Home() {
  const nfts = await fetchNFTs(TOKEN_ID);

  // Resolve all metadata in parallel on the server (faster, no CORS issues)
  const nftData: NFTData[] = await Promise.all(
    nfts.map(async (nft) => {
      const metadataJson = await resolveMetadata(nft.metadata);
      return { ...nft, metadataJson: metadataJson ?? undefined };
    })
  );

  return (
    <main className="min-h-screen p-8 md:p-20">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Header */}
        <header className="flex flex-col items-center text-center gap-6">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-widest uppercase animate-pulse">
            Hedera NFT Collection
          </div>
          <h1 className="text-5xl md:text-7xl font-black bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 tracking-tighter">
            Sorting Colors
          </h1>
          <p className="max-w-2xl text-white/50 text-lg md:text-xl leading-relaxed">
            Exploring the &quot;Dummy Generator&quot; collection on Hedera Hashgraph.
            A mythic aesthetic gallery inspired by the Mathmatical Arts.
          </p>
          <div className="flex items-center gap-6 text-sm text-white/30">
            <span>Token ID: {TOKEN_ID}</span>
            <span>·</span>
            <span>{nftData.length} NFTs</span>
          </div>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent rounded-full" />
        </header>

        {/* Gallery */}
        <NFTGrid nfts={nftData} />

        {/* Footer */}
        <footer className="mt-20 pt-10 border-t border-white/5 text-center text-white/30 text-sm">
          <p>© 2026 SentX Codex. Built with Next.js &amp; Hedera Mirror Node API.</p>
        </footer>
      </div>

      {/* Background Glow */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full" />
      </div>
    </main>
  );
}
