export type JobStatus = 'DEPOSIT_MADE' | 'FUNDS_SECURED' | 'WORK_IN_PROGRESS' | 'JOB_COMPLETE' | 'RELEASE_PAYMENT' | 'SURVEY_PENDING' | 'COMPLETED';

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
  location: {
    lat: number;
    lng: number;
  };
  bio: string;
  workEthic: string;
  totalJobs: number;
  /**
   * The Fundi's own WhatsApp number in international format without "+",
   * e.g. "254712345678". Bookings go straight to this number; without it they
   * go to the Fundi team. Only add numbers the Fundi has agreed to share.
   */
  whatsapp?: string;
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
