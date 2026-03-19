import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Terminal, ChevronDown } from 'lucide-react';
import { useContent } from './hooks/useContent';
import type { Award, Stat, Project, GalleryItem, Skill } from './types/content';

// 全局括号光标组件
const BracketCursor = () => {
  const bracketLeftRef = useRef<HTMLDivElement>(null);
  const bracketRightRef = useRef<HTMLDivElement>(null);
  const cursorCenterRef = useRef<HTMLDivElement>(null);

  const mousePos = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0 });
  const cursorPos = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0 });
  const animationRef = useRef<number>();
  const isLocked = useRef(false);

  useEffect(() => {
    const animate = () => {
      cursorPos.current.x += (mousePos.current.x - cursorPos.current.x) * 0.2;
      cursorPos.current.y += (mousePos.current.y - cursorPos.current.y) * 0.2;

      if (bracketLeftRef.current && bracketRightRef.current) {
        bracketLeftRef.current.style.left = `${cursorPos.current.x}px`;
        bracketLeftRef.current.style.top = `${cursorPos.current.y}px`;
        bracketRightRef.current.style.left = `${cursorPos.current.x}px`;
        bracketRightRef.current.style.top = `${cursorPos.current.y}px`;
      }
      animationRef.current = requestAnimationFrame(animate);
    };
    animationRef.current = requestAnimationFrame(animate);

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      if (cursorCenterRef.current) {
        cursorCenterRef.current.style.left = `${e.clientX}px`;
        cursorCenterRef.current.style.top = `${e.clientY}px`;
      }
    };

    const handleLock = () => {
      isLocked.current = true;
      if (bracketLeftRef.current && bracketRightRef.current) {
        bracketLeftRef.current.style.transform = 'translateY(-50%) translateX(10px)';
        bracketRightRef.current.style.transform = 'translateY(-50%) translateX(-10px)';
        bracketLeftRef.current.classList.add('text-white', 'scale-110');
        bracketRightRef.current.classList.add('text-white', 'scale-110');
      }
      if (cursorCenterRef.current) cursorCenterRef.current.style.opacity = '0';
    };

    const handleUnlock = () => {
      isLocked.current = false;
      if (bracketLeftRef.current && bracketRightRef.current) {
        bracketLeftRef.current.style.transform = 'translateY(-50%)';
        bracketRightRef.current.style.transform = 'translateY(-50%)';
        bracketLeftRef.current.classList.remove('text-white', 'scale-110');
        bracketRightRef.current.classList.remove('text-white', 'scale-110');
      }
      if (cursorCenterRef.current) cursorCenterRef.current.style.opacity = '1';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('cursor-lock', handleLock);
    window.addEventListener('cursor-unlock', handleUnlock);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('cursor-lock', handleLock);
      window.removeEventListener('cursor-unlock', handleUnlock);
    };
  }, []);

  return (
    <>
      <div
        ref={bracketLeftRef}
        className="fixed top-0 left-0 font-mono text-2xl font-light pointer-events-none z-[9999] -translate-y-1/2 transition-all duration-200 ease-out text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
        style={{ marginLeft: '-20px' }}
      >[</div>
      <div
        ref={bracketRightRef}
        className="fixed top-0 left-0 font-mono text-2xl font-light pointer-events-none z-[9999] -translate-y-1/2 transition-all duration-200 ease-out text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
        style={{ marginLeft: '10px' }}
      >]</div>
      <div
        ref={cursorCenterRef}
        className="fixed top-0 left-0 w-1 h-1 bg-white rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200"
      />
    </>
  );
};

// 锁定光标的辅助函数
const lockCursor = () => window.dispatchEvent(new Event('cursor-lock'));
const unlockCursor = () => window.dispatchEvent(new Event('cursor-unlock'));

