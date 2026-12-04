import React from 'react';
import { FileText, Users, Target, GraduationCap, Briefcase, BarChart3, Shield, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const FeaturesSection = () => {
  const navigate = useNavigate();
  const features = [
    {
      icon: FileText,
      title: "Resume Builder",
      description: "Create professional resumes with SI-powered suggestions and templates",
      link: "/resume"
    },
    {
      icon: CreditCard,
      title: "Career Passport",
      description: "Your digital professional identity showcasing skills, achievements, and career journey",
      link: "/passport"
    },
    {
      icon: Users,
      title: "Professional Network",
      description: "Connect with industry leaders, mentors, and peers worldwide",
      link: "/network"
    },
    {
      icon: Target,
      title: "Personalized Career Paths",
      description: "AI-driven recommendations tailored to your goals and skills",
      link: "/career-map"
    },
    {
      icon: GraduationCap,
      title: "AI-Powered Learning Hub",
      description: "Upskill with courses designed for your career trajectory",
      link: "/learning"
    },
    {
      icon: Briefcase,
      title: "Verified Job & Internship Listings",
      description: "Access exclusive opportunities from top companies",
      link: "/jobs"
    },
    {
      icon: BarChart3,
      title: "Career Analytics",
      description: "Track your progress with detailed insights and metrics",
      link: "/tools"
    },
    {
      icon: Shield,
      title: "Trusted Platform",
      description: "Secure, professional environment with verified profiles",
      link: "/about"
    }
  ];

  return (
    <section className="py-8 bg-background border-t border-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-1.5 tracking-tight">
            Everything You Need to{' '}
            <span className="text-primary">Accelerate Your Career</span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto">
            From networking to skill-building, discover all the tools and opportunities to reach your professional goals
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                onClick={() => feature.link.startsWith('http') ? window.open(feature.link, '_blank') : navigate(feature.link)}
                className="group p-3.5 bg-card border border-border rounded-xl hover:border-primary/40 transition-colors cursor-pointer flex flex-col justify-start"
              >
                <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center text-primary mb-2.5">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-xs font-semibold text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-2">
                  {feature.title}
                </h3>
                <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};