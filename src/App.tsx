import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Terminal, ChevronDown, Code, Cpu, Lightbulb, BookOpen, Trophy, Mail, Github } from 'lucide-react';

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
      {/* 标题栏 */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0d1321] border-b border-cyan-500/10">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
          <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
        </div>
        <span className="text-cyan-400/60 text-xs font-mono tracking-wider">~/life/README.md</span>
        <div className="w-16"></div>
      </div>

      {/* 内容 */}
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
    <section id="about" className="relative h-screen flex flex-col justify-center px-6 md:px-12 lg:px-20 border-b border-gray-800/50 overflow-hidden">
      <CodeRain />
      <div className="relative z-10 w-full max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 lg:gap-12 xl:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-full lg:flex-[1.15] lg:-ml-8 xl:-ml-10"
          >
          <div className="flex items-center space-x-4 mb-8">
            <span className="px-3 py-1 bg-gray-800/80 border border-gray-700 text-cyan-400 font-mono text-xs rounded-sm tracking-widest">
              STATUS: ONLINE
            </span>
            <span className="text-gray-500 font-mono text-sm flex items-center">
              <Terminal className="w-4 h-4 mr-2" />
              root@educator:~
            </span>
          </div>

          <h1 className="text-6xl md:text-9xl font-bold tracking-tighter mb-4">
            Hi, I'm <br /><span className="gradient-text">GUO.DEV</span>
          </h1>

          <p className="text-2xl md:text-4xl text-gray-400 font-light mb-10 tracking-tight">
            中学信息技术教师 <span className="mx-4 text-gray-700">/</span> 创客教育布道者
          </p>

          <Typewriter text="console.log('Building the future, one student at a time.');" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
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

