export interface TopAchiever {
  rank: number;
  learnerName: string;
  school: string;
  district: string;
  achievement?: string;
  image?: string;
  distinctions?: number;
  award?: string;
  location?: string;
  recognition?: string;
}

export interface MinisterialAward {
  learnerName: string;
  school: string;
  location: string;
  award: string;
  recognition: string;
  image?: string;
}

export interface NotedAchiever {
  learnerName: string;
  school: string;
  distinctions: number;
  image?: string;
}

export interface TopAchieversData {
  topThree: TopAchiever[];
  ministerialAwards: MinisterialAward[];
  notedAchievers: NotedAchiever[];
  academicYear: string;
}
