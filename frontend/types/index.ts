export interface User {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface UserProfile {
  id: number;
  user_id: number;
  language: string;
  country: string;
  state?: string;
  district?: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  farm_size?: number;
  farm_size_unit: string;
  land_ownership?: string;
  irrigation_availability: boolean;
  water_source?: string;
  farming_experience?: number;
  preferred_crops?: string;
  organic_farming: boolean;
  current_crops?: string;
}

export interface Field {
  id: number;
  user_id: number;
  name: string;
  area: number;
  area_unit: string;
  country: string;
  state?: string;
  district?: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  soil_type?: string;
  irrigation_type?: string;
  water_source?: string;
  description?: string;
  created_at: string;
}

export interface SoilRecord {
  id: number;
  user_id: number;
  field_id?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  ph?: number;
  organic_carbon?: number;
  moisture?: number;
  soil_type?: string;
  fertility?: string;
  health_score?: number;
  notes?: string;
  created_at: string;
}

export interface Crop {
  id: number;
  name: string;
  slug: string;
  scientific_name?: string;
  family?: string;
  description?: string;
  image_url?: string;
  suitable_soil_types?: string[];
  suitable_ph_min?: number;
  suitable_ph_max?: number;
  suitable_temp_min?: number;
  suitable_temp_max?: number;
  suitable_rainfall_min?: number;
  suitable_rainfall_max?: number;
  water_requirement?: string;
  growing_period_days?: number;
  planting_seasons?: string[];
  land_preparation?: string;
  seed_selection?: string;
  sowing_method?: string;
  spacing?: string;
  irrigation_guide?: string;
  fertilization_guide?: string;
  weeding_guide?: string;
  harvesting_guide?: string;
  common_pests?: string[];
  common_diseases?: string[];
  input_cost_level?: string;
  yield_info?: string;
  market_info?: string;
}

export interface CropExplanation {
  factor: string;
  score: number;
  status: string;
  detail: string;
}

export interface RecommendationItem {
  rank: number;
  crop_name: string;
  crop_slug?: string;
  suitability_score: number;
  confidence?: number;
  water_requirement?: string;
  growing_duration?: number;
  expected_season?: string;
  soil_compatibility?: number;
  weather_compatibility?: number;
  regional_suitability?: number;
  explanation: CropExplanation[];
}

export interface Recommendation {
  id: number;
  recommendations: RecommendationItem[];
  season?: string;
  created_at: string;
}

export interface FarmExpense {
  id: number;
  user_id: number;
  field_id?: number;
  crop_name?: string;
  category: string;
  description?: string;
  amount: number;
  date?: string;
  notes?: string;
  created_at: string;
}

export interface HarvestRecord {
  id: number;
  user_id: number;
  field_id?: number;
  crop_name: string;
  area?: number;
  area_unit: string;
  yield_amount?: number;
  yield_unit: string;
  selling_price?: number;
  price_unit: string;
  revenue?: number;
  expenses?: number;
  profit?: number;
  season?: string;
  year?: number;
  harvest_date?: string;
  notes?: string;
  created_at: string;
}

export interface WeatherData {
  temperature?: number;
  humidity?: number;
  rainfall?: number;
  wind_speed?: number;
  description?: string;
  feels_like?: number;
  pressure?: number;
  visibility?: number;
  forecast?: Array<{
    time: string;
    temp: number;
    humidity: number;
    rain: number;
    description: string;
  }>;
  alerts?: Array<any>;
  farming_alerts?: string[];
  last_updated?: string;
}

export interface SavedItem {
  id: number;
  user_id: number;
  item_type: string;
  item_id?: number;
  item_data?: any;
  title?: string;
  notes?: string;
  created_at: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface Scheme {
  id: number;
  name: string;
  slug: string;
  description?: string;
  eligibility?: string;
  benefits?: string;
  how_to_apply?: string;
  official_source?: string;
  country: string;
  state?: string;
  farmer_category?: string;
  crop_type?: string;
  agriculture_type?: string;
  last_verified?: string;
}

export interface NewsItem {
  id: number;
  title: string;
  summary?: string;
  content?: string;
  source_url?: string;
  source_name?: string;
  image_url?: string;
  category?: string;
  state?: string;
  published_at?: string;
}

export type Season = 'Kharif' | 'Rabi' | 'Zaid';
export type ExpenseCategory = 'seeds' | 'fertilizer' | 'pesticides' | 'labor' | 'irrigation' | 'machinery' | 'transport' | 'other';