const Stats = () => {
  const stats = [
    { value: "8+", label: "教学年资" },
    { value: "15+", label: "国家级/省级奖项" },
    { value: "500+", label: "指导学生" },
    { value: "20+", label: "开源课件", highlight: true }
  ];

  return (
    <section id="stats" className="py-24 bg-[#050b14] border-b border-gray-800/50">
      <div className="max-w-7xl mx-auto px-6 md:px-24">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-8">
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
              className={`text-center md:text-left ${idx !== 0 ? 'md:border-l border-gray-800/80 md:pl-8' : ''}`}
            >
              <div className="text-4xl md:text-6xl font-bold text-white mb-3 font-mono tracking-tighter">{stat.value}</div>
              <div className="text-xs text-gray-500 uppercase tracking-[0.2em] font-medium">
                {stat.highlight ? (
                  <span className="bg-cyan-500/10 text-cyan-400 px-2 py-1 border border-cyan-500/20">{stat.label}</span>
                ) : stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Skills = () => {
  const skillCategories = [
    {
      title: "Frontend Development",
      desc: "构建流畅的用户体验",
      skills: ["React", "Vue", "TypeScript", "Tailwind CSS", "Next.js", "Framer Motion"]
    },
    {
      title: "Backend & Architecture",
      desc: "设计稳健的底层支撑",
      skills: ["Node.js", "Python", "Express", "PostgreSQL", "Redis", "Docker"]
    },
    {
      title: "Maker & Hardware",
      desc: "连接数字与物理世界",
      skills: ["Arduino", "Raspberry Pi", "ESP32", "3D Printing", "IoT", "C++"]
    },
    {
      title: "AI & Data",
      desc: "探索数据的无限可能",
      skills: ["Pandas", "TensorFlow", "OpenCV", "LangChain", "Data Visualization"]
    }
  ];

  return (
    <section id="teaching" className="py-32 px-6 md:px-24 max-w-7xl mx-auto">
      <div className="mb-20 md:flex justify-between items-end">
        <div>
          <span className="font-mono text-sm text-cyan-400 uppercase tracking-[0.2em] mb-4 block">Technical Arsenal</span>
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">技能矩阵</h2>
        </div>
        <p className="text-gray-500 max-w-md mt-6 md:mt-0 font-mono text-sm">
          // Constantly evolving toolset to solve complex problems and build innovative educational experiences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {skillCategories.map((cat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="group relative p-8 rounded-3xl bg-gray-900/20 border border-gray-800/50 hover:bg-gray-800/30 transition-colors overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-colors" />
            <h3 className="text-2xl font-bold mb-2 tracking-tight">{cat.title}</h3>
            <p className="text-gray-500 text-sm mb-8">{cat.desc}</p>
            
            <div className="flex flex-wrap gap-2">
              {cat.skills.map(skill => (
                <span key={skill} className="px-4 py-2 rounded-full bg-gray-950 border border-gray-800 text-sm text-gray-300 font-mono group-hover:border-gray-700 transition-colors">
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const Gallery = () => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], ["10%", "-30%"]);
  const scale1 = useTransform(scrollYProgress, [0, 1], [0.9, 1.1]);

  const y2 = useTransform(scrollYProgress, [0, 1], ["30%", "-50%"]);
  const blur2 = useTransform(scrollYProgress, [0, 0.5, 1], ["8px", "0px", "8px"]);

  const y3 = useTransform(scrollYProgress, [0, 1], ["60%", "-20%"]);
  const scale3 = useTransform(scrollYProgress, [0, 0.8, 1], [0.8, 1, 1]);

  return (
    <section id="evidence" ref={targetRef} className="relative h-[250vh] bg-[#030712]">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {/* Text */}
        <div className="absolute z-20 text-center pointer-events-none mix-blend-difference">
          <h2 className="text-5xl md:text-8xl font-bold text-white uppercase tracking-tighter opacity-90">
            Evidence
          </h2>
          <p className="text-xl md:text-2xl text-gray-300 font-mono mt-2">of Impact</p>
        </div>

        {/* Image 1 */}
        <motion.div
          style={{ y: y1, scale: scale1 }}
          className="absolute left-[5%] top-[10%] w-[40vw] md:w-[25vw] aspect-video rounded-lg overflow-hidden border border-gray-800 shadow-2xl"
        >
          <img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop" alt="Classroom" className="w-full h-full object-cover opacity-60" />
          <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/50 px-2 py-1 text-gray-300">现场 / 编程授课</div>
        </motion.div>

        {/* Image 2 */}
        <motion.div
          style={{ y: y2, filter: blur2 }}
          className="absolute right-[5%] top-[30%] w-[45vw] md:w-[30vw] aspect-[4/3] rounded-lg overflow-hidden border border-gray-800 shadow-2xl z-10"
        >
          <img src="https://images.unsplash.com/photo-1527443195645-1133f7f28990?q=80&w=1000&auto=format&fit=crop" alt="Hardware" className="w-full h-full object-cover opacity-80" />
          <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/50 px-2 py-1 text-gray-300">创客 / Arduino联调</div>
        </motion.div>

        {/* Image 3 */}
        <motion.div
          style={{ y: y3, scale: scale3 }}
          className="absolute left-[25%] top-[60%] w-[35vw] md:w-[20vw] aspect-[3/4] rounded-lg overflow-hidden border border-gray-800 shadow-2xl z-20"
        >
          <img src="https://images.unsplash.com/photo-1544928147-79a2dbc1f389?q=80&w=1000&auto=format&fit=crop" alt="Award" className="w-full h-full object-cover opacity-90" />
          <div className="absolute bottom-2 left-2 text-[10px] font-mono bg-black/50 px-2 py-1 text-gray-300">特写 / 获奖证书</div>
        </motion.div>
      </div>
    </section>
  );
};

const Projects = () => {
  const projects = [
    {
      title: "校园智能物联温室",
      tags: ["Arduino", "IoT", "Sensors"],
      desc: "带领学生利用开源硬件搭建的智能温室系统，实现温湿度自动调节与远程监控。",
      img: "https://images.unsplash.com/photo-1530836369250-ef71a3a5e48c?q=80&w=800&auto=format&fit=crop"
    },
    {
      title: "Python数据分析可视化",
      tags: ["Python", "Pandas", "Echarts"],
      desc: "校本课程开发项目，引导高中生使用Python对真实世界数据进行清洗、分析与可视化展示。",
      img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop"
    }
  ];

  return (
    <section id="articles" className="py-24 px-6 md:px-24 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <span className="font-mono text-sm text-cyan-400 uppercase tracking-[0.2em] mb-4 block">Featured Works</span>
        <h2 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">代表项目</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {projects.map((project, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.2 }}
            className="group rounded-2xl overflow-hidden border border-gray-800/50 bg-gray-900/20 hover:border-cyan-500/50 transition-colors"
          >
            <div className="relative h-64 overflow-hidden">
              <img src={project.img} alt={project.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100" />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
            </div>
            <div className="p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map(tag => (
                  <span key={tag} className="px-3 py-1 text-xs font-mono text-cyan-400 bg-cyan-400/10 rounded-full border border-cyan-400/20">
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="text-2xl font-mono font-semibold mb-3">{project.title}</h3>
              <p className="text-gray-400">{project.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const Closing = () => {
  return (
    <section id="contact" className="h-screen flex flex-col justify-center items-center text-center px-6 bg-[#010308] border-t border-gray-800/50">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="closing-content max-w-4xl"
      >
        <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
          "教育不是注满一桶水，<br />
          <span className="text-cyan-500">而是点燃一把火。</span>"
        </h2>
        <p className="text-xl text-gray-500 font-mono mb-16">
          — Let's build the future together.
        </p>

        <div className="flex justify-center space-x-6">
          <a href="#" className="flex items-center text-gray-400 hover:text-cyan-400 transition-colors group">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
            </svg>
            <span className="font-mono text-sm border-b border-transparent group-hover:border-cyan-400 transition-colors">hello@lindev.edu</span>
          </a>
          <a href="#" className="flex items-center text-gray-400 hover:text-white transition-colors group">
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"></path>
            </svg>
            <span className="font-mono text-sm border-b border-transparent group-hover:border-white transition-colors">GitHub</span>
            <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 17L17 7M17 7H7M17 7v10"></path>
            </svg>
          </a>
        </div>
      </motion.div>
    </section>
  );
};

const Footer = () => (
  <footer className="py-8 text-center border-t border-gray-800/50">
    <p className="font-mono text-sm text-gray-500">
      &copy; {new Date().getFullYear()} <span className="text-cyan-400">GUO.DEV</span>. All rights reserved.
    </p>
  </footer>
);

export default function App() {
  return (
    <div className="min-h-screen bg-[#030712] text-gray-200 font-sans selection:bg-cyan-500/30 selection:text-cyan-100">
      <Navbar />
      <Hero />
      <Stats />
      <Skills />
      <Gallery />
      <Projects />
      <Closing />
      <Footer />
    </div>
  );
}
