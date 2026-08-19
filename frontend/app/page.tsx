'use client';

import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { Sprout, Globe, MapPin, Brain, Cloud, Bug, Calendar, BarChart3, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative bg-gradient-to-br from-primary-50 via-white to-primary-50 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 w-64 h-64 bg-primary-400 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary-300 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32 relative">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sprout className="w-12 h-12 text-primary-500" />
              <span className="text-3xl font-bold text-primary-700">AgriGrow</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-dark leading-tight mb-6">
              Your Farm. Your Language. <br />
              <span className="text-primary-500">Your Intelligence.</span>
            </h1>
            <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto">
              An intelligent agriculture platform that recommends the best crops based on your soil, weather, region, and farming conditions — in your language.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/register" className="btn-primary text-lg px-8 py-3 flex items-center gap-2">
                Get Started <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/auth/login" className="btn-secondary text-lg px-8 py-3">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-dark mb-4">Everything You Need</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
            A complete digital farming companion with AI-powered recommendations in 11 languages.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Brain, title: 'AI Crop Recommendation', desc: 'Get top 5 crop suggestions based on your soil, weather, and region.' },
              { icon: Globe, title: '11 Languages', desc: 'Use the platform in English, Hindi, Kannada, Tamil, Telugu, and more.' },
              { icon: MapPin, title: 'Region-Specific', desc: 'Recommendations tailored to your state, district, and local conditions.' },
              { icon: Cloud, title: 'Weather Intelligence', desc: 'Real-time weather data with farming alerts and forecasts.' },
              { icon: Bug, title: 'Pest & Disease Advisory', desc: 'Identify and manage crop pests and diseases with expert guidance.' },
              { icon: Calendar, title: 'Crop Calendar', desc: 'Plan your farming activities with season-specific timelines.' },
              { icon: BarChart3, title: 'Farm Finance Tracking', desc: 'Track expenses, harvest, and profit across your farm.' },
              { icon: Sprout, title: 'Field Management', desc: 'Manage multiple fields with different soil and irrigation profiles.' },
              { icon: Globe, title: 'Government Schemes', desc: 'Stay updated on agricultural schemes and programs in your region.' },
            ].map((feature) => (
              <div key={feature.title} className="card-hover p-6">
                <feature.icon className="w-10 h-10 text-primary-500 mb-4" />
                <h3 className="text-lg font-semibold text-dark mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-dark mb-4">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-12">
            {[
              { step: '1', label: 'Set Your Region', desc: 'Select state & district' },
              { step: '2', label: 'Enter Soil Data', desc: 'N, P, K, pH values' },
              { step: '3', label: 'Check Weather', desc: 'Auto-loaded data' },
              { step: '4', label: 'Get AI Results', desc: 'Top 5 crops' },
              { step: '5', label: 'Start Farming', desc: 'Calendar & tracking' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-12 h-12 bg-primary-500 text-white rounded-full flex items-center justify-center text-lg font-bold mb-3">
                  {item.step}
                </div>
                <h3 className="font-semibold text-dark">{item.label}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-4">
            <Sprout className="w-6 h-6 text-primary-400" />
            <span className="text-lg font-bold">AgriGrow</span>
          </div>
          <p className="text-gray-400 text-sm mb-4">Your Farm. Your Language. Your Region. Your Intelligence.</p>
          <p className="text-gray-500 text-xs">&copy; 2026 AgriGrow. Built for farmers, by technology.</p>
        </div>
      </footer>
    </div>
  );
}