// 平滑滚动 Hook
const useSmoothScroll = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isScrolling = useRef(false);

  const scrollToSection = useCallback((direction: 'up' | 'down') => {
    if (isScrolling.current || !containerRef.current) return;

    const sections = containerRef.current.querySelectorAll('.snap-section');
    const scrollTop = containerRef.current.scrollTop;
    const sectionHeight = window.innerHeight;

    let currentSection = Math.round(scrollTop / sectionHeight);
    if (direction === 'down') {
      currentSection = Math.min(currentSection + 1, sections.length - 1);
    } else {
      currentSection = Math.max(currentSection - 1, 0);
    }

    isScrolling.current = true;
    containerRef.current.scrollTo({
      top: currentSection * sectionHeight,
      behavior: 'smooth'
    });

    setTimeout(() => {
      isScrolling.current = false;
    }, 800);
  }, []);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0) {
        scrollToSection('down');
      } else {
        scrollToSection('up');
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
    }

    return () => {
      if (container) {
        container.removeEventListener('wheel', handleWheel);
      }
    };
  }, [scrollToSection]);

  return containerRef;
};

const Typewriter = ({ text }: { text: string }) => {
  const [displayedText, setDisplayedText] = useState('');

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 50);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <div className="p-5 bg-gray-900/40 border-l-4 border-cyan-500 font-mono text-gray-300 text-sm md:text-lg backdrop-blur-sm inline-block">
      <span>{displayedText}</span>
      <span className="inline-block w-2 h-5 bg-cyan-400 ml-1 align-middle cursor-blink"></span>
    </div>
  );
};

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 py-6 bg-gradient-to-b from-[#030712] to-transparent backdrop-blur-sm">
      <div className="w-full px-6 md:px-12 lg:px-20 flex justify-between items-center">
        <a href="#" className="font-mono text-xl font-bold text-cyan-400 flex items-center gap-2">
          <span className="animate-pulse">&gt;</span> GUO.DEV
        </a>
        <ul className="hidden md:flex gap-8 font-mono text-sm text-gray-400">
          <li><a href="#articles" className="hover:text-cyan-400 transition-colors relative group">文章<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all group-hover:w-full"></span></a></li>
          <li><a href="#teaching" className="hover:text-cyan-400 transition-colors relative group">教学<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all group-hover:w-full"></span></a></li>
          <li><a href="#evidence" className="hover:text-cyan-400 transition-colors relative group">案例<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all group-hover:w-full"></span></a></li>
          <li><a href="#contact" className="hover:text-cyan-400 transition-colors relative group">联系<span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-cyan-400 transition-all group-hover:w-full"></span></a></li>
        </ul>
      </div>
    </nav>
  );
};

