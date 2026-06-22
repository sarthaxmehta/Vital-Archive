"use client";

import { motion, AnimatePresence } from "framer-motion";
import { GoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { 
  Activity, Shield, Zap, Lock, Cloud, LineChart, FileText, Bot, 
  Clock, Share2, FolderOpen, HeartPulse, Microscope, ArrowRight, 
  CheckCircle2, ChevronDown, Check, X
} from "lucide-react";
import axios from "axios";
import { useState } from "react";

export default function LandingPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      const res = await axios.post("http://localhost:8000/api/auth/google", {
        token: credentialResponse.credential,
      });
      if (res.data.status === "success") {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        router.push("/dashboard");
      }
    } catch (err) {
      console.error(err);
      setError("Login failed. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-primary/20 overflow-x-hidden relative">
      
      {/* Background Decorators */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-100/40 rounded-full blur-[120px] -z-10 pointer-events-none translate-x-1/3 -translate-y-1/3" />
      <div className="absolute top-[40%] left-0 w-[600px] h-[600px] bg-purple-100/40 rounded-full blur-[120px] -z-10 pointer-events-none -translate-x-1/2" />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-md border-b border-white/20 shadow-[0_4px_30px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-xl text-white shadow-lg shadow-blue-500/30">
              <Activity size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">VitalArchive</span>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-primary transition-colors">How it Works</a>
            <a href="#security" className="hover:text-primary transition-colors">Security</a>
            <a href="#faq" className="hover:text-primary transition-colors">FAQ</a>
          </div>
          <div className="relative group">
            {/* The Google button is our primary auth */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
            <div className="relative flex items-center justify-center bg-white rounded-full p-1 border border-slate-200 shadow-sm">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google Login Failed")}
                type="standard"
                theme="outline"
                size="medium"
                shape="pill"
                text="signin"
              />
            </div>
          </div>
        </div>
      </nav>

      {/* 1. Hero Section */}
      <section className="relative pt-40 pb-20 px-6 max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-6 border border-blue-100">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            AI-Powered Medical Timeline
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
            Your Complete Health History. <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600">
              One Secure Archive.
            </span>
          </h1>
          <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-lg">
            Store, organize, analyze, and understand your medical records with AI. Upload reports, track health trends, and access everything securely from anywhere.
          </p>
          
          {error && <p className="text-red-500 mb-4 font-medium">{error}</p>}
          
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {/* Main CTA */}
            <div className="relative group w-full sm:w-auto">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl blur opacity-40 group-hover:opacity-75 transition duration-500"></div>
              <div className="relative bg-white rounded-xl overflow-hidden shadow-lg border border-slate-200">
                 <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google Login Failed")}
                  size="large"
                  shape="rectangular"
                  width="250"
                  text="continue_with"
                />
              </div>
            </div>
            
            <button className="flex items-center gap-2 text-slate-600 font-semibold px-6 py-3 hover:text-primary transition-colors">
              Watch Demo <ArrowRight size={18} />
            </button>
          </div>
          
          <div className="mt-8 flex items-center gap-4 text-sm text-slate-500">
            <div className="flex -space-x-2">
              {[1,2,3,4].map(i => (
                <div key={i} className={`w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500 bg-gradient-to-br from-slate-100 to-slate-300`}>
                  {i === 4 ? "+2k" : ""}
                </div>
              ))}
            </div>
            <p>Trusted by 2,000+ early users</p>
          </div>
        </motion.div>

        {/* Hero Visuals */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative lg:h-[600px] flex items-center justify-center"
        >
          {/* Main Dashboard Mockup */}
          <div className="glass-card w-full max-w-lg aspect-square md:aspect-[4/3] rounded-3xl p-6 relative z-10 shadow-2xl border-white/60 bg-white/40">
            <div className="w-full h-full bg-slate-50 rounded-xl shadow-inner border border-slate-200 overflow-hidden flex flex-col">
              {/* Fake header */}
              <div className="h-12 border-b border-slate-200 flex items-center px-4 gap-2 bg-white">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <div className="ml-4 w-1/3 h-4 bg-slate-100 rounded-full"></div>
              </div>
              {/* Fake content */}
              <div className="flex-1 p-6 grid grid-cols-2 gap-4">
                <div className="col-span-2 h-32 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100 flex items-center justify-center">
                   <LineChart size={48} className="text-blue-300" />
                </div>
                <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-100 p-4">
                  <div className="w-1/2 h-3 bg-slate-200 rounded-full mb-3"></div>
                  <div className="w-full h-8 bg-green-50 rounded-lg"></div>
                </div>
                <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-100 p-4">
                  <div className="w-1/2 h-3 bg-slate-200 rounded-full mb-3"></div>
                  <div className="w-full h-8 bg-blue-50 rounded-lg"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Cards */}
          <motion.div 
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-12 top-20 glass-card p-4 rounded-2xl shadow-xl flex items-center gap-3 z-20 bg-white/80"
          >
            <div className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Hemoglobin Stable</p>
              <p className="text-xs text-slate-500">Normal range 13.5-17.5</p>
            </div>
          </motion.div>

          <motion.div 
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -right-8 bottom-32 glass-card p-4 rounded-2xl shadow-xl flex items-center gap-3 z-20 bg-white/80"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <LineChart size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Cholesterol ↓ 12%</p>
              <p className="text-xs text-slate-500">Improving trend detected</p>
            </div>
          </motion.div>

        </motion.div>
      </section>

      {/* 2. Trust Bar */}
      <section className="border-y border-slate-200 bg-white/50 backdrop-blur-sm py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center md:justify-between items-center gap-8 opacity-70">
          <TrustItem icon={<Lock size={20} />} text="HIPAA-grade Security" />
          <TrustItem icon={<LineChart size={20} />} text="Trend Analysis" />
          <TrustItem icon={<FileText size={20} />} text="Unlimited Reports" />
          <TrustItem icon={<Bot size={20} />} text="AI Assistant" />
          <TrustItem icon={<Cloud size={20} />} text="Cloud Sync" />
        </div>
      </section>

      {/* 3. Problem & Solution Section */}
      <section className="py-32 px-6 max-w-5xl mx-auto text-center" id="how-it-works">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.2 } }
          }}
        >
          <motion.h2 variants={{ hidden: {opacity: 0}, visible: {opacity: 1} }} className="text-3xl md:text-5xl font-bold mb-6 text-slate-800">
            Healthcare today is fragmented.
          </motion.h2>
          <motion.p variants={{ hidden: {opacity: 0}, visible: {opacity: 1} }} className="text-lg text-slate-600 max-w-2xl mx-auto mb-16">
            Medical records are scattered across hospitals, labs, emails, and paper files. Finding the right report when you need it is frustrating and dangerous.
          </motion.p>

          {/* Flow Diagram */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-20">
            <FlowBox icon={<FolderOpen />} text="Paper Files" error />
            <ArrowRight className="hidden md:block text-slate-300" />
            <FlowBox icon={<Activity />} text="Different Labs" error />
            <ArrowRight className="hidden md:block text-slate-300" />
            <FlowBox icon={<FileText />} text="Lost Emails" error />
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-blue-50/50 -z-10 rounded-3xl"></div>
            <motion.h2 variants={{ hidden: {opacity: 0}, visible: {opacity: 1} }} className="text-4xl md:text-5xl font-bold mb-6 text-slate-800">
              Meet <span className="text-primary">VitalArchive</span>
            </motion.h2>
            <motion.p variants={{ hidden: {opacity: 0}, visible: {opacity: 1} }} className="text-xl text-slate-600 max-w-3xl mx-auto">
              VitalArchive automatically organizes every report into one searchable timeline so your complete health history is always available.
            </motion.p>
          </div>
        </motion.div>
      </section>

      {/* 4. Core Features Grid */}
      <section className="py-20 px-6 bg-white" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-slate-800 mb-6">Everything you need to understand your health.</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Powered by advanced AI to decipher complex medical jargon and present it beautifully.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Bot />} title="AI Report Analysis" 
              desc="Upload a blood report and our AI explains abnormal values, trends, and possible concerns without medical jargon."
              color="blue"
            />
            <FeatureCard 
              icon={<Zap />} title="Smart OCR Extraction" 
              desc="Automatically extracts CBC, Lipid Profiles, Vitamins, and more from messy PDFs into structured, queryable data."
              color="indigo"
            />
            <FeatureCard 
              icon={<Clock />} title="Health Timeline" 
              desc="View every report chronologically. Track changes over months and years effortlessly in one single view."
              color="purple"
            />
            <FeatureCard 
              icon={<LineChart />} title="Interactive Trend Graphs" 
              desc="See how your Cholesterol, Hemoglobin, Blood Sugar, and Liver enzymes change through interactive charts."
              color="pink"
            />
            <FeatureCard 
              icon={<Shield />} title="Secure Medical Vault" 
              desc="Store Prescriptions, X-rays, MRI, CT Scans, Bills, Insurance, and Vaccinations with end-to-end encryption."
              color="emerald"
            />
            <FeatureCard 
              icon={<Share2 />} title="Doctor Sharing" 
              desc="Generate summarized views and share selected reports securely with your doctor with a single click."
              color="orange"
            />
          </div>
        </div>
      </section>

      {/* 5. How It Works (3 Steps) */}
      <section className="py-32 px-6 bg-slate-900 text-white relative overflow-hidden">
        {/* Glow effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[400px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-20">How It Works</h2>
          
          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            
            <StepCard number="1" title="Upload Reports" desc="Simply drag and drop your PDFs or images of medical reports." icon={<UploadIcon />} />
            <StepCard number="2" title="AI Extracts Data" desc="Gemini AI and Sentence Transformers parse and normalize clinical terms." icon={<Bot />} />
            <StepCard number="3" title="Track & Understand" desc="View your health score, timelines, and personalized insights instantly." icon={<HeartPulse />} />
          </div>
        </div>
      </section>

      {/* 6. Comparison Table */}
      <section className="py-24 px-6 bg-white max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-800">Why VitalArchive?</h2>
        </div>
        
        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-2 md:grid-cols-3 border-b border-slate-100 bg-slate-50 p-6">
            <div className="hidden md:block font-semibold text-slate-500">Feature</div>
            <div className="font-bold text-slate-600 text-center">Traditional Way</div>
            <div className="font-bold text-primary text-center text-lg">VitalArchive</div>
          </div>
          <CompareRow feature="Storage" old="Paper files & scattered emails" new="One digital, secure archive" />
          <CompareRow feature="Retrieval" old="Manual frantic searching" new="Instant smart search" />
          <CompareRow feature="Comparison" old="Hard to compare side-by-side" new="Automatic AI comparisons" />
          <CompareRow feature="Insights" old="None, just raw numbers" new="Interactive trend graphs" />
          <CompareRow feature="Understanding" old="Confusing medical jargon" new="Simple, plain English explanations" />
          <CompareRow feature="Security" old="Risk of physical loss or damage" new="Secure, encrypted cloud backup" />
        </div>
      </section>

      {/* 7. Security Section */}
      <section className="py-24 px-6 bg-slate-50" id="security">
        <div className="max-w-4xl mx-auto text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Shield size={32} />
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-800 mb-6">Bank-grade Security for Your Health Data</h2>
          <p className="text-lg text-slate-600 mb-12">We believe your health data belongs to you. Period. We use end-to-end encryption and secure cloud storage. You control who sees your data, and you can delete it permanently at any time.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm font-medium text-slate-700">
            <div className="flex flex-col items-center gap-2"><CheckCircle2 className="text-emerald-500"/> Privacy First</div>
            <div className="flex flex-col items-center gap-2"><CheckCircle2 className="text-emerald-500"/> Role-based Sharing</div>
            <div className="flex flex-col items-center gap-2"><CheckCircle2 className="text-emerald-500"/> Encrypted Storage</div>
            <div className="flex flex-col items-center gap-2"><CheckCircle2 className="text-emerald-500"/> Delete Anytime</div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials */}
      <section className="py-24 px-6 bg-white max-w-7xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-bold text-slate-800 text-center mb-16">Loved by Patients & Doctors</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Testimonial text="Finally all my blood reports are in one place. I don't have to carry a massive folder to my doctor anymore." author="Sarah J." role="Patient" />
          <Testimonial text="My doctor absolutely loved the trend graphs. It made our 15-minute consultation incredibly productive." author="Michael T." role="Chronic Care Patient" />
          <Testimonial text="Saved me hours before my annual checkup. The AI summarized years of reports perfectly." author="Elena R." role="Biohacker" />
        </div>
      </section>

      {/* 9. FAQ Section */}
      <section className="py-24 px-6 bg-slate-50" id="faq">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-800 text-center mb-16">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <FAQItem q="Can I upload PDFs?" a="Yes! You can upload PDF reports directly from any lab. Our AI uses OCR to read the text and structure the data automatically." />
            <FAQItem q="Is my data encrypted?" a="Absolutely. All your data is encrypted at rest and in transit. Your privacy and security are our highest priorities." />
            <FAQItem q="Does AI diagnose diseases?" a="No. VitalArchive is a tool for organization and insight, not a replacement for a doctor. We explain your data, but we do not provide medical diagnoses." />
            <FAQItem q="Can I export my reports?" a="Yes, you own your data. You can export all your normalized data into a CSV file at any time from your dashboard." />
          </div>
        </div>
      </section>

      {/* 10. Final CTA */}
      <section className="py-32 px-6 relative overflow-hidden bg-primary text-white text-center">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
        <div className="max-w-3xl mx-auto relative z-10">
          <h2 className="text-4xl md:text-6xl font-bold mb-8">Start Building Your Health Timeline Today.</h2>
          <p className="text-xl text-blue-100 mb-12">Join thousands of users taking control of their health data with AI.</p>
          <div className="flex justify-center">
             <div className="bg-white rounded-xl p-1 shadow-2xl scale-110">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google Login Failed")}
                  size="large"
                  shape="rectangular"
                  width="250"
                  text="signup_with"
                />
             </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6 border-t border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 text-white mb-6">
              <Activity size={20} /> <span className="font-bold">VitalArchive</span>
            </div>
            <p className="text-sm">Your complete health history, intelligently organized.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 text-sm text-center md:text-left flex flex-col md:flex-row justify-between items-center">
          <p>© 2026 VitalArchive. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            {/* Social Icons Placeholder */}
            <div className="w-8 h-8 rounded-full bg-slate-800 hover:bg-primary transition-colors cursor-pointer"></div>
            <div className="w-8 h-8 rounded-full bg-slate-800 hover:bg-primary transition-colors cursor-pointer"></div>
            <div className="w-8 h-8 rounded-full bg-slate-800 hover:bg-primary transition-colors cursor-pointer"></div>
          </div>
        </div>
      </footer>
    </main>
  );
}

