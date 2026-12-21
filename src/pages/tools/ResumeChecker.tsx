
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from "@/contexts/AuthContext";
import { useResumeUpload } from "@/hooks/useResumeUpload";
import { ProcessingSteps } from '@/components/resume/checker/ProcessingSteps';
import { ResumeScoreCard } from '@/components/resume/checker/ResumeScoreCard';
import { ScoreBreakdown } from '@/components/resume/checker/ScoreBreakdown';
import { JobTailoringSection } from '@/components/resume/checker/JobTailoringSection';
import { ResumePreview } from '@/components/resume/checker/ResumePreview';
import { toast } from 'sonner';
import { Upload, FileCheck, ArrowLeft, Sparkles, Share2 } from 'lucide-react';
import { SocialLogin } from '@/components/auth/SocialLogin';
import { ViralGrowthShareCard } from '@/components/growth/ViralGrowthShareCard';

interface ResumeAnalysisResult {
  overallScore: number;
  atsScore: number;
  contentScore: number;
  sectionsScore: number;
  designScore: number;
  issues: {
    quantifyImpact: number;
    repetition: number;
    spelling: number;
    fileFormat: boolean;
    design: boolean;
  };
  resumeData: any;
}

interface JobTailoringData {
  matchScore: number;
  keywords: string[];
  suggestions: string[];
}

