export type JobStatus = 'DEPOSIT_MADE' | 'FUNDS_SECURED' | 'WORK_IN_PROGRESS' | 'JOB_COMPLETE' | 'RELEASE_PAYMENT' | 'SURVEY_PENDING' | 'COMPLETED';

export type FundiRank = 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface Fundi {
  id: string;
  name: string;
  category: 'Plumber' | 'Electrician' | 'Carpenter' | 'Painter' | 'Mason';
  rating: number;
  experienceYears: number;
  status: 'idle' | 'active' | 'on-job';
  verified: boolean;
  photoUrl: string;
  neighborhood: string;
  repeatHires: number;
  badges: string[]; // IDs of badges
  location: {
    lat: number;
    lng: number;
  };
  bio: string;
  workEthic: string;
  exp: number;
  rank: FundiRank;
  totalJobs: number;
}

export interface Job {
  id: string;
  clientId: string;
  fundiId: string;
  status: JobStatus;
  amount: number;
  description: string;
  createdAt: string;
  updatedAt: string;
  isFirstJobWithClient: boolean;
}
