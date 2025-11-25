import React from 'react';

export type FeatureId = 'image-edit' | 'search' | 'maps' | 'chat' | 'video' | 'analyze';

export interface Feature {
  id: FeatureId;
  label: string;
  icon: React.ElementType;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        content: string;
      }[];
    }[];
  };
}

export interface AppItem {
  id: string;
  name: string;
}

export interface PsychographicProfile {
  id: string;
  title: string;
  description: string;
  motivations: string[];
  painPoints: string[];
}

export interface AppStrategyData {
  productDescription: string;
  photos: string[]; // URLs or base64 placeholders
  selectedPersonas: string[]; // IDs from PSYCHOGRAPHIC_PROFILES
}
