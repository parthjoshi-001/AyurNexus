import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { motion } from 'motion/react';
import { collection, query, where, getCountFromServer, getDocs, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebaseConfig';

interface AnimatedStatCounterProps {
  targetValue: number;
  isLoading: boolean;
}

const AnimatedStatCounter: React.FC<AnimatedStatCounterProps> = ({
  targetValue,
  isLoading,
}) => {
  const [currentVal, setCurrentVal] = useState<number>(0);
  const [hasIntersected, setHasIntersected] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Trigger animation when element intersects viewport
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasIntersected) {
          setHasIntersected(true);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasIntersected]);

  // Count-up animation with 1500ms duration & ease-out timing
  useEffect(() => {
    if (!hasIntersected || isLoading) return;
    if (targetValue <= 0) {
      setCurrentVal(0);
      return;
    }

    const duration = 1500; // Exactly 1500ms
    let startTime: number | null = null;
    let animationFrameId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic curve: slows down naturally as it approaches final number
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const valueNow = Math.floor(easeOut * targetValue);

      setCurrentVal(valueNow);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      } else {
        setCurrentVal(targetValue);
      }
    };

    animationFrameId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [hasIntersected, isLoading, targetValue]);

  // Remove the "+" sign at the end if the real count is below 1,000
  const suffix = targetValue >= 1000 ? '+' : '';

  if (isLoading) {
    return (
      <div ref={containerRef} className="mt-4 flex items-center h-12">
        <div className="h-9 w-28 bg-slate-200/80 animate-pulse rounded-lg" />
      </div>
    );
  }

  return (
    <div 
      ref={containerRef} 
      className="text-4xl sm:text-5xl font-semibold text-[#333333] tracking-tight mt-4"
    >
      {currentVal.toLocaleString()}{suffix}
    </div>
  );
};

