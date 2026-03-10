export type Feeling = 'very_good' | 'good' | 'neutral' | 'bad' | 'very_bad';
export type WellnessGoal = 'reduce_stress' | 'improve_sleep' | 'boost_mood' | 'increase_energy' | 'better_focus';
export type StressManagement = 'meditation' | 'exercise' | 'breathing' | 'journaling' | 'social_support';
export type PeakTime = 'morning' | 'afternoon' | 'evening' | 'night';
export type ExercisePreference = 'yoga' | 'cardio' | 'strength' | 'walking' | 'dancing';
export type MindfulnessPreference = 'guided' | 'unguided' | 'music' | 'nature_sounds' | 'silence';

export interface LoginAssessmentData {
  feeling: Feeling;
  wellness_goal: WellnessGoal;
}

export interface SignupAssessmentData {
  stress_management: StressManagement;
  peak_time: PeakTime;
  exercise_preference: ExercisePreference;
  mindfulness_preference: MindfulnessPreference;
}

export interface Exercise {
  name: string;
  description: string;
  duration: number;
  type: string;
  difficulty: string;
  benefits: string[];
}

export interface AssessmentQuestion<T> {
  question: string;
  options: Array<{
    value: T;
    label: string;
    icon?: string;
    description?: string;
  }>;
} 