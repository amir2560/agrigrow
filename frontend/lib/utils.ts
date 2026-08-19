import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getCurrentSeason(): string {
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 10) return 'Kharif';
  if (month >= 11 || month <= 3) return 'Rabi';
  return 'Zaid';
}

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
];

export const SOIL_TYPES = [
  'Red Soil', 'Black Soil', 'Alluvial Soil', 'Laterite Soil',
  'Sandy Soil', 'Clay Soil', 'Loamy Soil', 'Silty Soil',
];

export const EXPENSE_CATEGORIES = [
  { value: 'seeds', label: 'Seeds' },
  { value: 'fertilizer', label: 'Fertilizer' },
  { value: 'pesticides', label: 'Pesticides' },
  { value: 'labor', label: 'Labor' },
  { value: 'irrigation', label: 'Irrigation' },
  { value: 'machinery', label: 'Machinery' },
  { value: 'transport', label: 'Transport' },
  { value: 'other', label: 'Other' },
];

export const SOIL_GUIDE = [
  {
    name: 'Red Soil',
    description: 'Reddish color due to iron oxide. Found in southern and eastern India.',
    properties: 'Low in nitrogen, phosphorus, and organic matter. Good drainage.',
    suitableCrops: ['Groundnut', 'Rice', 'Cotton', 'Tobacco', 'Potato'],
    waterRetention: 'Low to moderate',
    drainage: 'Good',
    nutrients: 'Low in organic matter and nitrogen',
    improvements: 'Add organic matter, use green manure crops, apply phosphatic fertilizers.',
  },
  {
    name: 'Black Soil',
    description: 'Also called regur soil. Rich in clay minerals. Found in Deccan plateau.',
    properties: 'High water retention. Rich in calcium, magnesium, and iron.',
    suitableCrops: ['Cotton', 'Soybean', 'Chickpea', 'Sorghum', 'Pigeon Pea'],
    waterRetention: 'High',
    drainage: 'Poor - needs management',
    nutrients: 'Rich in calcium and magnesium, low in nitrogen',
    improvements: 'Improve drainage, add organic matter, practice crop rotation.',
  },
  {
    name: 'Alluvial Soil',
    description: 'Deposited by rivers. Found in river plains and deltas.',
    properties: 'Fertile soil with good texture. Varies from sandy to clayey.',
    suitableCrops: ['Rice', 'Wheat', 'Sugarcane', 'Maize', 'Pulses'],
    waterRetention: 'Moderate to high',
    drainage: 'Moderate',
    nutrients: 'Moderately fertile, responds well to fertilization',
    improvements: 'Regular addition of organic matter, maintain drainage.',
  },
  {
    name: 'Laterite Soil',
    description: 'Found in areas with high rainfall. Rich in iron and aluminum.',
    properties: 'Acidic in nature. Low in organic matter and nutrients.',
    suitableCrops: ['Tea', 'Coffee', 'Rubber', 'Cashew', 'Coconut'],
    waterRetention: 'Low',
    drainage: 'Excessive - may need water management',
    nutrients: 'Low in available nutrients due to leaching',
    improvements: 'Apply lime to reduce acidity, add organic matter, use phosphatic fertilizers.',
  },
  {
    name: 'Sandy Soil',
    description: 'Large particles, feels gritty. Found in coastal and desert areas.',
    properties: 'Poor water and nutrient retention. Warms up quickly in spring.',
    suitableCrops: ['Groundnut', 'Potato', 'Watermelon', 'Sweet Potato', 'Carrot'],
    waterRetention: 'Very low',
    drainage: 'Excessive',
    nutrients: 'Low nutrient holding capacity',
    improvements: 'Add organic matter regularly, use mulching, apply fertilizers in split doses.',
  },
  {
    name: 'Clay Soil',
    description: 'Very fine particles. Sticky when wet, hard when dry.',
    properties: 'High water and nutrient retention. Poor drainage.',
    suitableCrops: ['Rice', 'Wheat', 'Sugarcane', 'Paddy crops'],
    waterRetention: 'Very high',
    drainage: 'Poor',
    nutrients: 'Good nutrient retention capacity',
    improvements: 'Add organic matter to improve structure, ensure proper drainage, avoid working when wet.',
  },
  {
    name: 'Loamy Soil',
    description: 'Ideal mixture of sand, silt, and clay. Best for agriculture.',
    properties: 'Good water retention with drainage. Rich in nutrients.',
    suitableCrops: ['Most crops', 'Wheat', 'Maize', 'Vegetables', 'Fruits'],
    waterRetention: 'Optimal',
    drainage: 'Good',
    nutrients: 'Rich and balanced',
    improvements: 'Maintain with regular organic matter additions and balanced fertilization.',
  },
  {
    name: 'Silty Soil',
    description: 'Smooth, fine particles. Found along river banks.',
    properties: 'Good water retention. Can become compacted easily.',
    suitableCrops: ['Rice', 'Vegetables', 'Pasture crops', 'Fruits'],
    waterRetention: 'Moderate to high',
    drainage: 'Moderate',
    nutrients: 'Moderately fertile',
    improvements: 'Add organic matter to prevent compaction, avoid over-tilling.',
  },
];