// 代码雨组件
const CodeRain = () => {
  const columns = 15;
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]()<>/;:=';

  return (
    <div className="code-rain">
      {Array.from({ length: columns }).map((_, i) => (
        <div
          key={i}
          className="code-rain-column"
          style={{
            left: `${(i + 1) * (100 / (columns + 1))}%`,
            animationDuration: `${8 + Math.random() * 10}s`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        >
          {Array.from({ length: 20 }).map((_, j) => (
            <span key={j}>{chars[Math.floor(Math.random() * chars.length)]}</span>
          ))}
        </div>
      ))}
    </div>
  );
};

// 终端组件
const CodeTerminal = () => {
  return (
    <div className="w-full max-w-md mx-auto lg:mx-0 backdrop-blur-sm bg-[#0a0f1a]/80 border border-cyan-500/20 rounded-xl overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.1)]">
      <div className="flex items-center justify-between px-4 py-3 bg-[#0d1321] border-b border-cyan-500/10">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
        </div>
        <span className="text-cyan-400/60 text-xs font-mono tracking-wider">~/life/README.md</span>
        <div className="w-16"></div>
      </div>
      <div className="p-6 font-mono text-sm leading-relaxed">
        <div className="text-cyan-400 mb-4">
          <span className="text-gray-500">$</span> cat about_me.json
        </div>
        <div className="space-y-1 text-gray-300">
          <div><span className="text-purple-400">"coffee"</span>: <span className="text-green-400">"☕ 每日续命神器"</span>,</div>
          <div><span className="text-purple-400">"status"</span>: <span className="text-green-400">"🐛 写bug & 教学生找bug"</span>,</div>
          <div><span className="text-purple-400">"mood"</span>: <span className="text-yellow-400">"🎯 今天也是充满希望的一天"</span>,</div>
          <div><span className="text-purple-400">"hobby"</span>: <span className="text-green-400">"🎮 游戏 / 📚 折腾 / 🛠️ 焊板子"</span>,</div>
          <div><span className="text-purple-400">"superpower"</span>: <span className="text-green-400">"✨ 把复杂问题讲简单"</span>,</div>
        </div>
        <div className="mt-5 pt-4 border-t border-gray-700/50">
          <div className="text-cyan-400 mb-2">
            <span className="text-gray-500">$</span> ./daily_routine.sh
          </div>
          <div className="text-gray-400 space-y-1">
            <div><span className="text-cyan-500">→</span> 8:00  ⏰ 被闹钟打败</div>
            <div><span className="text-cyan-500">→</span> 9:00  🏫 开启"老师模式"</div>
            <div><span className="text-cyan-500">→</span> 18:00 💻 切换"创客模式"</div>
            <div><span className="text-cyan-500">→</span> 23:00 🌙 再写亿行代码就睡</div>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-gray-700/50">
          <div className="text-cyan-400">
            <span className="text-gray-500">$</span> <span className="animate-pulse">|</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Hero = () => {
  return (
    <section id="about" className="snap-section bg-hero relative h-screen flex flex-col justify-center px-6 md:px-12 lg:px-20 border-b border-gray-800/50 overflow-hidden">
      <CodeRain />
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-12 xl:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20, mass: 1 }}
            className="w-full lg:flex-[1.15] lg:-ml-8 xl:-ml-10"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
              className="flex items-center space-x-4 mb-8"
            >
              <span className="px-3 py-1 bg-gray-800/80 border border-gray-700 text-cyan-400 font-mono text-xs rounded-sm tracking-widest">
                STATUS: ONLINE
              </span>
              <span className="text-gray-500 font-mono text-sm flex items-center">
                <Terminal className="w-4 h-4 mr-2" />
                root@educator:~
              </span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 80 }}
              className="text-6xl md:text-9xl font-bold tracking-tighter mb-4"
            >
              Hi, I'm <br /><span className="gradient-text">GUO.DEV</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, type: "spring", stiffness: 100 }}
              className="text-2xl md:text-4xl text-gray-400 font-light mb-10 tracking-tight"
            >
              中学信息技术教师 <span className="mx-4 text-gray-700">/</span> 创客教育布道者
            </motion.p>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 120 }}
            >
              <Typewriter text="console.log('Building the future, one student at a time.');" />
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 80, rotateY: -10 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ delay: 0.4, type: "spring", stiffness: 60, damping: 20 }}
            className="w-full lg:flex-[0.85] lg:max-w-[520px] lg:translate-x-8 xl:translate-x-18"
          >
            <CodeTerminal />
          </motion.div>
        </div>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10"
        >
          <ChevronDown className="text-gray-600 w-8 h-8" />
        </motion.div>
      </div>
    </section>
  );
};

