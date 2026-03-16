export type WorkoutType = 'corrida' | 'caminhada' | 'ciclismo';
export type HealthMetricType = 'batimentos' | 'sono' | 'calorias' | 'peso';

export interface UserProfile {
  uid: string;
  displayName?: string;
  email: string;
  photoURL?: string;
  weight?: number;
  height?: number;
  dailyStepGoal?: number;
  dailyCalorieGoal?: number;
  createdAt?: any;
}

export interface Workout {
  id?: string;
  uid: string;
  type: WorkoutType;
  duration: number;
  distance?: number;
  calories?: number;
  timestamp: any;
  notes?: string;
}

export interface HealthMetric {
  id?: string;
  uid: string;
  type: HealthMetricType;
  value: number;
  unit?: string;
  timestamp: any;
}

export interface Challenge {
  id?: string;
  title: string;
  description?: string;
  startDate: any;
  endDate: any;
  participants?: string[];
  status: 'active' | 'completed';
}
