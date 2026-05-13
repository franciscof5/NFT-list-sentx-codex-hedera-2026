"use client";

import { useState } from "react";
import { NFTData } from "@/types/hedera";
import NFTCard from "./NFTCard";

interface NFTGridProps {
  nfts: NFTData[];
}

export default function NFTGrid({ nfts }: NFTGridProps) {
  const [search, setSearch] = useState("");

  const filtered = nfts.filter((nft) =>
    search === "" ? true : nft.serial_number.toString().includes(search)
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Search Bar */}
      <div className="max-w-md mx-auto w-full relative">
        <input
          type="text"
          placeholder="Search by serial number..."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all backdrop-blur-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </div>
      </div>

      {/* NFT Grid */}
      {filtered.length > 0 ? (
        <div className="nft-grid">
          {filtered.map((nft) => (
            <NFTCard key={`${nft.token_id}-${nft.serial_number}`} nft={nft} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-white/40">
          <p className="text-xl">No NFTs found for &quot;{search}&quot;</p>
        </div>
      )}
    </div>
  );
}
