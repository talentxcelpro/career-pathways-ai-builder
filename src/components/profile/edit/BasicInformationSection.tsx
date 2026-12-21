import React, { useEffect, useRef, useState } from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Loader2 } from "lucide-react";

const LOCATION_SUGGESTIONS = [
  "Bengaluru, Karnataka, India",
  "Mumbai, Maharashtra, India",
  "New Delhi, Delhi, India",
  "Noida, Uttar Pradesh, India",
  "Gurugram, Haryana, India",
  "Hyderabad, Telangana, India",
  "Pune, Maharashtra, India",
  "Chennai, Tamil Nadu, India",
  "Kolkata, West Bengal, India",
  "Ahmedabad, Gujarat, India",
  "Jaipur, Rajasthan, India",
  "Lucknow, Uttar Pradesh, India",
  "Chandigarh, India",
  "Kochi, Kerala, India",
  "Indore, Madhya Pradesh, India",
  "Bhopal, Madhya Pradesh, India",
  "Patna, Bihar, India",
  "Nagpur, Maharashtra, India",
  "Surat, Gujarat, India",
  "Varanasi, Uttar Pradesh, India",
  "Tiruchirappalli, Tamil Nadu, India",
  "Coimbatore, Tamil Nadu, India",
  "Visakhapatnam, Andhra Pradesh, India",
  "Bhubaneswar, Odisha, India",
  "Srinagar, Jammu & Kashmir, India",
  "Guwahati, Assam, India",
  "Dehradun, Uttarakhand, India",
  "Ranchi, Jharkhand, India",
  "Jamshedpur, Jharkhand, India",
  "Raipur, Chhattisgarh, India",
  "Mysuru, Karnataka, India",
  "Mangalore, Karnataka, India",
  "Madurai, Tamil Nadu, India",
  "Salem, Tamil Nadu, India",
  "Thiruvananthapuram, Kerala, India",
  "Vijayawada, Andhra Pradesh, India",
  "Nashik, Maharashtra, India",
  "Thane, Maharashtra, India",
  "Navi Mumbai, Maharashtra, India",
  "Vadodara, Gujarat, India",
  "Rajkot, Gujarat, India",
  "Udaipur, Rajasthan, India",
  "Jodhpur, Rajasthan, India",
  "Kota, Rajasthan, India",
  "Kanpur, Uttar Pradesh, India",
  "Agra, Uttar Pradesh, India",
  "Ghaziabad, Uttar Pradesh, India",
  "Faridabad, Haryana, India",
  "Amritsar, Punjab, India",
  "Ludhiana, Punjab, India",
  "Patiala, Punjab, India",
  "Jammu, Jammu & Kashmir, India",
  "Remote, India",
  "Remote, Global",
  "Dubai, UAE",
  "Singapore",
  "London, UK",
  "New York, NY, USA",
  "San Francisco, CA, USA",
  "Toronto, Canada",
  "Other (Type your city, state, country)",
];

const OTHER_LOCATION_OPTION = "Other (Type your city, state, country)";

interface BasicInformationSectionProps {
  formData: {
    full_name: string;
    title: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    website: string;
  };
  onFieldChange: (field: string, value: string) => void;
  photoSlot?: React.ReactNode;
}

export const BasicInformationSection: React.FC<BasicInformationSectionProps> = ({ 
  formData, 
  onFieldChange,
  photoSlot
}) => {
  const headlineRef = useRef<HTMLTextAreaElement>(null);
  const locationRef = useRef<HTMLInputElement>(null);
  const [locating, setLocating] = useState(false);

  const handleAutoDetectLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=10`
          );
          const data = await res.json();
          const addr = data?.address || {};
          const city = addr.city || addr.town || addr.village || addr.state_district || '';
          const state = addr.state || '';
          const country = addr.country || '';
          const formatted = [city, state, country].filter(Boolean).join(', ');
          if (formatted) onFieldChange('location', formatted);
        } catch (_) {
        } finally {
          setLocating(false);
        }
      },
      () => setLocating(false),
      { timeout: 6000 }
    );
  };

  useEffect(() => {
    if (headlineRef.current) {
      headlineRef.current.style.height = 'auto';
      headlineRef.current.style.height = `${Math.max(38, headlineRef.current.scrollHeight)}px`;
    }
  }, [formData.headline]);

  return (
    <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
      <CardHeader className="p-4 sm:p-5 pb-3">
        <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">Basic Information</CardTitle>
        <CardDescription className="text-xs text-muted-foreground mt-0.5">Your primary contact and professional details</CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0 space-y-3">
        {photoSlot && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pb-3 border-b border-slate-100 dark:border-slate-800/70">
            <div className="lg:col-span-5">
              {photoSlot}
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Full Name *</label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => onFieldChange('full_name', e.target.value)}
                  placeholder="Your full name"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Professional Title</label>
                <Input
                  value={formData.title}
                  onChange={(e) => onFieldChange('title', e.target.value)}
                  placeholder="e.g. Sales Director, Financial Analyst"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => onFieldChange('email', e.target.value)}
                  placeholder="your.email@example.com"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Phone</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => onFieldChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {!photoSlot && (
            <>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Full Name *</label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => onFieldChange('full_name', e.target.value)}
                  placeholder="Your full name"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Professional Title</label>
                <Input
                  value={formData.title}
                  onChange={(e) => onFieldChange('title', e.target.value)}
                  placeholder="e.g. Sales Director, Financial Analyst"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Email</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => onFieldChange('email', e.target.value)}
                  placeholder="your.email@example.com"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Phone</label>
                <Input
                  value={formData.phone}
                  onChange={(e) => onFieldChange('phone', e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
                />
              </div>
            </>
          )}
          <div className="sm:col-span-2 lg:col-span-2">
            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Professional Headline</label>
            <Textarea
              ref={headlineRef}
              rows={1}
              value={formData.headline}
              onChange={(e) => {
                onFieldChange('headline', e.target.value);
                if (headlineRef.current) {
                  headlineRef.current.style.height = 'auto';
                  headlineRef.current.style.height = `${Math.max(38, headlineRef.current.scrollHeight)}px`;
                }
              }}
              placeholder="e.g. Driving revenue growth &amp; strategic partnerships | 10+ yrs"
              className="min-h-[38px] py-2 resize-none overflow-hidden text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs leading-snug"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Location</label>
            <div className="relative">
              <Input
                ref={locationRef}
                list="txc-location-suggestions"
                value={formData.location}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === OTHER_LOCATION_OPTION) {
                    onFieldChange('location', '');
                    setTimeout(() => locationRef.current?.focus(), 0);
                  } else {
                    onFieldChange('location', val);
                  }
                }}
                placeholder="City, State, Country"
                className="h-9 pr-8 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
              />
              <button
                type="button"
                onClick={handleAutoDetectLocation}
                title="Auto-detect City, State, Country"
                aria-label="Auto-detect location"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
              >
                {locating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MapPin className="h-3.5 w-3.5" />}
              </button>
              <datalist id="txc-location-suggestions">
                {LOCATION_SUGGESTIONS.map((loc) => (
                  <option key={loc} value={loc} />
                ))}
              </datalist>
            </div>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">Website/Portfolio</label>
            <Input
              value={formData.website}
              onChange={(e) => onFieldChange('website', e.target.value)}
              placeholder="yourwebsite.com"
              className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};