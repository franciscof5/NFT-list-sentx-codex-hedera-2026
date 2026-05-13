export interface HederaNFT {
  account_id: string | null;
  created_timestamp: string;
  delegating_spender: string | null;
  deleted: boolean;
  metadata: string; // Base64
  modified_timestamp: string;
  serial_number: number;
  spender: string | null;
  token_id: string;
}

export interface HederaNFTResponse {
  nfts: HederaNFT[];
  links: {
    next: string | null;
  };
}

export interface NFTMetadata {
  name: string;
  description: string;
  image: string;
  attributes?: Array<{
    trait_type: string;
    value: string | number;
  }>;
}

export interface NFTData extends HederaNFT {
  metadataJson?: NFTMetadata;
}
