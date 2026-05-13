import { NFTData } from "@/types/hedera";
import Image from "next/image";

interface NFTCardProps {
  nft: NFTData;
}

const SENTX_BASE = "https://sentx.io/nft-marketplace/dummy-generator";

export default function NFTCard({ nft }: NFTCardProps) {
  const { metadataJson, serial_number } = nft;
  const name = metadataJson?.name || `Dummy #${serial_number}`;
  const description = metadataJson?.description || "No description available.";
  const image = metadataJson?.image || null;

  return (
    <div className="glass-card flex flex-col group">
      {/* Image */}
      <div className="aspect-square relative overflow-hidden bg-slate-900">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/20">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            <span className="text-xs">No Image</span>
          </div>
        )}

        {/* Serial badge */}
        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm border border-white/10 text-white/70 text-xs font-mono px-2 py-0.5 rounded-full">
          #{serial_number}
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <h3 className="font-bold text-base leading-tight truncate" title={name}>
          {name}
        </h3>

        <p className="text-sm text-white/50 line-clamp-2 flex-1">
          {description}
        </p>

        {/* Attributes */}
        {metadataJson?.attributes && metadataJson.attributes.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {metadataJson.attributes.slice(0, 3).map((attr) => (
              <span
                key={attr.trait_type}
                className="text-[10px] bg-blue-500/10 border border-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full"
              >
                {attr.value}
              </span>
            ))}
          </div>
        )}

        {/* CTA */}
        <a
          href={`${SENTX_BASE}/${serial_number}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-sentx mt-auto"
          id={`sentx-link-${serial_number}`}
        >
          View on SentX ↗
        </a>
      </div>
    </div>
  );
}