export const LandingPage: React.FC = () => {
  const { setActiveTab, cases, doctors } = useApp();
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  // Real-time Firestore state variables bound directly to database collections
  const [totalCases, setTotalCases] = useState<number>(0);
  const [totalDoctors, setTotalDoctors] = useState<number>(0);
  const [isLoadingStats, setIsLoadingStats] = useState<boolean>(true);

  // Real-time Firestore listeners for live database counts
  useEffect(() => {
    let isMounted = true;
    setIsLoadingStats(true);

    let unsubCases: (() => void) | null = null;
    let unsubDoctors: (() => void) | null = null;

    try {
      // Query 1: Live Published Cases Count
      const casesQuery = query(collection(db, 'Cases'), where('status', '==', 'published'));
      unsubCases = onSnapshot(
        casesQuery, 
        (snapshot) => {
          if (isMounted) {
            setTotalCases(snapshot.size);
            setIsLoadingStats(false);
          }
        }, 
        (err) => {
          console.warn('Cases published filter notice, trying collection listener:', err);
          try {
            const casesColl = collection(db, 'Cases');
            unsubCases = onSnapshot(
              casesColl, 
              (snapshot) => {
                if (isMounted) {
                  setTotalCases(snapshot.size);
                  setIsLoadingStats(false);
                }
              },
              (err2) => {
                console.warn('Cases collection listener notice:', err2);
                if (isMounted) {
                  setTotalCases(cases.length || 0);
                  setIsLoadingStats(false);
                }
              }
            );
          } catch (e2) {
            console.warn('Cases collection fallback error:', e2);
            if (isMounted) {
              setTotalCases(cases.length || 0);
              setIsLoadingStats(false);
            }
          }
        }
      );

      // Query 2: Live Verified Doctors Count
      const docQuery = query(collection(db, 'Practitioners'), where('is_verified', '==', true));
      unsubDoctors = onSnapshot(
        docQuery, 
        (snapshot) => {
          if (isMounted) {
            setTotalDoctors(snapshot.size);
            setIsLoadingStats(false);
          }
        }, 
        (err) => {
          console.warn('LandingPage practitioners listener notice, trying collection listener:', err);
          try {
            const docColl = collection(db, 'Practitioners');
            unsubDoctors = onSnapshot(
              docColl,
              (snapshot) => {
                if (isMounted) {
                  setTotalDoctors(snapshot.size);
                  setIsLoadingStats(false);
                }
              },
              (err2) => {
                console.warn('Practitioners collection listener notice:', err2);
                if (isMounted) {
                  setTotalDoctors(doctors.length || 0);
                  setIsLoadingStats(false);
                }
              }
            );
          } catch (e2) {
            console.warn('Practitioners fallback error:', e2);
            if (isMounted) {
              setTotalDoctors(doctors.length || 0);
              setIsLoadingStats(false);
            }
          }
        }
      );
    } catch (e) {
      console.warn('LandingPage onSnapshot setup error:', e);
      setIsLoadingStats(false);
    }

    return () => {
      isMounted = false;
      if (unsubCases) unsubCases();
      if (unsubDoctors) unsubDoctors();
    };
  }, []);

  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.1,
      },
    },
  };

  const heroItemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  const cardItemVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F8F9FA] text-[#333333] flex flex-col justify-center relative overflow-hidden px-6 sm:px-8 lg:px-12 py-16 sm:py-20 transition-colors">
      
      {/* Background Minimal Abstract Vector Curves & Patterns */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-60"
        viewBox="0 0 1440 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Top Left Elliptical Arc */}
        <path
          d="M -200 150 C 200 50, 400 300, 600 100 C 800 -100, 1100 250, 1500 50"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />
        <path
          d="M -100 350 C 300 200, 500 550, 900 200 C 1200 0, 1400 400, 1600 200"
          stroke="#CBD5E1"
          strokeWidth="1.2"
        />
        
        {/* Bottom Sweeping Arc */}
        <path
          d="M -100 700 C 400 850, 800 600, 1200 800 C 1350 880, 1500 750, 1600 700"
          stroke="#CBD5E1"
          strokeWidth="1.5"
        />

        {/* Concentric Circle Accents on Left */}
        <circle cx="100" cy="450" r="350" stroke="#E2E8F0" strokeWidth="1" />
        <circle cx="100" cy="450" r="550" stroke="#E2E8F0" strokeWidth="1" />

        {/* Concentric Circle Accents on Right */}
        <circle cx="1340" cy="450" r="400" stroke="#E2E8F0" strokeWidth="1" />
      </svg>

      {/* Top Right Subtle Dot Grid */}
      <div className="absolute top-16 right-12 z-0 pointer-events-none hidden sm:block opacity-35">
        <div className="grid grid-cols-4 gap-2.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-300" />
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto w-full relative z-10 space-y-16 sm:space-y-20">
        
        {/* Hero Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto space-y-6"
        >
          {/* Main Heading */}
          <motion.h1
            variants={heroItemVariants}
            className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight text-[#333333] leading-[1.12]"
          >
            Verified Clinical Intelligence <br className="hidden sm:inline" />
            for Ayurveda
          </motion.h1>

          {/* Sub-heading */}
          <motion.p
            variants={heroItemVariants}
            className="text-base sm:text-lg text-[#4A4A4A] font-normal leading-relaxed max-w-2xl mx-auto"
          >
            World's largest structured clinical knowledge network powered by verified Ayurvedic practitioners.
          </motion.p>
        </motion.div>

        {/* Interactive Cards Section: 3 Identical Horizontally Aligned Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto"
        >
          {/* Card 1: Cases */}
          <motion.div
            variants={cardItemVariants}
            onMouseEnter={() => setHoveredCard(1)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setActiveTab('search')}
            style={{
              transformStyle: 'preserve-3d',
              perspective: '1000px',
            }}
            animate={{
              y: hoveredCard === 1 ? -12 : 0,
              rotateX: hoveredCard === 1 ? 2.5 : 0,
              rotateY: hoveredCard === 1 ? -2.5 : 0,
              boxShadow: hoveredCard === 1 
                ? '0 25px 45px -12px rgba(0, 0, 0, 0.08), 0 0 1px rgba(0, 0, 0, 0.04)' 
                : '0 4px 20px -4px rgba(0, 0, 0, 0.03), 0 2px 6px -2px rgba(0, 0, 0, 0.02)',
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FFFFFF] rounded-[32px] border border-[#E5E5E5] p-10 flex flex-col justify-between min-h-[290px] cursor-pointer select-none relative overflow-hidden transition-colors"
          >
            <div>
              <span className="text-base font-normal text-[#6C757D] block">
                Cases
              </span>
              <AnimatedStatCounter 
                targetValue={totalCases} 
                isLoading={isLoadingStats} 
              />
            </div>

            {/* Minimal Faded Grey Sparkline Graph */}
            <div className="w-full h-14 relative flex items-end pt-2">
              <svg className="w-full h-full text-slate-300" viewBox="0 0 200 40" fill="none">
                <path
                  d="M 0 35 Q 40 32, 70 28 T 130 18 T 190 6"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="190" cy="6" r="3.5" fill="white" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
          </motion.div>

          {/* Card 2: Verified Doctors */}
          <motion.div
            variants={cardItemVariants}
            onMouseEnter={() => setHoveredCard(2)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setActiveTab('community')}
            style={{
              transformStyle: 'preserve-3d',
              perspective: '1000px',
            }}
            animate={{
              y: hoveredCard === 2 ? -12 : 0,
              rotateX: hoveredCard === 2 ? 2.5 : 0,
              rotateY: hoveredCard === 2 ? -2.5 : 0,
              boxShadow: hoveredCard === 2 
                ? '0 25px 45px -12px rgba(0, 0, 0, 0.08), 0 0 1px rgba(0, 0, 0, 0.04)' 
                : '0 4px 20px -4px rgba(0, 0, 0, 0.03), 0 2px 6px -2px rgba(0, 0, 0, 0.02)',
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FFFFFF] rounded-[32px] border border-[#E5E5E5] p-10 flex flex-col justify-between min-h-[290px] cursor-pointer select-none relative overflow-hidden transition-colors"
          >
            <div>
              <span className="text-base font-normal text-[#6C757D] block">
                Verified Doctors
              </span>
              <AnimatedStatCounter 
                targetValue={totalDoctors} 
                isLoading={isLoadingStats} 
              />
            </div>

            {/* Minimal Faded Grey Wave/Graph Design */}
            <div className="w-full h-14 relative flex items-end pt-2">
              <svg className="w-full h-full text-slate-300" viewBox="0 0 200 40" fill="none">
                <path
                  d="M 0 30 Q 30 18, 60 28 T 120 18 T 180 25 L 190 22"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="190" cy="22" r="3.5" fill="white" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
          </motion.div>

          {/* Card 3: Join the Community */}
          <motion.div
            variants={cardItemVariants}
            onMouseEnter={() => setHoveredCard(3)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setActiveTab('login')}
            style={{
              transformStyle: 'preserve-3d',
              perspective: '1000px',
            }}
            animate={{
              y: hoveredCard === 3 ? -12 : 0,
              rotateX: hoveredCard === 3 ? 2.5 : 0,
              rotateY: hoveredCard === 3 ? -2.5 : 0,
              boxShadow: hoveredCard === 3 
                ? '0 25px 45px -12px rgba(0, 0, 0, 0.08), 0 0 1px rgba(0, 0, 0, 0.04)' 
                : '0 4px 20px -4px rgba(0, 0, 0, 0.03), 0 2px 6px -2px rgba(0, 0, 0, 0.02)',
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#FFFFFF] rounded-[32px] border border-[#E5E5E5] p-10 flex flex-col justify-between min-h-[290px] cursor-pointer select-none relative overflow-hidden transition-colors"
          >
            <div>
              <span className="text-base font-normal text-[#6C757D] block">
                Join the Community
              </span>
            </div>

            {/* Subtle Minimalist Geometric Line Design */}
            <div className="w-full h-28 relative flex items-end pt-2">
              <svg className="w-full h-full text-slate-200" viewBox="0 0 200 80" fill="none">
                <path
                  d="M 30 70 Q 100 65, 180 30"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M 50 75 Q 110 50, 190 20"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <path
                  d="M 80 80 Q 130 55, 170 40"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <circle cx="180" cy="30" r="2.5" fill="currentColor" />
                <circle cx="190" cy="20" r="2" fill="currentColor" />
                <circle cx="170" cy="40" r="2" fill="currentColor" />
                <circle cx="80" cy="60" r="2.5" fill="currentColor" />
              </svg>
            </div>
          </motion.div>
        </motion.div>

      </div>
    </div>
  );
};