const ResumeChecker = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isProcessing, processingStep, processingSteps, processResume } = useResumeUpload();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzingJob, setIsAnalyzingJob] = useState(false);
  const [tailoringData, setTailoringData] = useState<JobTailoringData | undefined>();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  };

  const handleFileDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileUpload(files);
    }
  };

  const handleFileUpload = async (files: FileList) => {
    const file = files[0];
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }
    
    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return;
    }

    setSelectedFile(file);
    
    // Simulate processing and analysis
    await processResume(files);
    
    // Mock analysis result - in real implementation, this would come from AI processing
    setTimeout(() => {
      const mockResult: ResumeAnalysisResult = {
        overallScore: 75,
        atsScore: 85,
        contentScore: 70,
        sectionsScore: 90,
        designScore: 65,
        issues: {
          quantifyImpact: 2,
          repetition: 0,
          spelling: 0,
          fileFormat: file.type !== 'application/pdf',
          design: true
        },
        resumeData: {
          name: 'Your Name',
          email: 'email@example.com',
          phone: 'Phone Number',
          experience: [
            {
              title: 'Software Engineer',
              company: 'Tech Company',
              duration: '2020-2023',
              description: 'Developed and maintained web applications'
            }
          ]
        }
      };
      setAnalysisResult(mockResult);
    }, 3000);
  };

  const handleJobAnalysis = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please enter a job description');
      return;
    }
    
    setIsAnalyzingJob(true);
    
    // Mock job analysis - in real implementation, this would use AI
    setTimeout(() => {
      const mockTailoringData: JobTailoringData = {
        matchScore: 78,
        keywords: ['React', 'JavaScript', 'Node.js', 'AWS', 'Agile'],
        suggestions: [
          'Add more specific examples of React projects',
          'Include cloud experience with AWS',
          'Mention Agile/Scrum methodologies',
          'Quantify your impact with metrics'
        ]
      };
      setTailoringData(mockTailoringData);
      setIsAnalyzingJob(false);
      toast.success('Job analysis completed!');
    }, 2000);
  };

  const handleUseSample = () => {
    const sampleJob = `We are looking for a Senior Software Engineer to join our team. 

Requirements:
- 5+ years of experience in web development
- Strong knowledge of React, JavaScript, and Node.js
- Experience with cloud platforms (AWS preferred)
- Familiarity with Agile development methodologies
- Strong problem-solving skills and attention to detail

Responsibilities:
- Develop and maintain web applications
- Collaborate with cross-functional teams
- Write clean, maintainable code
- Participate in code reviews and technical discussions`;
    
    setJobDescription(sampleJob);
  };

  const handleBuildResume = () => {
    if (analysisResult) {
      navigate('/resume-builder/new');
    } else {
      navigate('/resume-builder');
    }
  };

  // Processing view
  if (isProcessing && selectedFile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <ProcessingSteps 
          steps={processingSteps}
          currentStep={processingStep}
          fileName={selectedFile.name}
        />
      </div>
    );
  }

  // Results view
  if (analysisResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <Helmet>
          <title>Free ATS Resume Checker &amp; Score Analyzer (2026) | TalentXcel</title>
          <meta name="description" content="Check your resume ATS score free in seconds. Get instant keyword matching, section feedback, and 1-click job matches on TalentXcel." />
          <link rel="canonical" href="https://talentxcel.in/tools/ats-checker" />
        </Helmet>
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/resume-builder')}
              className="mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Resume Builder
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Your Resume Analysis
            </h1>
            <p className="text-gray-600">
              Complete analysis powered by TalentXcel SI
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Scores and Analysis */}
            <div className="lg:col-span-2 space-y-6">
              {/* Overall Score (Always Free) */}
              <ResumeScoreCard score={analysisResult.overallScore} />

              {/* Top 2 Summary Flags (Free) + Value-Gated Deep Breakdown & Tailoring */}
              {!user ? (
                <div className="space-y-4">
                  {Array.isArray(analysisResult.issues) && analysisResult.issues.length > 0 && (
                    <Card className="border-amber-200 bg-amber-50/60">
                      <CardContent className="p-4 space-y-2">
                        <div className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                          Top 2 Priority ATS Flags Found
                        </div>
                        <ul className="space-y-1 text-xs text-amber-800 list-disc pl-4">
                          {analysisResult.issues.slice(0, 2).map((issue: any, idx: number) => (
                            <li key={idx}>
                              {typeof issue === 'string' ? issue : issue?.message || issue?.title || 'Keyword optimization opportunity detected'}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  )}

                  <div className="relative rounded-2xl border border-primary/25 overflow-hidden bg-white">
                    <div className="blur-[5px] pointer-events-none select-none opacity-60 p-4 space-y-4">
                      <ScoreBreakdown
                        atsScore={analysisResult.atsScore}
                        contentScore={analysisResult.contentScore}
                        sectionsScore={analysisResult.sectionsScore}
                        designScore={analysisResult.designScore}
                        issues={analysisResult.issues}
                      />
                      <JobTailoringSection
                        jobDescription={jobDescription}
                        setJobDescription={setJobDescription}
                        onAnalyze={handleJobAnalysis}
                        isAnalyzing={isAnalyzingJob}
                        onUseSample={handleUseSample}
                        tailoringData={tailoringData}
                      />
                    </div>
                    <div className="absolute inset-0 bg-white/85 backdrop-blur-[2px] flex items-center justify-center p-5">
                      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-5 shadow-lg text-center space-y-3">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                          <Sparkles className="w-3.5 h-3.5" />
                          ATS Unlock • {analysisResult.overallScore}/100 Score Ready
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                          Unlock Your Missing Keywords Matrix, AI Bullet Rewrites &amp; 1-Click Matched Jobs
                        </h3>
                        <p className="text-xs text-slate-600">
                          Continue in 1 click with Google or LinkedIn to view your full section-by-section fix plan.
                        </p>
                        <SocialLogin variant="default" />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Score Breakdown */}
                  <ScoreBreakdown
                    atsScore={analysisResult.atsScore}
                    contentScore={analysisResult.contentScore}
                    sectionsScore={analysisResult.sectionsScore}
                    designScore={analysisResult.designScore}
                    issues={analysisResult.issues}
                  />

                  {/* Job Tailoring */}
                  <JobTailoringSection
                    jobDescription={jobDescription}
                    setJobDescription={setJobDescription}
                    onAnalyze={handleJobAnalysis}
                    isAnalyzing={isAnalyzingJob}
                    onUseSample={handleUseSample}
                    tailoringData={tailoringData}
                  />
                </>
              )}
              
              {/* Action Buttons */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button onClick={handleBuildResume} className="w-full">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Build with TalentXcel
                </Button>
                <Button
                  variant="outline"
                  asChild
                  className="w-full border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                >
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `I just scored ${analysisResult.overallScore}/100 on the free TalentXcel ATS Resume Checker! Check your score free: https://talentxcel.in/tools/ats-checker?utm_source=whatsapp&utm_medium=ats_share`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Share on WhatsApp
                  </a>
                </Button>
                <Button variant="outline" onClick={() => window.location.reload()} className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  Check Another Resume
                </Button>
              </div>

              <ViralGrowthShareCard
                userId={user?.id}
                atsScore={analysisResult.overallScore}
                context="ats"
              />

              {!user && (
                <Card className="border-primary/20 bg-white/95 shadow-sm">
                  <CardContent className="p-5">
                    <div className="mb-3">
                      <h3 className="text-sm font-bold text-gray-900">
                        Save Your ATS Score ({analysisResult.overallScore}/100) & Unlock 1-Click Job Matches
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        Sign in free with Google or LinkedIn to save this report and auto-match with verified jobs.
                      </p>
                    </div>
                    <SocialLogin variant="default" />
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Resume Preview */}
            <div className="lg:col-span-1">
              <ResumePreview data={analysisResult.resumeData} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Upload view
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <Helmet>
        <title>Free ATS Resume Checker &amp; Score Analyzer (2026) | TalentXcel</title>
        <meta name="description" content="Check your resume ATS score free in seconds. Get instant keyword matching, section feedback, and 1-click job matches on TalentXcel." />
        <link rel="canonical" href="https://talentxcel.in/tools/ats-checker" />
      </Helmet>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/resume-builder')}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Resume Builder
          </Button>
          
          <div className="flex items-center justify-center gap-3 mb-6">
            <FileCheck className="h-12 w-12 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              TalentXcel Resume Checker
            </h1>
          </div>
          <p className="text-xl text-gray-600 mb-4">
            Get your free SI-powered resume analysis in seconds
          </p>
          <p className="text-gray-500">
            Upload your resume and get detailed feedback on ATS compatibility, content quality, and more
          </p>
        </div>

        {/* Upload Card */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Upload Your Resume</CardTitle>
            <CardDescription>
              PDF & DOCX only. Max 2MB file size.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-colors cursor-pointer"
              onDrop={handleFileDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Drop your resume here or choose a file
              </h3>
              <p className="text-gray-500 mb-4">
                PDF & DOCX formats supported
              </p>
              <Button>
                Choose File
              </Button>
              <input
                id="file-input"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
            
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                🔒 Privacy guaranteed - Your resume is analyzed securely and never stored
              </p>
            </div>
          </CardContent>
        </Card>

        {/* ATS Video Demonstration Card */}
        <div className="mt-10 max-w-2xl mx-auto rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-xl">
          <div className="relative aspect-video bg-black group">
            <video
              src="/videos/txc/ats-demo-2.mp4"
              poster="/videos/txc/thumbnails/ats-demo-2.jpg"
              preload="none"
              controls
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Watch Demo (0:42)
            </div>
          </div>
          <div className="p-4 bg-slate-900 text-white">
            <div className="flex items-center justify-between mb-1">
              <h4 className="text-sm font-bold text-white">
                How Applicant Tracking Systems Read Your Resume
              </h4>
              <span className="text-[11px] text-slate-400 font-mono">1080p HD</span>
            </div>
            <p className="text-xs text-slate-300">
              See why 75% of resumes fail parsing before reaching human recruiters. Check formatting, keywords, and section structure above.
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <FileCheck className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">ATS Compatibility</h3>
            <p className="text-gray-600 text-sm">Check if your resume passes applicant tracking systems</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Sparkles className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">AI-Powered Analysis</h3>
            <p className="text-gray-600 text-sm">Get intelligent suggestions to improve your resume</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Upload className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">Instant Results</h3>
            <p className="text-gray-600 text-sm">Get your detailed report in under 30 seconds</p>
          </div>
        </div>

        {!user && (
          <Card className="mt-10 max-w-2xl mx-auto border-primary/20 bg-white/95 shadow-sm">
            <CardContent className="p-5">
              <div className="mb-3 text-center">
                <h3 className="text-sm font-bold text-gray-900">
                  1-Click Sign In to Save ATS Reports & Get Instant Job Alerts
                </h3>
                <p className="text-xs text-gray-600 mt-0.5">
                  Free forever — continue with Google or LinkedIn in one click.
                </p>
              </div>
              <SocialLogin variant="default" />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ResumeChecker;