// Sub-components

function TrustItem({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-2 text-slate-600 font-medium">
      <div className="text-slate-400">{icon}</div>
      <span>{text}</span>
    </div>
  );
}

function FlowBox({ icon, text, error = false }: { icon: React.ReactNode, text: string, error?: boolean }) {
  return (
    <div className={`p-6 rounded-2xl border ${error ? 'bg-red-50/50 border-red-100 text-red-600' : 'bg-slate-50 border-slate-200 text-slate-600'} flex flex-col items-center justify-center gap-3 w-40 h-40`}>
      {icon}
      <span className="font-semibold text-sm text-center">{text}</span>
      {error && <X className="absolute opacity-20 w-20 h-20" />}
    </div>
  );
}

function FeatureCard({ icon, title, desc, color }: { icon: React.ReactNode, title: string, desc: string, color: string }) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
    pink: "bg-pink-50 text-pink-600 border-pink-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    orange: "bg-orange-50 text-orange-600 border-orange-100",
  };

  return (
    <div className="p-8 rounded-3xl border border-slate-100 bg-white shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border ${colorMap[color]}`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-800 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}

function StepCard({ number, title, desc, icon }: { number: string, title: string, desc: string, icon: React.ReactNode }) {
  return (
    <div className="relative flex flex-col items-center">
      <div className="w-20 h-20 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center mb-6 relative z-10 text-primary shadow-[0_0_30px_rgba(59,130,246,0.3)]">
        {icon}
        <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm border-4 border-slate-900">
          {number}
        </div>
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-slate-400 max-w-xs">{desc}</p>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  );
}

function CompareRow({ feature, old, new: newValue }: { feature: string, old: string, new: string }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 border-b border-slate-100 p-6 items-center hover:bg-slate-50 transition-colors">
      <div className="hidden md:block font-medium text-slate-700">{feature}</div>
      <div className="flex items-center justify-center gap-2 text-slate-500 text-center"><X size={16} className="text-red-400 flex-shrink-0" /> <span className="text-sm">{old}</span></div>
      <div className="flex items-center justify-center gap-2 font-semibold text-slate-800 text-center"><Check size={16} className="text-emerald-500 flex-shrink-0" /> <span className="text-sm">{newValue}</span></div>
    </div>
  );
}

function Testimonial({ text, author, role }: { text: string, author: string, role: string }) {
  return (
    <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
      <div className="mb-6">
        {[1,2,3,4,5].map(i => <span key={i} className="text-yellow-400">★</span>)}
      </div>
      <p className="text-slate-700 italic mb-8 flex-1">"{text}"</p>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center text-white font-bold">
          {author.charAt(0)}
        </div>
        <div>
          <h4 className="font-bold text-slate-800">{author}</h4>
          <p className="text-sm text-slate-500">{role}</p>
        </div>
      </div>
    </div>
  );
}

function FAQItem({ q, a }: { q: string, a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden transition-all duration-300">
      <button 
        className="w-full text-left p-6 flex justify-between items-center font-semibold text-slate-800 hover:text-primary focus:outline-none"
        onClick={() => setOpen(!open)}
      >
        {q}
        <ChevronDown className={`transform transition-transform duration-300 ${open ? 'rotate-180 text-primary' : 'text-slate-400'}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 pt-0 text-slate-600 border-t border-slate-100 mt-2">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