// 技能矩阵组件 - 使用动态数据
const Skills = () => {
  const cardsRef = useRef<HTMLDivElement>(null);
  const { data: skillsData } = useContent<Skill>('skills');
  const skillCards = skillsData?.items || [];

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardsRef.current) return;
    const cards = cardsRef.current.querySelectorAll('.magic-card');
    cards.forEach((card) => {
      const rect = (card as HTMLElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      (card as HTMLElement).style.setProperty('--mouse-x', `${x}px`);
      (card as HTMLElement).style.setProperty('--mouse-y', `${y}px`);
    });
  };

  return (
    <section
      id="teaching"
      onMouseMove={handleMouseMove}
      className="snap-section relative min-h-screen flex items-center py-16 md:py-24 px-6 md:px-12 lg:px-20 overflow-hidden bg-[#030712]"
    >
      <div className="absolute inset-0 z-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(to right, rgba(34, 211, 238, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.04) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
        maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 10%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 10%, transparent 100%)'
      }} />
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-cyan-700/10 rounded-full blur-[120px] mix-blend-screen animate-blob z-0 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-700/10 rounded-full blur-[120px] mix-blend-screen animate-blob animation-delay-4000 z-0 pointer-events-none" />

      <div className="w-full max-w-6xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 md:mb-14 md:flex justify-between items-end border-b border-gray-800/60 pb-6 md:pb-8"
        >
          <div>
            <span className="text-sm text-cyan-400 uppercase tracking-[0.2em] mb-3 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
              </svg>
              &lt;Technical Arsenal /&gt;
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight text-white">技能矩阵</h2>
          </div>
          <div className="mt-4 md:mt-0 p-3 md:p-4 rounded-lg bg-gray-900/50 border border-gray-800/80 max-w-md backdrop-blur-sm">
            <p className="text-gray-400 text-xs leading-relaxed font-mono">
              <span className="text-cyan-500">/*</span><br />
              &nbsp;* Constantly evolving toolset to solve<br />
              &nbsp;* complex problems and build innovative<br />
              &nbsp;* educational experiences.<br />
              <span className="text-cyan-500">*/</span>
            </p>
          </div>
        </motion.div>

        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6 group">
          {skillCards.map((card, idx) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, type: "spring", stiffness: 80 }}
              onMouseEnter={lockCursor}
              onMouseLeave={unlockCursor}
              className="magic-card p-[1px] rounded-3xl bg-gray-800/40 relative"
              style={{ '--glow-color': card.glowColor } as React.CSSProperties}
            >
              <div
                className="glow-border absolute inset-0 z-0 opacity-0 rounded-3xl"
                style={{ background: `radial-gradient(600px circle at var(--mouse-x, 0) var(--mouse-y, 0), rgba(${card.glowColor}, 0.5), transparent 40%)` }}
              />
              <div className="relative z-10 bg-[#0a0f1a] h-full rounded-[calc(1.5rem-1px)] p-6 md:p-8 overflow-hidden flex flex-col">
                <div
                  className="glow-bg absolute inset-0 z-0 opacity-0 rounded-[calc(1.5rem-1px)] transition-opacity duration-300"
                  style={{ background: `radial-gradient(500px circle at var(--mouse-x, 0) var(--mouse-y, 0), rgba(${card.glowColor}, 0.1), transparent 40%)` }}
                />
                <svg
                  className="bg-icon absolute -top-4 -right-4 w-32 h-32 md:w-40 md:h-40 opacity-5 rotate-12 transition-all duration-700 ease-out z-0"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1"
                  dangerouslySetInnerHTML={{ __html: card.icon }}
                />
                <div className="relative z-10 flex-grow">
                  <h3 className="text-lg md:text-2xl font-bold mb-1.5 md:mb-2 tracking-tight">{card.title}</h3>
                  <p className="text-gray-500 text-xs md:text-sm mb-5 md:mb-8 font-medium">{card.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {card.skills.map((skill) => (
                      <span key={skill} className="tech-pill px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg text-xs md:text-sm font-mono tracking-wide transition-all duration-300"
                        style={{ backgroundColor: 'rgba(17, 24, 39, 0.8)', border: '1px solid rgba(55, 65, 81, 0.6)', color: 'rgba(156, 163, 175, 1)' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// 获奖展示组件 - 使用动态数据
const Awards = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const { data: awardsData } = useContent<Award>('awards');
  const { data: statsData } = useContent<Stat>('stats');
  const awards = awardsData?.items || [];
  const stats = statsData?.items || [];
  const awardTopOffsetPercent = 7;

  const getLevelStyle = (level: string) => {
    switch (level) {
      case 'platinum':
        return { border: 'border-cyan-400/30', hoverBorder: 'group-hover:border-cyan-400/80', glow: 'shadow-[0_0_15px_rgba(34,211,238,0.15)]', hoverGlow: 'group-hover:shadow-[0_0_30px_rgba(34,211,238,0.4)]', text: 'text-cyan-300', badge: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50' };
      case 'gold':
        return { border: 'border-amber-400/30', hoverBorder: 'group-hover:border-amber-400/80', glow: 'shadow-[0_0_15px_rgba(251,191,36,0.15)]', hoverGlow: 'group-hover:shadow-[0_0_30px_rgba(251,191,36,0.4)]', text: 'text-amber-300', badge: 'bg-amber-500/20 text-amber-400 border-amber-500/50' };
      case 'bronze':
        return { border: 'border-orange-400/30', hoverBorder: 'group-hover:border-orange-400/80', glow: 'shadow-[0_0_15px_rgba(251,146,60,0.15)]', hoverGlow: 'group-hover:shadow-[0_0_30px_rgba(251,146,60,0.4)]', text: 'text-orange-300', badge: 'bg-orange-500/20 text-orange-400 border-orange-500/50' };
      default:
        return { border: 'border-gray-400/30', hoverBorder: 'group-hover:border-gray-300/80', glow: 'shadow-[0_0_15px_rgba(156,163,175,0.1)]', hoverGlow: 'group-hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]', text: 'text-gray-200', badge: 'bg-gray-500/20 text-gray-300 border-gray-400/50' };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!sectionRef.current || !spotlightRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spotlightRef.current.style.background = `radial-gradient(800px circle at ${x}px ${y}px, rgba(255, 255, 255, 0.06), transparent 40%)`;
  };

  return (
    <section id="awards" ref={sectionRef} onMouseMove={handleMouseMove} className="snap-section bg-awards relative h-screen flex items-stretch px-6 md:px-12 lg:px-20 overflow-hidden group/section">
      <div className="absolute inset-0 bg-grid pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px]" />
      </div>
      <div ref={spotlightRef} className="absolute inset-0 pointer-events-none spotlight opacity-0 group-hover/section:opacity-100 z-0" />

      <div className="w-full max-w-7xl mx-auto relative z-10 flex h-full flex-col pt-16 md:pt-20 pb-8 md:pb-10">
        <motion.div initial={{ opacity: 0, y: -20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-8">
          <span className="text-sm text-cyan-400 uppercase tracking-[0.2em] mb-2 block drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]">&lt;Achievements /&gt;</span>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight">荣誉墙</h2>
        </motion.div>

        <div className="awards-cards relative flex-1 min-h-[340px] md:min-h-[420px] lg:min-h-[460px] mb-6 md:mb-8">
          <div className="pointer-events-none absolute inset-x-0 top-3 hidden md:flex items-center z-20">
            <div className="w-1/2 pr-6">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-400/70 to-cyan-400/20" />
                <span className="font-mono text-[11px] tracking-[0.22em] text-cyan-300/90">个人荣誉</span>
              </div>
            </div>
            <div className="w-1/2 pl-6">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.22em] text-violet-300/90">指导学生</span>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent via-violet-400/70 to-violet-400/20" />
              </div>
            </div>
          </div>
          <div className="pointer-events-none absolute top-12 bottom-2 left-1/2 -translate-x-1/2 hidden md:block w-px bg-gradient-to-b from-transparent via-gray-600/70 to-transparent z-10" />
          {awards.map((award, index) => {
            const style = getLevelStyle(award.level);
            return (
              <motion.div
                key={award.id}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, type: "spring", stiffness: 100 }}
                onMouseEnter={lockCursor}
                onMouseLeave={unlockCursor}
                className={`award-item absolute animate-float ${award.delay} group cursor-default`}
                style={{
                  ...award.pos,
                  top: `calc(${award.pos?.top ?? '0%'} + ${awardTopOffsetPercent}%)`
                }}
              >
                <div className={`award-card w-fit max-w-[170px] sm:max-w-[185px] md:max-w-[205px] lg:max-w-[230px] relative px-4 py-2.5 rounded-xl backdrop-blur-md bg-gray-900/60 border ${style.border} ${style.glow} transition-all duration-300 group-hover:bg-gray-800/90 ${style.hoverGlow} ${style.hoverBorder}`}>
                  <span className={`absolute -top-3 -right-3 px-2 py-1 text-[10px] rounded ${style.badge} border shadow-[0_0_10px_rgba(34,211,238,0.2)]`}>{award.rank}</span>
                  <span title={award.title} className={`award-title ${style.text} block text-[11px] md:text-sm leading-snug font-medium whitespace-nowrap overflow-hidden text-ellipsis`}>{award.title}</span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mt-auto pt-10 md:pt-14 flex flex-wrap justify-center gap-4 md:gap-8 backdrop-blur-sm bg-gray-900/30 py-6 md:py-8 rounded-2xl border border-gray-800/50 shadow-2xl">
          {stats.map((stat, index) => (
            <div key={stat.id} className="flex items-center">
              {index > 0 && <div className="w-px bg-gradient-to-b from-transparent via-gray-700 to-transparent hidden md:block mx-4" />}
              <div className="px-4 md:px-6 text-center">
                <div className={`text-2xl md:text-4xl font-bold text-${stat.color}-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]`}>{stat.value}</div>
                <div className="text-xs text-gray-400 uppercase tracking-widest mt-1">{stat.label}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// 交互式照片墙组件 - 使用动态数据
const Gallery = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const globalIndex = useRef(0);
  const zIndexCounter = useRef(10);
  const { data: galleryData } = useContent<GalleryItem>('gallery');
  const imagesData = galleryData?.items || [];
  const [loadedCount, setLoadedCount] = useState(0);
  const [isPreloaded, setIsPreloaded] = useState(false);

  // 图片预加载
  useEffect(() => {
    if (imagesData.length === 0) return;

    let loaded = 0;
    const total = imagesData.length;

    const preloadImages = imagesData.map((item) => {
      return new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          loaded++;
          setLoadedCount(loaded);
          resolve();
        };
        img.onerror = () => {
          loaded++;
          setLoadedCount(loaded);
          resolve();
        };
        img.src = item.src;
      });
    });

    Promise.all(preloadImages).then(() => {
      setIsPreloaded(true);
    });
  }, [imagesData]);

  const spawnImage = (x: number, y: number) => {
    if (!trackRef.current || imagesData.length === 0) return;
    const data = imagesData[globalIndex.current % imagesData.length];
    globalIndex.current++;
    zIndexCounter.current++;
    const randomRotation = Math.random() * 30 - 15;
    const imgContainer = document.createElement('div');
    imgContainer.className = 'trail-image w-[45vw] md:w-[22vw] aspect-video md:aspect-[4/3] rounded-lg overflow-hidden border border-white/10 shadow-2xl bg-gray-900';
    imgContainer.style.cssText = `--x: ${x}px; --y: ${y}px; --rot: ${randomRotation}; z-index: ${zIndexCounter.current};`;
    imgContainer.innerHTML = `
      <img src="${data.src}" class="w-full h-full object-cover opacity-90" alt="${data.label}" loading="eager">
      <div class="absolute bottom-2 left-2 text-[10px] md:text-xs font-mono bg-black/60 backdrop-blur-sm px-2 py-1 text-gray-200 rounded border border-white/10">${data.label}</div>
    `;
    trackRef.current.appendChild(imgContainer);
    setTimeout(() => {
      imgContainer.classList.add('hide');
      setTimeout(() => imgContainer.remove(), 1500);
    }, 2500);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const distance = Math.hypot(x - lastMousePos.current.x, y - lastMousePos.current.y);
    if (distance > 120 || lastMousePos.current.x === 0) {
      lastMousePos.current = { x, y };
      spawnImage(x, y);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    spawnImage(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top);
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    spawnImage(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <section id="evidence" ref={sectionRef} onMouseMove={handleMouseMove} onTouchMove={handleTouchMove} onClick={handleClick} className="snap-section bg-gallery relative h-screen w-full flex items-center justify-center overflow-hidden cursor-crosshair">
      <div ref={trackRef} className="absolute inset-0 z-10 overflow-hidden pointer-events-none" />
      <motion.div initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 60, damping: 15 }} className="absolute z-50 text-center pointer-events-none mix-blend-difference flex flex-col items-center">
        <h2 className="text-5xl md:text-8xl font-bold uppercase tracking-tighter text-white">Evidence</h2>
        <p className="text-xl md:text-2xl mt-2">of Impact</p>
        {!isPreloaded && imagesData.length > 0 && (
          <div className="mt-6 flex flex-col items-center gap-2">
            <div className="w-48 h-1 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-400 transition-all duration-300"
                style={{ width: `${(loadedCount / imagesData.length) * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-400">图片预加载中 {loadedCount}/{imagesData.length}</span>
          </div>
        )}
        {isPreloaded && (
          <div className="mt-8 flex items-center gap-2 text-sm opacity-60 animate-pulse">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path>
            </svg>
            <span>在屏幕上滑动鼠标或手指</span>
          </div>
        )}
      </motion.div>
    </section>
  );
};

// 项目展示组件 - 使用动态数据
const Projects = () => {
  const { data: projectsData } = useContent<Project>('projects');
  const projects = projectsData?.items || [];

  return (
    <section id="articles" className="snap-section relative min-h-screen flex items-center py-24 px-6 md:px-12 lg:px-20 bg-[#030712] overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-40" style={{ backgroundImage: 'linear-gradient(to right, rgba(34, 211, 238, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.05) 1px, transparent 1px)', backgroundSize: '50px 50px', animation: 'gridMove 20s linear infinite' }} />
      <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[120px]" />

      <div className="w-full max-w-6xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10 md:mb-14">
          <span className="text-sm text-cyan-400 uppercase tracking-[0.2em] mb-3 block">&lt;Projects /&gt;</span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white">项目作品</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 perspective-[2000px]">
          {projects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 40, rotateY: idx === 0 ? -5 : 5 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15, type: "spring", stiffness: 60 }}
            >
              <div
                className="project-card relative h-[420px] md:h-[480px] rounded-3xl border border-white/10 overflow-hidden transition-all duration-500 cursor-pointer"
                style={{ transformStyle: 'preserve-3d' }}
                onMouseEnter={(e) => {
                  lockCursor();
                  const card = e.currentTarget;
                  if (idx === 0) {
                    card.style.transform = 'rotateY(10deg) rotateX(5deg)';
                    card.style.borderColor = 'rgba(34, 211, 238, 0.5)';
                    card.style.boxShadow = '-20px 30px 50px -10px rgba(34, 211, 238, 0.15)';
                  } else {
                    card.style.transform = 'rotateY(-10deg) rotateX(5deg)';
                    card.style.borderColor = 'rgba(168, 85, 247, 0.5)';
                    card.style.boxShadow = '20px 30px 50px -10px rgba(168, 85, 247, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  unlockCursor();
                  const card = e.currentTarget;
                  card.style.transform = 'rotateY(0deg) rotateX(0deg)';
                  card.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                  card.style.boxShadow = '0 20px 40px -10px rgba(0,0,0,0.5)';
                }}
              >
                <div className="absolute inset-0 rounded-3xl bg-cover bg-center opacity-50 transition-all duration-500 hover:opacity-20 hover:grayscale-[50%]" style={{ backgroundImage: `url('${project.img}')`, transform: 'translateZ(0px)' }} />
                <div className={`absolute top-6 right-6 backdrop-blur-sm border rounded-lg px-4 py-2.5 ${project.theme === 'cyan' ? 'text-cyan-400 border-cyan-400/50' : 'text-purple-400 border-purple-400/50'}`} style={{ transform: 'translateZ(70px)', boxShadow: '0 15px 20px -5px rgba(0,0,0,0.5)' }}>
                  <span className="block text-center text-[9px] font-bold tracking-widest mb-1 opacity-70">{project.statusLabel}</span>
                  <span className={`block text-center text-lg font-black font-mono leading-none ${project.status === 'ONLINE' ? 'animate-pulse' : ''}`}>{project.status}</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-[75%] rounded-b-3xl p-8 md:p-10 flex flex-col justify-end" style={{ background: 'linear-gradient(to top, rgba(3, 7, 18, 0.95) 40%, rgba(3, 7, 18, 0.4))', backdropFilter: 'blur(8px)', transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}>
                  <div className="flex flex-wrap gap-2 mb-4" style={{ transform: 'translateZ(40px)' }}>
                    {project.tags.map((tag) => (
                      <span key={tag} className={`px-2.5 py-1 text-xs font-mono rounded ${project.theme === 'cyan' ? 'text-cyan-300 bg-cyan-950/80 border border-cyan-500/30' : 'text-purple-300 bg-purple-950/80 border border-purple-500/30'}`}>{tag}</span>
                    ))}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3" style={{ transform: 'translateZ(60px)' }}>{project.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-6" style={{ transform: 'translateZ(30px)' }}>{project.desc}</p>
                  <div style={{ transform: 'translateZ(50px)' }}>
                    <span className={`inline-block text-xs font-bold font-mono uppercase tracking-widest px-4 py-2.5 rounded transition-colors ${project.theme === 'cyan' ? 'text-black bg-cyan-400 hover:bg-white' : 'text-white bg-purple-500 hover:bg-white hover:text-purple-600'}`}>
                      {project.theme === 'cyan' ? 'View Project' : 'View Source'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// 火把组件
type TorchProps = { lit: boolean; interactive?: boolean; showText?: boolean; autoCloseOnLeave?: boolean; onToggle?: (next: boolean) => void; };

const Torch = ({ lit, interactive = false, showText = false, autoCloseOnLeave = false, onToggle }: TorchProps) => {
  const handleLeave = () => { if (interactive && autoCloseOnLeave) onToggle?.(false); };
  return (
    <label className="torch-container" onMouseLeave={handleLeave} onTouchCancel={handleLeave} onPointerLeave={handleLeave}>
      {showText ? <div className="simple-text">点亮它</div> : null}
      <input type="checkbox" checked={lit} onChange={interactive ? (e) => onToggle?.(e.target.checked) : undefined} readOnly={!interactive} tabIndex={interactive ? 0 : -1} aria-label={interactive ? '点亮或熄灭火把' : undefined} />
      <div className="checkmark"></div>
      <div className="torch">
        <div className="head">
          <div className="face top"><div></div><div></div><div></div><div></div></div>
          <div className="face left"><div></div><div></div><div></div><div></div></div>
          <div className="face right"><div></div><div></div><div></div><div></div></div>
        </div>
        <div className="stick">
          <div className="side side-left"><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div></div>
          <div className="side side-right"><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div></div>
        </div>
      </div>
    </label>
  );
};

// 结尾组件
const Closing = () => {
  const [isTorchLit, setIsTorchLit] = useState(false);
  const sideTorchConfigs = [
    { key: 'torch-left-inner', x: -174 },
    { key: 'torch-left-outer', x: -302 },
    { key: 'torch-right-inner', x: 174 },
    { key: 'torch-right-outer', x: 302 }
  ];

  return (
    <section id="contact" className="snap-section bg-closing h-screen flex flex-col justify-center items-center text-center px-6 border-t border-gray-800/50 relative">
      <motion.div initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ type: "spring", stiffness: 60, damping: 20 }} className="closing-content max-w-4xl">
        <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, type: "spring", stiffness: 80 }} className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
          "教育不是注满一桶水，<br /><span className="text-cyan-500">而是点燃一把火。</span>"
        </motion.h2>
        <motion.div initial={{ opacity: 0, scale: 0.5, rotate: -10 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ delay: 0.3, type: "spring", stiffness: 100, damping: 15 }} className="mt-32 mb-12 torch-stage">
          <AnimatePresence initial={false}>
            {isTorchLit ? sideTorchConfigs.map((torchCfg, index) => {
              const direction = Math.sign(torchCfg.x);
              return (
                <motion.div
                  key={torchCfg.key}
                  className="torch-clone"
                  initial={{ opacity: 0, scale: 0.56, x: direction * 56, y: 16, filter: 'blur(5px)' }}
                  animate={{ opacity: 1, scale: 1, x: torchCfg.x, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.55, x: direction * 56, y: 16, filter: 'blur(6px)' }}
                  transition={{ type: 'spring', stiffness: 210, damping: 22, mass: 0.8, delay: index * 0.03 }}
                >
                  <Torch lit={true} />
                </motion.div>
              );
            }) : null}
          </AnimatePresence>
          <Torch lit={isTorchLit} interactive={true} showText={true} autoCloseOnLeave={true} onToggle={setIsTorchLit} />
        </motion.div>
        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.5, type: "spring", stiffness: 100 }} className="text-xl text-gray-500">— Let's build the future together.</motion.p>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.6, type: "spring", stiffness: 100 }} className="absolute bottom-16 flex justify-center space-x-6">
        <motion.a href="mailto:2273990144@qq.com" whileHover={{ scale: 1.05, x: 5 }} className="flex items-center text-gray-400 hover:text-cyan-400 transition-colors group">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
          <span className="text-sm border-b border-transparent group-hover:border-cyan-400 transition-colors">2273990144@qq.com</span>
        </motion.a>
        <motion.a href="https://github.com" target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.05, x: 5 }} className="flex items-center text-gray-400 hover:text-white transition-colors group">
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"></path></svg>
          <span className="text-sm border-b border-transparent group-hover:border-white transition-colors">GitHub</span>
          <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 17L17 7M17 7H7M17 7v10"></path></svg>
        </motion.a>
      </motion.div>
      <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.8 }} className="absolute bottom-6 text-sm text-gray-600">
        &copy; {new Date().getFullYear()} <span className="text-cyan-400">GUO.DEV</span>. All rights reserved.
      </motion.p>
    </section>
  );
};

export default function App() {
  const containerRef = useSmoothScroll();

  return (
    <div ref={containerRef} className="snap-container bg-[#030712] text-gray-200 font-sans selection:bg-cyan-500/30 selection:text-cyan-100 cursor-none">
      <BracketCursor />
      <Navbar />
      <Hero />
      <Skills />
      <Awards />
      <Gallery />
      <Projects />
      <Closing />
    </div>
  );
}
