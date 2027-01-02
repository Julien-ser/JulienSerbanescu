import React, { useState, useEffect, useRef } from 'react';
import './react-styles.css';
import CaptainsLogApp, { LogIntroButton, Mermaid, LOG_ENTRIES } from './CaptainsLog.jsx';

// Import images from assets
import profileImage from './assets/profile.jpg';
import heroImage from './assets/profile.jpg';
import guelphLogo from './assets/guelp.png';
import cySciLogo from './assets/cybersci.png';
import coOperatorsLogo from './assets/cooperators.png';
import athenaGuardLogo from './assets/aguard.jpg';
import radarImage from './assets/radar.png';
import ganImage from './assets/gan.png';
import jarvImage from './assets/jarv.jpg';
import jusImage from './assets/jus.png';
import roboticsImage from './assets/robotics.png';
import AKOImage from './assets/ako.png';
import zerovramImage from './assets/zerovram.png';
import voicecheckImage from './assets/voicecheck.png';
import resqImage from './assets/resq.png';
import suaveImage from './assets/squave.png';
import resumeworthyImage from './assets/resumeworthy.png';
import dockerImage from './assets/docker.svg';
import roverArmImage from './assets/rover-arm.jpg';

const RAG_URL = 'https://dajulster-julienserbanescu-rag.hf.space/api/query';

// Shared by the home-page chat and the Terminal `ask` command. Throws an Error
// whose message is safe to show a visitor.
async function askRag(query) {
  // The Space cold-starts, so allow a long window, but never hang forever.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);
  try {
    const res = await fetch(RAG_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
      signal: controller.signal,
    });
    if (!res.ok) {
      // A sleeping or crashed Space answers 5xx with an HTML page.
      throw new Error(res.status >= 500
        ? "I'm offline right now. Everything I'd tell you is also in the Experience, Research, and Projects apps in the dock."
        : `That request was rejected (HTTP ${res.status}).`);
    }
    const data = await res.json().catch(() => {
      throw new Error('Got an unreadable response. Try again in a moment.');
    });
    return { text: data.response || 'No response.', sources: data.sources || [] };
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('No answer within 45s. The backend may be waking up, so try again shortly.');
    if (err instanceof TypeError) throw new Error('Could not reach the backend. Check your connection and try again.');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

// App definitions (each section becomes an app)
const APPS = {
  about: {
    id: 'about',
    title: 'About Me',
    component: 'AboutApp',
  },
  log: {
    id: 'log',
    title: "Captain's Log",
    component: 'CaptainsLogApp',
  },
  experience: {
    id: 'experience',
    title: 'Experience',
    component: 'ExperienceApp',
  },
  research: {
    id: 'research',
    title: 'Research',
    component: 'ResearchApp',
  },
  projects: {
    id: 'projects',
    title: 'Projects',
    component: 'ProjectsApp',
  },
  skills: {
    id: 'skills',
    title: 'Skill Graph',
    component: 'SkillsApp',
  },
  opensource: {
    id: 'opensource',
    title: 'Open Source',
    component: 'OpenSourceApp',
  },
  robots: {
    id: 'robots',
    title: 'Robots & Gadgets',
    component: 'RobotsApp',
  },
  competitions: {
    id: 'competitions',
    title: 'Competitions',
    component: 'CompetitionsApp',
  },
  organizations: {
    id: 'organizations',
    title: 'Organizations',
    component: 'OrgsApp',
  },
  certificates: {
    id: 'certificates',
    title: 'Certificates',
    component: 'CertsApp',
  },
  contact: {
    id: 'contact',
    title: 'Contact',
    component: 'ContactApp',
  },
  terminal: {
    id: 'terminal',
    title: 'Terminal',
    component: 'TerminalApp',
  },
};

function App() {
  const [openWindows, setOpenWindows] = useState([]);
  const [zIndexCounter, setZIndexCounter] = useState(1000);
  const [terminalHistory, setTerminalHistory] = useState([
    { type: 'output', text: 'Welcome to JulienOS. Type "help" for commands.' },
  ]);
  const [terminalInput, setTerminalInput] = useState('');
  const [dragging, setDragging] = useState(null); // { winId, offsetX, offsetY }
  const [resizing, setResizing] = useState(null); // { winId, startX, startY, startW, startH }
  const terminalRef = useRef(null);
  const googleScholarUrl = 'https://scholar.google.ca/citations?hl=en&user=mnpXcUwAAAAJ';

  // Data arrays (preserved verbatim)
  const projects = [
    {
      id: 'voice-check',
      title: 'Voice Check: Is This Voice Real?',
      image: voicecheckImage,
      alt: 'Voice Check results on 100 benchmark clips: 96 right, 0 wrong',
      summary: 'Free web page that checks whether a voice note is AI-generated, built on the AASIST4 deepfake-speech detector: 96 of 100 benchmark clips right, 0 wrong.',
      description:
        'Voice Check turns AASIST4, a speech deepfake detector published in December 2026, into a page anyone can use: upload or record a voice note and get "sounds AI", "sounds real" or "can\'t tell". The 581M-parameter model runs on CPU through ONNX Runtime behind FastAPI, on a 2016 mini PC with no GPU; no sign-up, and audio is deleted after the check. Thresholds come from the paper\'s own results on 742,754 clips (90% or more is AI, 10% or less is real). On 100 unseen benchmark clips it got 96 right, 3 can\'t tell, 1 too short and 0 wrong; compressed like a voice note, can\'t tell rose to 13 while wrong stayed at 0. It caught an ElevenLabs-dubbed sponsor segment at 95% AI. On the hardest public benchmark about 1 in 9 real voices is still flagged, so the page presents a hint, not a verdict.',
      href: 'https://github.com/Julien-ser/voice-check',
      demoUrl: 'https://is-this-voice-real.vercel.app/'
    },
    {
      id: 'resume-worthy',
      title: 'ResumeWorthy',
      image: resumeworthyImage,
      alt: 'ResumeWorthy',
      summary: 'A live, paid AI job-search app on AWS: finds openings, tailors a one-page resume and cover letter to each job, and finds recruiters. Stripe subscriptions, launched January 2027.',
      description:
        'ResumeWorthy is a job search app I built and launched in January 2027, with Stripe subscriptions ($12 CAD a month, free tier of 3 tailors). It searches public postings and scores each one against your resume, rewrites your resume bullets for a specific job without inventing experience, renders a one-page LaTeX PDF and a cover letter, and finds recruiters to contact. The FastAPI backend runs as a container image on AWS Lambda (Function URL with response streaming, ECR, IAM, CloudWatch) in ca-central-1; the Next.js frontend is on Vercel, with Clerk sign-in and Supabase Postgres. The LLM layer discovers currently available free models at runtime and falls back to a cheap paid model, which cut a tailoring run from 16 to 81 seconds down to 2.5.',
      href: 'https://github.com/Julien-ser/ResumeWorthy',
      demoUrl: 'https://resume-worthy.vercel.app/'
    },
    {
      id: 'ako-agentic-kernel-optimization',
      title: 'AKO: Agentic Kernel Optimization',
      image: AKOImage,
      alt: 'AKO Agentic Kernel Optimization',
      summary: 'LLM agent loop that writes, verifies, and profiles Triton GPU kernels: 1.16× over PyTorch on softmax at ~75% of peak bandwidth.',
      description:
        'AKO is a compile-verify-profile-refine loop for GPU kernels. An LLM writes Triton kernels (portable to AMD ROCm), each candidate runs in an isolated process and is checked against PyTorch, then timed on the GPU, and the Jev decision model picks the next optimization move. On a Tesla T4 the best softmax kernel beat PyTorch by 1.16× at 241 GB/s (~75% of peak bandwidth). Matmul reached only 0.18× of cuBLAS, an honest gap pointing at tensor-core utilization. The correctness gate caught a fast-but-wrong kernel and two hangs, and Jev vs a random-move ablation was within noise. Next: AMD MI300X and performance per watt.',
      href: 'https://github.com/Julien-ser/AKO-Agentic-Kernel-Optimization'
    },
    {
      id: 'zerovram',
      title: 'zerovram: Local Coding Agent on an Integrated GPU',
      image: zerovramImage,
      alt: 'zerovram benchmark: CPU vs Intel Iris Xe',
      summary: 'A private, offline coding agent on a laptop with no graphics card: a 30B coding model on the Intel Iris Xe iGPU, 1.7–1.8× faster than CPU.',
      description:
        'zerovram runs a 30B coding model (qwen3-coder, mixture-of-experts) on a laptop iGPU. Ollama detects Intel integrated GPUs and then drops them by default; enabling the Vulkan backend and the iGPU flag moved the whole model onto the Iris Xe, for 1.8× faster prompt reading and 1.7× faster generation than CPU (about 10 tokens/s). Memory benchmarks I wrote in OpenCL showed both CPU and iGPU capped near 30 GB/s, which explains the ceiling. The repo includes a one-command setup script, a benchmark, and tinyagent: a stdlib-only, Claude-Code-style agent with a ~300-token system prompt, sandboxed file tools, approval before writes and commands, live progress, and a parser that recovers tool calls the model writes as plain text.',
      href: 'https://github.com/Julien-ser/zerovram'
    },
    {
      id: 'suaveai-detection-model',
      title: 'SuaveAI Detection Multitask Model V1',
      short: 'SuaveAI',
      image: suaveImage,
      alt: 'SuaveAI Detection Multitask Model V1',
      summary: 'Published a multitask detection model on Hugging Face Hub.',
      description:
        'SuaveAI Detection Multitask Model V1 is a published Hugging Face model focused on multitask detection workflows, with a deployable checkpoint and model documentation.',
      href: 'https://huggingface.co/DaJulster/SuaveAI-Dectection-Multitask-Model-V1'
    },
    {
      id: 'abb-irb-120',
      title: 'ABB IRB-120 Robotics Motion Analysis',
      short: 'ABB IRB-120',
      image: roboticsImage,
      alt: 'ABB IRB-120 Robotics Motion Analysis',
      summary: 'Analyzed and modeled robot-arm motion patterns for ABB IRB-120 systems.',
      description:
        'A robotics motion analysis project focused on ABB IRB-120 behavior, movement trajectories, and performance characteristics to better understand and optimize robot control workflows.',
      href: 'https://github.com/Julien-ser/ABB-IRB-120-Robotics-motion-analysis'
    },
    {
      id: 'resq-ai-agentic-dispatcher',
      title: 'ResQ-AI Agentic Dispatcher',
      short: 'ResQ-AI',
      image: resqImage,
      alt: 'ResQ-AI Agentic Dispatcher',
      summary: 'Designed an agentic dispatcher for intelligent coordination and routing.',
      description:
        'ResQ-AI is an agentic dispatching project focused on coordinating tasks and responses through AI-driven decision logic for faster and more reliable operational flow.',
      href: 'https://github.com/Julien-ser/ResQ-AI_AgenticDispatcher'
    },
    {
      id: 'clinical-reasoning',
      title: 'Clinical Reasoning Model Benchmarking and Fine-Tuning',
      short: 'Clinical Reasoning',
      image: radarImage,
      alt: 'Clinical Reasoning Model',
      summary: 'Benchmarked and fine-tuned clinical NLP models for medical QA tasks.',
      description:
        'Developed and benchmarked clinical reasoning models for medical QA tasks, including dataset curation, evaluation, and fine-tuning of transformer-based architectures. Explored robustness, factuality, and reasoning capabilities in clinical NLP.',
      href: 'https://github.com/Julien-ser/Clinical-Reasoning-Model-Benchmarking-and-Fine-Tuning'
    },
    {
      id: 'gan-jerseys',
      title: 'GAN to Generate Soccer Jerseys',
      short: 'Jersey GAN',
      image: ganImage,
      alt: 'GAN Soccer Jerseys',
      summary: 'Built a PyTorch GAN to generate synthetic soccer jersey designs.',
      description:
        'Developed a Generative Adversarial Network (GAN) to create soccer jersey designs. Constructed generator and discriminator networks with PyTorch, using a custom dataset obtained by web scraping images of soccer jerseys. Implemented key model layers including Conv2D, Conv2DTranspose, along with tanh and sigmoid activations.',
      href: 'https://www.kaggle.com/code/julienserbanescu/pytorch-test'
    },
    {
      id: 'jarvis-ai',
      title: 'Jarvis AI For the Toronto Tech Expo',
      short: 'Jarvis AI',
      image: jarvImage,
      alt: 'Jarvis AI Tech Expo',
      summary: 'Led development of a voice-enabled assistant showcased at IBM TTE.',
      description:
        'Lead a team to create an AI assistant similar to Jarvis from Iron Man. Using technology such as a 3rd party openAI api to answer general questions. Implementation of SpeechRecognition libraries in Python(likely Google\'s speech recognition library). Automation of processes such as application opening, online search. etc. Showcased and presented to the IBM Toronto Tech Expo (TTE)',
      href: 'https://github.com/Julien-ser/Jarvis-ai-TTE'
    },
    {
      id: 'orange-juice-dispenser',
      title: 'Orange Juice Dispenser',
      short: 'OJ Dispenser',
      image: jusImage,
      alt: 'Orange Juice Dispenser',
      summary: 'Built an ESP8266-controlled smart dispenser triggered by text input.',
      description:
        'Created a device that would activate a pump via the ESP8266, dispensing water into a glass with OJ powder, activating whenever orange was typed in. Selenium to communicate and interact with ESP8266 web server to send the command to activate the pump. Usage of a relay and motorized pump in my ESP8266 circuit, usage of C++ for programming the ESP webpage and pump activation.',
      href: 'https://drive.google.com/file/d/1uF_2dDhc9ZC9fWEBjcScDP96S59U_V4C/view?usp=sharing'
    },
    {
      id: 'ros-docker-container',
      title: 'ROS 2 Docker Development Environment',
      short: 'ROS 2 Docker',
      image: dockerImage,
      alt: 'Docker logo, representing the containerized ROS 2 Humble development environment',
      summary: 'Built a containerized ROS 2 Humble dev environment with NiceGUI for the UGRT robotics team.',
      description:
        'Designed and built a Docker containerized ROS 2 Humble development environment for the University of Guelph Robotics Team (UGRT), enabling consistent cross-platform builds for the rover\'s software stack. The setup uses Docker Compose to mount the Basestation NiceGUI project (web-based operator UI) into the container, with a ros:humble-ros-base image. Developers can colcon build the full ROS workspace inside the container and interact via an interactive shell — eliminating environment drift across team members\' machines. Integrated with UGRT\'s GitHub workflow for the CIRC (Canadian International Rover Challenge) competition.',
      href: 'https://github.com/ugrt/docker-container'
    },
    {
      id: 'dynamixel-ik-control',
      title: 'Dynamixel Arm: Inverse Kinematics & ROS 2 Teleoperation',
      short: 'Dynamixel Arm',
      image: roverArmImage,
      alt: 'UGRT rover chassis on sawhorses in the lab, with the Dynamixel arm and wiring harness mounted',
      summary: 'Implemented full IK pipeline (DH forward kinematics + law-of-cosines IK) for a 5-motor Dynamixel arm in ROS 2.',
      description:
        'Built a complete 3R planar arm kinematics library and ROS 2 teleoperation node for the UGRT rover arm (5 Dynamixel XL430 motors: dual shoulder, elbow, dual wrist). Implemented Denavit-Hartenberg forward kinematics (identical formulation to ABB IRB-120 analysis) and 2D planar inverse kinematics via wrist-decoupling + law of cosines, with joint-limit enforcement and FK round-trip validation. The ROS 2 node (dynajoy) supports two live-switchable control modes: velocity mode (joystick-direct, with LB-triggered differential wrist) and IK mode (right-stick moves Cartesian end-effector target, IK solves shoulder/elbow/wrist, sends Dynamixel position commands). All arm parameters (link lengths, encoder counts, joint limits, step size) are exposed on the ROS 2 parameter server and overrideable at runtime without rebuilding.',
      href: 'https://github.com/ugrt/dynamixel-control'
    }
  ];
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0].id);
  const selectedProject = projects.find((project) => project.id === selectedProjectId) || projects[0];

  const robotVideos = [
    {
      id: 'esp8266-julienlab-deck',
      title: 'julienlab Deck — Encoder-Driven ESP8266 Dashboard',
      description: 'A pocket dashboard: a rotary encoder and 1.3" OLED on an ESP8266 that pulls live data from my home server — tracked stock holdings, multi-source news, task deadlines, service health and local weather. A stdlib-only Python service aggregates everything into one compact JSON over a Cloudflare tunnel, with per-item detail (full news articles, per-service memory/uptime) fetched on demand so it all fits in the ESP8266’s ~40 KB of RAM. Turn the knob to scroll, press to drill in, back to pop out.',
      embedUrl: 'https://drive.google.com/file/d/1dpfw8ffLWlRwHRzlDJfBsvYQCMJNxzdH/preview',
      sourceUrl: 'https://drive.google.com/file/d/1dpfw8ffLWlRwHRzlDJfBsvYQCMJNxzdH/view?usp=sharing'
    },
    {
      id: 'spider-football-cheerleader',
      title: 'Robot Spider Cheers My Handheld Football Game',
      description: 'A cheap WiFi robot spider wired into my handheld Football Heads game (Messi vs Ronaldo, running on a CYD/ESP32). I packet-captured the controller app to reverse-engineer the robot’s HTTP command API, then had the game fire those commands live — so the spider celebrates goals and reacts to the final result. Here it dances after a goal.',
      embedUrl: 'https://drive.google.com/file/d/1NnkBVotTtHavIlrQe9OpjS6F3GTvQBqL/preview',
      sourceUrl: 'https://drive.google.com/file/d/1NnkBVotTtHavIlrQe9OpjS6F3GTvQBqL/view?usp=sharing'
    },
    {
      id: 'agentic-robot-mcp',
      title: 'Robot MCP: Claude Drives a Mecanum Robot Car',
      description: 'An MCP server for a Freenove 4WD mecanum car (Raspberry Pi Pico W). It exposes drive, strafe, rotate and sensor reads as MCP tools, so Claude can plan and run movement from plain-English instructions.',
      embedUrl: 'https://drive.google.com/file/d/1MzNtsfGhl7HNqLoKlAYh65q8DtsLfUt3/preview',
      sourceUrl: 'https://drive.google.com/file/d/1MzNtsfGhl7HNqLoKlAYh65q8DtsLfUt3/view?usp=sharing',
      postUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7465433172923539456/',
      repoUrl: 'https://github.com/Julien-ser/AgenticRobot'
    },
    {
      id: 'emg-robot-arm',
      title: 'EMG-Controlled Robot Claw',
      description: 'An EMG muscle sensor on my forearm feeds an Arduino: flex and the servo claw closes, relax and it opens. Each reading is compared with a rolling average of the last 8, with a separate flex and relax threshold, so the claw adapts to signal drift without chattering.',
      embedUrl: 'https://drive.google.com/file/d/1HyN35DjB8WfcIFGGSs8RaMI56U4w3hBf/preview',
      sourceUrl: 'https://drive.google.com/file/d/1HyN35DjB8WfcIFGGSs8RaMI56U4w3hBf/view?usp=sharing',
      repoUrl: 'https://github.com/Julien-ser/emg-robot-arm'
    },
    {
      id: 'x-status-2026306411378962805',
      title: 'RFID Scanner Encryption',
      description: 'Clip from X.',
      provider: 'x',
      embedUrl: 'https://platform.twitter.com/embed/Tweet.html?id=2026306411378962805',
      sourceUrl: 'https://x.com/i/status/2026306411378962805'
    },
    {
      id: 'x-status-2026306727935676634',
      title: 'ESP Wearable live bus monitoring',
      description: 'Clip from X.',
      provider: 'x',
      embedUrl: 'https://platform.twitter.com/embed/Tweet.html?id=2026306727935676634',
      sourceUrl: 'https://x.com/i/status/2026306727935676634'
    },
    {
      id: 'x-status-2026307503022109164',
      title: 'Robotic Phone Blocker',
      description: 'Clip from X.',
      provider: 'x',
      embedUrl: 'https://platform.twitter.com/embed/Tweet.html?id=2026307503022109164',
      sourceUrl: 'https://x.com/i/status/2026307503022109164'
    },
    {
      id: 'x-status-2027018004160991270',
      title: '4WD Mecanum Robot With Personality',
      description: 'Clip from X.',
      provider: 'x',
      embedUrl: 'https://platform.twitter.com/embed/Tweet.html?id=2027018004160991270',
      sourceUrl: 'https://x.com/i/status/2027018004160991270'
    },
    {
      id: 'robotics-drive-demo',
      title: 'Transforming Remote Controlled ESP32 Robot',
      description: 'Clip from Google Drive.',
      embedUrl: 'https://drive.google.com/file/d/14VT9dYURoKVtWJtiwtv4SivmbhJS0I4Y/preview',
      sourceUrl: 'https://drive.google.com/file/d/14VT9dYURoKVtWJtiwtv4SivmbhJS0I4Y/view?usp=sharing'
    },
    {
      id: 'x-status-demo',
      title: 'Robotic Weapon',
      description: 'Clip from X.',
      provider: 'x',
      embedUrl: 'https://platform.twitter.com/embed/Tweet.html?id=1908004346043715673',
      sourceUrl: 'https://x.com/i/status/1908004346043715673'
    },
    {
      id: 'drive-demo-2',
      title: 'Transforming Web-Controlled ESP32 Robot',
      description: 'Clip from Google Drive.',
      embedUrl: 'https://drive.google.com/file/d/1aOHEPNl7Mv8j02Qbf2r2c0NeIjK7jQhv/preview',
      sourceUrl: 'https://drive.google.com/file/d/1aOHEPNl7Mv8j02Qbf2r2c0NeIjK7jQhv/view?usp=sharing'
    },
    {
      id: 'drive-demo-3',
      title: 'Arduino Robot with Movement and Personality',
      description: 'Clip from Google Drive.',
      embedUrl: 'https://drive.google.com/file/d/1w_u6A3DBWKDnzZgh6Zbgkb0nAsM1sGKQ/preview',
      sourceUrl: 'https://drive.google.com/file/d/1w_u6A3DBWKDnzZgh6Zbgkb0nAsM1sGKQ/view?usp=sharing'
    }
  ];
  const [activeRobotVideoIndex, setActiveRobotVideoIndex] = useState(0);
  const activeRobotVideo = robotVideos[activeRobotVideoIndex];

  // Window management: open/focus a window
  const openWindow = (appId) => {
    setOpenWindows((prev) => {
      const exists = prev.find((w) => w.id === appId);
      if (exists) {
        // Restore minimized window
        if (exists.minimized) {
          return prev.map((w) => w.id === appId ? { ...w, minimized: false, zIndex: zIndexCounter + 1 } : w);
        }
        return prev.map((w) => (w.id === appId ? { ...w, zIndex: zIndexCounter + 1 } : w));
      } else {
        const isMobileView = window.innerWidth <= 768;
        const mobilePadding = 8;
        const safeBottomOffset = 86; // leaves room for dock
        const desktopWidth = 740;
        const desktopHeight = 580;
        const windowWidth = isMobileView
          ? window.innerWidth - mobilePadding * 2
          : Math.min(desktopWidth, window.innerWidth - 48);
        const windowHeight = isMobileView
          ? window.innerHeight - safeBottomOffset - mobilePadding
          : Math.min(desktopHeight, window.innerHeight - 72);
        const newWin = {
          id: appId,
          title: APPS[appId].title,
          x: isMobileView ? mobilePadding : leeway(prev.length),
          y: isMobileView ? mobilePadding : leeway(prev.length),
          width: Math.max(320, windowWidth),
          height: Math.max(360, windowHeight),
          zIndex: zIndexCounter + 1,
          minimized: false,
        };
        return [...prev, newWin];
      }
    });
    setZIndexCounter((c) => c + 1);
  };

  const leeway = (count) => 40 + (count * 20);

  const closeWindow = (appId) => {
    setOpenWindows((prev) => prev.filter((w) => w.id !== appId));
  };

  const minimizeWindow = (appId) => {
    setOpenWindows((prev) => prev.map((w) => w.id === appId ? { ...w, minimized: true } : w));
  };

  const toggleMaximize = (appId) => {
    setOpenWindows((prev) => prev.map((w) => w.id === appId ? { ...w, maximized: !w.maximized } : w));
  };

  const bringToFront = (appId) => {
    setZIndexCounter((c) => c + 1);
    setOpenWindows((prev) =>
      prev.map((w) => (w.id === appId ? { ...w, zIndex: zIndexCounter + 1 } : w))
    );
  };

  // Dragging handlers
  const startDrag = (winId, e) => {
    if (window.innerWidth <= 768) return;
    const win = openWindows.find((w) => w.id === winId);
    if (!win) return;
    bringToFront(winId);
    setDragging({
      winId,
      offsetX: e.clientX - win.x,
      offsetY: e.clientY - win.y,
    });
  };

  useEffect(() => {
    if (!dragging) return;
    const onMouseMove = (e) => {
      setOpenWindows((prev) =>
        prev.map((w) =>
          w.id === dragging.winId
            ? { ...w, x: e.clientX - dragging.offsetX, y: e.clientY - dragging.offsetY }
            : w
        )
      );
    };
    const onMouseUp = () => setDragging(null);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [dragging]);

  const startResize = (winId, e) => {
    if (window.innerWidth <= 768) return;
    const win = openWindows.find((w) => w.id === winId);
    if (!win || win.maximized) return;
    e.stopPropagation();
    setResizing({
      winId,
      startX: e.clientX,
      startY: e.clientY,
      startW: win.width,
      startH: win.height,
    });
  };

  useEffect(() => {
    if (!resizing) return;
    const onMouseMove = (e) => {
      const dx = e.clientX - resizing.startX;
      const dy = e.clientY - resizing.startY;
      setOpenWindows((prev) =>
        prev.map((w) => {
          if (w.id !== resizing.winId) return w;
          const isMobileView = window.innerWidth <= 768;
          const minW = isMobileView ? 280 : 380;
          const minH = isMobileView ? 320 : 300;
          const maxW = window.innerWidth - 16;
          const maxH = window.innerHeight - 96;
          const newW = Math.min(maxW, Math.max(minW, resizing.startW + dx));
          const newH = Math.min(maxH, Math.max(minH, resizing.startH + dy));
          return { ...w, width: newW, height: newH };
        })
      );
    };
    const onMouseUp = () => setResizing(null);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [resizing]);

  // Keep windows within viewport on mobile/orientation changes.
  useEffect(() => {
    const onResize = () => {
      const isMobileView = window.innerWidth <= 768;
      setOpenWindows((prev) =>
        prev.map((w) => {
          if (!isMobileView) {
            const maxX = Math.max(0, window.innerWidth - w.width - 8);
            const maxY = Math.max(0, window.innerHeight - w.height - 8);
            return {
              ...w,
              x: Math.max(0, Math.min(w.x, maxX)),
              y: Math.max(0, Math.min(w.y, maxY)),
            };
          }

          const mobilePadding = 8;
          return {
            ...w,
            x: mobilePadding,
            y: mobilePadding,
            width: Math.max(280, window.innerWidth - mobilePadding * 2),
            height: Math.max(320, window.innerHeight - 96),
          };
        })
      );
    };

    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Terminal commands
  const handleTerminalSubmit = async (e) => {
    e.preventDefault();
    const cmd = terminalInput.trim();
    if (!cmd) return;
    setTerminalHistory((h) => [...h, { type: 'input', text: cmd }]);
    setTerminalInput('');
    const lower = cmd.toLowerCase();
    if (lower === 'help') {
      setTerminalHistory((h) => [
        ...h,
        {
          type: 'output',
          text:
            'Commands:\n' +
            '  open <app>   - open an app window (about, log, experience, research, projects, skills, opensource, robots, competitions, organizations, certificates, contact, terminal)\n' +
            '  close <app>  - close a window\n' +
            '  list         - list open windows\n' +
            '  clear        - clear terminal\n' +
            '  ask <query>  - ask RAG a question\n' +
            '  help         - show this message',
        },
      ]);
    } else if (lower === 'clear') {
      setTerminalHistory([]);
    } else if (lower === 'list') {
      const names = openWindows.map((w) => w.title).join(', ') || '(none)';
      setTerminalHistory((h) => [...h, { type: 'output', text: `Open windows: ${names}` }]);
    } else if (lower.startsWith('open ')) {
      const app = lower.slice(5);
      if (APPS[app]) {
        openWindow(app);
        setTerminalHistory((h) => [...h, { type: 'output', text: `Opening ${APPS[app].title}...` }]);
      } else {
        setTerminalHistory((h) => [...h, { type: 'output', text: `Unknown app: ${app}` }]);
      }
    } else if (lower.startsWith('close ')) {
      const app = lower.slice(6);
      if (APPS[app]) {
        closeWindow(app);
        setTerminalHistory((h) => [...h, { type: 'output', text: `Closed ${APPS[app].title}` }]);
      } else {
        setTerminalHistory((h) => [...h, { type: 'output', text: `Unknown app: ${app}` }]);
      }
    } else if (lower.startsWith('ask ')) {
      const query = cmd.slice(4);
      if (!query.trim()) {
        setTerminalHistory((h) => [
          ...h,
          { type: 'output', text: 'Usage: ask <question>  e.g. ask what is your cloud experience?' },
        ]);
        return;
      }
      setTerminalHistory((h) => [...h, { type: 'output', text: `Querying RAG: "${query}"...` }]);
      try {
        const { text } = await askRag(query);
        setTerminalHistory((h) => [...h, { type: 'output', text }]);
      } catch (err) {
        setTerminalHistory((h) => [...h, { type: 'output', text: err.message }]);
      }
    } else {
      setTerminalHistory((h) => [...h, { type: 'output', text: `Unknown command. Type "help".` }]);
    }
  };

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalHistory]);

  // Render content per app
  const renderAppContent = (appId) => {
    switch (appId) {
      case 'about':
        return <AboutApp />;
      case 'log':
        return <CaptainsLogApp />;
      case 'experience':
        return <ExperienceApp coOperatorsLogo={coOperatorsLogo} cySciLogo={cySciLogo} guelphLogo={guelphLogo} athenaGuardLogo={athenaGuardLogo} />;
      case 'research':
        return <ResearchApp />;
      case 'projects':
        return (
          <ProjectsApp
            projects={projects}
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
          />
        );
      case 'skills':
        return <SkillsApp />;
      case 'opensource':
        return <OpenSourceApp />;
      case 'robots':
        return (
          <RobotsApp
            robotVideos={robotVideos}
            activeRobotVideoIndex={activeRobotVideoIndex}
            setActiveRobotVideoIndex={setActiveRobotVideoIndex}
          />
        );
      case 'competitions':
        return <CompetitionsApp />;
      case 'organizations':
        return <OrgsApp />;
      case 'certificates':
        return <CertsApp />;
      case 'contact':
        return <ContactApp />;
      case 'terminal':
        return (
          <div className="terminal-window">
            <div className="terminal-header">Terminal JulienOS</div>
            <div className="terminal-body" ref={terminalRef}>
              {terminalHistory.map((line, i) => (
                <div key={i} className={line.type === 'input' ? 'term-input' : 'term-output'}>
                  {line.type === 'input' ? (
                    <span>
                      <span className="prompt">julien@portfolio:~$</span> {line.text}
                    </span>
                  ) : (
                    <pre>{line.text}</pre>
                  )}
                </div>
              ))}
            </div>
            <form className="terminal-input-line" onSubmit={handleTerminalSubmit}>
              <span className="prompt">julien@portfolio:~$</span>
              <input
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                autoFocus
                spellCheck={false}
              />
            </form>
          </div>
        );
      default:
        return <div>App not found</div>;
    }
  };

  return (
    <div className="desktop-ui">
      {/* Desktop background */}
      <div className="desktop-bg"><BoardArt /></div>
      {/* Film grain overlay */}
      <div className="noise-layer" />
      {/* macOS-style menu bar */}
      <MenuBar />
      {/* Home layer (behind windows, above background) */}
      <div className="home-layer">
        <HomeApp avatarIdle={profileImage} avatarLoading={profileImage} heroImage={heroImage} onOpenLog={() => openWindow('log')} />
      </div>

      {/* Dock */}
      <nav className="dock" aria-label="Applications">
        <span className="dock-ref" aria-hidden="true">J1</span>
        {Object.values(APPS).map((app) => {
          const isOpen = openWindows.some((w) => w.id === app.id);
          return (
            <button
              key={app.id}
              type="button"
              className={`dock-item ${isOpen ? 'is-open' : ''}`}
              data-app={app.id}
              onClick={() => openWindow(app.id)}
              aria-label={isOpen ? `${app.title} (open)` : app.title}
              aria-pressed={isOpen}
            >
              <span className="pin-label" aria-hidden="true">{PIN_LABELS[app.id] || app.title}</span>
              <span className="pin-pad" aria-hidden="true">
                {isOpen && <span className="pin-jumper" />}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Windows */}
      {openWindows
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((win) => (
          <div
            key={win.id}
            className={`window ${win.minimized ? 'minimized' : ''} ${win.maximized ? 'maximized' : ''}`}
            data-win={win.id}
            style={{
              left: win.x,
              top: win.y,
              width: win.width,
              height: win.height,
              zIndex: win.zIndex,
              position: 'absolute',
            }}
            onClick={() => bringToFront(win.id)}
          >
            <div className="window-titlebar" onMouseDown={(e) => !win.maximized && startDrag(win.id, e)} onDoubleClick={() => toggleMaximize(win.id)}>
              <span className="window-title">{win.title}</span>
              {/* Status LEDs: amber minimize, green maximize, red close */}
              <div className="window-controls">
                <button className="win-btn minimize" onClick={() => minimizeWindow(win.id)} onMouseDown={(e) => e.stopPropagation()} title="Minimize" aria-label={`Minimize ${win.title}`} />
                <button className="win-btn maximize" onClick={() => toggleMaximize(win.id)} onMouseDown={(e) => e.stopPropagation()} title={win.maximized ? 'Restore' : 'Expand'} aria-label={`${win.maximized ? 'Restore' : 'Expand'} ${win.title}`} aria-pressed={!!win.maximized} />
                <button className="win-btn close"    onClick={() => closeWindow(win.id)}    onMouseDown={(e) => e.stopPropagation()} title="Close"    aria-label={`Close ${win.title}`} />
              </div>
            </div>
            <div className="window-content">{renderAppContent(win.id)}</div>
            <div className="resize-handle" onMouseDown={(e) => startResize(win.id, e)} />
            <div className="module-header" aria-hidden="true">
              {SIGNALS.map((sig) => <span key={sig} className="module-pin"><i />{sig}</span>)}
            </div>
          </div>
        ))}

      <Wires windows={openWindows} />

    </div>
  );
}

// ===================== Open Source ====================

const PIPELINE_DIAGRAM = `flowchart TD
    J(["You: 'check my PRs' / 'find issues'"]) --> CC
    subgraph MEM["Memory: Obsidian vault"]
        T["OSS tracker<br/>+ progress log"]
        B["Blockers =<br/>learned rules"]
    end
    subgraph AG["Claude Code session"]
        CC["Orchestrator"] --> SCOUT["1. Scout<br/>gh issue + PR search"]
        SCOUT --> GATE{"2. Eligible?<br/>assignment gate · CONTRIBUTING<br/>issue open · no competing PR"}
        GATE -->|no| SKIP["log + skip"]
        GATE -->|yes| FIX["3. Fix in local fork<br/>repro → mirror sibling impl<br/>→ tests / VCR cassettes"]
        FIX --> CHK["4. Repo checks<br/>pre-commit · pytest<br/>generated-docs check"]
    end
    CC <-->|read state / write log| T
    GATE -.-> B
    CHK --> H{"You: approve push?"}
    H -->|yes| PR["5. Push + open PR"]
    subgraph UP["Upstream repo"]
        PR --> BOTS["Review bots<br/>CodeRabbit · Macroscope · veria-ai<br/>Copilot · CodSpeed"]
        PR --> MAINT["Maintainers"]
    end
    BOTS --> SWEEP["6. Sweep<br/>Gmail MCP + gh status"]
    MAINT --> SWEEP
    SWEEP -->|review / red CI / conflicts| FIX
    SWEEP -->|merged| CRED["7. Verify credit<br/>author / Co-authored-by"]
    CRED --> SYNC["8. /sync-profile<br/>resume · README · this site · LinkedIn"]`;

const OSS_PRS = [
  {
    id: '6100', repo: 'pydantic/pydantic-ai', title: 'Streaming support for CohereModel',
    role: 'Author · co-authored with maintainer', merged: 'Nov 2026',
    url: 'https://github.com/pydantic/pydantic-ai/pull/6100',
    problem: 'CohereModel had no request_stream, so agent.run_stream() failed for every Cohere model.',
    did: "Wrote request_stream() and CohereStreamedResponse, which translate Cohere's stream events (content start/delta, tool-call start/delta, message end) into pydantic-ai part events, tracking thinking vs. text per content index. Extracted a reusable _map_api_errors context manager so one error mapper covers both the initial call and stream iteration, and split out _map_cohere_usage so the final stream event reports tokens. The maintainer then unified the request path and peeked the first event so 401/429 errors raise when the stream opens.",
    diagram: `flowchart TD
    U[Agent.run_stream] --> R[CohereModel.request_stream]
    R --> C["_chat(stream=True)<br/>client.chat_stream"]
    C --> P["PeekableAsyncStream<br/>peek inside _map_api_errors"]
    P -->|401 / 429| E[ModelHTTPError]
    P --> S[CohereStreamedResponse]
    S --> M{event type}
    M -->|content-delta| T["text / thinking part"]
    M -->|tool-call start/delta| TC["tool-call part"]
    M -->|message-end| F["finish reason<br/>+ usage"]`,
    learned: 'How agent frameworks normalize provider streams into one event model, and why lazy SDK streams hide errors until the first read.',
  },
  {
    id: '5833', repo: 'pydantic/pydantic-ai', title: 'Cohere silently dropped tool_choice',
    role: 'Author', merged: 'Jun 2026',
    url: 'https://github.com/pydantic/pydantic-ai/pull/5833',
    problem: 'CohereModel never forwarded tool_choice, so "required", "none" or a named tool subset quietly behaved like "auto".',
    did: "Added _get_tool_choice(), which runs the shared resolve_tool_choice canonicalizer and maps it to Cohere's v2 API. Cohere returns 422 for a named tool, so a named subset filters the tools array and sends REQUIRED, matching MistralModel. Added Cohere to the cross-provider tool_choice test matrix with 6 recorded-API cassettes.",
    diagram: `flowchart TD
    MS["ModelSettings.tool_choice"] --> RC["resolve_tool_choice()<br/>shared canonicalizer"]
    RC --> D{canonical value}
    D -->|auto| A["omit: model decides"]
    D -->|required| Q["REQUIRED"]
    D -->|none| N["NONE, tools kept"]
    D -->|named subset| NS["filter tools to subset<br/>+ REQUIRED"]
    A --> API["client.chat"]
    Q --> API
    N --> API
    NS --> API`,
    learned: 'Provider adapters fail silently when one setting is unmapped; a cross-provider test matrix is what catches it.',
  },
  {
    id: '1320', repo: 'sooperset/mcp-atlassian', title: 'Confluence permission-checking MCP tools',
    role: 'Author', merged: 'Jul 2026',
    url: 'https://github.com/sooperset/mcp-atlassian/pull/1320',
    problem: 'Agents had no way to ask "who can see or edit this Confluence space or page?"',
    did: 'Added a PermissionsMixin to ConfluenceFetcher and two read-only tools in a new confluence_permissions toolset: content permission checks (v1 API) and space permission listing (v2 API, cursor pagination). Cloud-only with a clear Server/DC error; toolset metadata, generated docs, unit and e2e tests (+743 lines).',
    diagram: `flowchart TD
    LLM["MCP client / agent"] -->|tool call| SRV["FastMCP server"]
    SRV -->|"toolset gate:<br/>confluence_permissions, read-only"| F["ConfluenceFetcher<br/>+ PermissionsMixin"]
    F -->|v1| CP["POST content/{id}/permission/check"]
    F -->|v2| SP["GET spaces/{id}/permissions<br/>cursor paging"]
    F -.->|Server / DC| X["clear unsupported error"]`,
    learned: 'How an MCP server is layered, from tool registration and toolset gating down to fetcher mixins, and how to design read-only tools safely.',
  },
  {
    id: '1647', repo: 'sooperset/mcp-atlassian', title: 'Tool schemas described the wrong text format',
    role: 'Author', merged: 'Dec 2026',
    url: 'https://github.com/sooperset/mcp-atlassian/pull/1647',
    problem: 'With DISABLE_JIRA_MARKUP_TRANSLATION set, text reaches Jira verbatim and Server/DC stores wiki markup, but 7 write tools still told the model their fields were Markdown. The model wrote what the schema asked for, and literal Markdown landed in tickets.',
    did: "Built the field descriptions through a _body_format() helper that switches on the setting, and moved the flag into one markup_translation_disabled() predicate shared by JiraConfig and the schemas so they cannot drift. Switched the update_issue worked example too, since examples are what models copy. Default output stays byte-identical to main. 8 regression tests, 7 of which fail on the old code. Fixed all 3 points of the maintainer's review before it merged.",
    diagram: `flowchart TD
    ENV["DISABLE_JIRA_MARKUP_TRANSLATION"] --> P["markup_translation_disabled()<br/>one shared predicate"]
    P --> CFG["JiraConfig<br/>conversion layer"]
    P --> SCH["_body_format()<br/>tool schema text"]
    SCH --> D{flag set?}
    D -->|no| MD["Markdown, unchanged"]
    D -->|yes| WM["Server/DC: wiki markup<br/>Cloud: Markdown"]
    MD --> LLM["LLM writes what<br/>the schema says"]
    WM --> LLM`,
    learned: "For an LLM tool, the schema description is part of the behaviour. Two code paths that must agree should read one predicate, with a test pinning them together.",
  },
  {
    id: '1481', repo: 'sooperset/mcp-atlassian', title: 'Cross-request credential validation cache',
    role: 'Co-author (from my #1423)', merged: 'Jul 2026',
    url: 'https://github.com/sooperset/mcp-atlassian/pull/1481',
    problem: 'In multi-user HTTP mode every request re-validated its token. Behind a WAF that traffic got 429-throttled and surfaced as "invalid token". A TTLCache for exactly this was declared but never used.',
    did: 'Wired a cross-request cache into _create_and_validate(), keyed on (service, sha256(credential)) so raw tokens are never stored, with a configurable TTL (default 5 min) and no caching of failures. The maintainer consolidated it with a parallel fix that adds target scoping, shared in-flight validation and explicit 429 reporting.',
    diagram: `sequenceDiagram
    participant C as Client request
    participant D as _create_and_validate
    participant K as TTL cache (sha256 key)
    participant A as Atlassian API
    C->>D: request with PAT / OAuth token
    D->>K: lookup (service, target, sha256(token))
    alt hit, within 5 min
        K-->>D: valid
    else miss
        D->>A: GET myself / user/current
        A-->>D: 200 OK
        D->>K: store (success only)
    end
    D-->>C: fetcher ready`,
    learned: 'Finding dead code, never using raw secrets as cache keys, and never reporting a rate limit as an auth failure.',
  },
  {
    id: '1469', repo: 'sooperset/mcp-atlassian', title: 'Non-image Jira attachments rejected by MCP clients',
    role: 'Co-author (from my #1424)', merged: 'Jul 2026',
    url: 'https://github.com/sooperset/mcp-atlassian/pull/1469',
    problem: 'Every attachment came back as an EmbeddedResource blob; clients like Claude Desktop only accept image MIME types there, so ZIPs and documents silently vanished.',
    did: 'Traced it to how results were typed, not fetched. Images keep EmbeddedResource; everything else returns TextContent with a JSON envelope (filename, mimeType, base64 content). The maintainer re-landed it with Co-authored-by credit.',
    diagram: `flowchart TD
    T["jira_download_attachments"] --> G["fetch + base64 encode"]
    G --> I{is image?}
    I -->|yes| ER["EmbeddedResource<br/>image MIME"]
    I -->|no| TX["TextContent<br/>JSON: filename, mimeType,<br/>base64 content"]
    ER --> CL["MCP client accepts"]
    TX --> CL`,
    learned: "MCP content types are part of a tool's contract with the client. Separate \"data is wrong\" from \"data is typed wrong\" before fixing.",
  },
];

function OpenSourceApp() {
  return (
    <div className="oss-app">
      <h2 className="section-title">Open Source</h2>
      <div className="section-divider"></div>
      <p className="par">
        6 merged pull requests to production AI-agent frameworks (pydantic-ai and mcp-atlassian). Below: how I ship them, then what each one changed.
      </p>

      <section className="oss-pipeline">
        <h3 className="job-title">How I ship PRs: a human-in-the-loop agent pipeline</h3>
        <p className="job-description">
          Claude Code does the engineering, my Obsidian vault is its long-term memory (a tracker every sweep reads first and logs to), and I gate anything public.
        </p>
        <div className="oss-diagram"><Mermaid code={PIPELINE_DIAGRAM} /></div>
        <ul className="job-description oss-why">
          <li><strong>Gates before code.</strong> Major AI repos now auto-close unassigned PRs and popular bugs draw competing patches within hours, so eligibility is checked before the bug is even read.</li>
          <li><strong>The vault is the memory.</strong> Sessions are stateless; the tracker lets a sweep months later resume exactly where the last one stopped.</li>
          <li><strong>A human on every outward action.</strong> The agent fixes, tests and drafts; I approve pushes. Review bots feed the fix loop and get answered with code.</li>
          <li><strong>The loop ends at credit.</strong> A merge counts only once the squash commit carries my authorship or Co-authored-by.</li>
        </ul>
      </section>

      {OSS_PRS.map((pr) => (
        <section key={pr.id} className="oss-pr">
          <h3 className="job-title">
            <a href={pr.url} target="_blank" rel="noreferrer" className="subtle-link">{pr.repo} #{pr.id}</a>: {pr.title}
          </h3>
          <p className="job-date"><span className="date-range">Merged {pr.merged}</span><span>{pr.role}</span></p>
          <p className="job-description"><strong>Problem:</strong> {pr.problem}</p>
          <p className="job-description"><strong>What I did:</strong> {pr.did}</p>
          <div className="oss-diagram"><Mermaid code={pr.diagram} /></div>
          <p className="job-description"><strong>Takeaway:</strong> {pr.learned}</p>
        </section>
      ))}
    </div>
  );
}

// ===================== Skill Graph ====================

// Self-rated: 1 Aware, 2 Working, 3 Proficient, 4 Advanced, 5 Expert.
// `at` = where it was used (keys of SKILL_SOURCES). Edit levels here; everything else derives.
const SKILL_LEVELS = ['', 'Aware', 'Working', 'Proficient', 'Advanced', 'Expert'];
const SKILL_SOURCES = {
  coop: 'Co-operators',
  csl: 'Cyber Science Lab',
  usra: 'NSERC USRA',
  athena: 'AthenaGuard',
  oss: 'Open source',
  proj: 'Projects',
};
const SKILL_TREE = [
  { discipline: 'AI / ML', groups: [
    { name: 'LLM robustness', skills: [
      ['Adversarial QA benchmarks', 4, ['usra']],
      ['Jailbreak attacks', 4, ['csl']],
      ['RL defenses (SB3, Gymnasium)', 3, ['csl']],
      ['VLM defenses (BLIP-2, LLaVA)', 3, ['csl']],
    ]},
    { name: 'Retrieval & NLP', skills: [
      ['RAG / multi-hop retrieval', 4, ['usra', 'proj']],
      ['Dataset generation (spaCy, NLTK)', 3, ['usra']],
      ['Multi-task learning', 3, ['usra']],
      ['Knowledge-graph embeddings', 2, ['usra']],
    ]},
    { name: 'Models & serving', skills: [
      ['PyTorch', 3, ['csl', 'proj']],
      ['scikit-learn classifiers', 3, ['coop', 'athena']],
      ['Local LLM inference', 3, ['proj']],
      ['ONNX serving', 2, ['csl']],
      ['MLflow tracking', 2, ['coop']],
      ['Triton GPU kernels', 2, ['proj']],
    ]},
    { name: 'Agents', skills: [
      ['Agent frameworks & MCP', 4, ['oss', 'proj']],
      ['Agentic eval loops', 3, ['proj']],
    ]},
  ]},
  { discipline: 'Security', groups: [
    { name: 'Detection', skills: [
      ['Splunk SPL & ingestion', 3, ['coop']],
      ['Phishing detection models', 2, ['athena']],
    ]},
    { name: 'Identity & audit', skills: [
      ['Azure AD hygiene', 3, ['coop']],
      ['IGA / PAM', 2, ['coop']],
      ['SOC 2 evidence', 2, ['coop']],
    ]},
  ]},
  { discipline: 'Cloud & Infra', groups: [
    { name: 'Platforms', skills: [
      ['Azure', 3, ['coop']],
      ['AWS', 2, ['coop']],
      ['Linux self-hosting', 3, ['proj']],
    ]},
    { name: 'Delivery', skills: [
      ['Docker', 3, ['coop', 'proj']],
      ['Kubernetes (AKS) + ArgoCD', 2, ['coop']],
      ['Terraform', 2, ['coop']],
      ['PostgreSQL migrations', 2, ['coop']],
    ]},
  ]},
  { discipline: 'Software', groups: [
    { name: 'Languages', skills: [
      ['Python', 4, ['coop', 'csl', 'usra', 'athena', 'oss', 'proj']],
      ['PowerShell', 3, ['coop']],
      ['JavaScript / React', 3, ['proj']],
      ['C / C++ (embedded)', 3, ['proj']],
      ['.NET', 2, ['coop']],
    ]},
    { name: 'Services & tooling', skills: [
      ['FastAPI', 4, ['coop', 'csl']],
      ['Jira / Confluence automation', 4, ['coop']],
      ['Git & OSS review workflow', 4, ['oss']],
      ['ServiceNow & Graph API', 3, ['coop']],
      ['Flask', 2, ['athena']],
      ['Flutter', 1, ['athena']],
    ]},
  ]},
  { discipline: 'Hardware & Robotics', groups: [
    { name: 'Embedded', skills: [
      ['ESP32 / Arduino firmware', 4, ['proj']],
      ['Sensors (EMG, RFID, encoders)', 3, ['proj']],
      ['SPI displays & device trees', 2, ['proj']],
    ]},
    { name: 'Robotics', skills: [
      ['ROS 2', 3, ['proj']],
      ['Inverse kinematics', 2, ['proj']],
      ['Industrial arms (ABB IRB-120)', 2, ['proj']],
    ]},
  ]},
];

function SkillPips({ level }) {
  return (
    <span className="skill-pips" aria-label={`Level ${level} of 5: ${SKILL_LEVELS[level]}`}>
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={i <= level ? 'on' : ''} />)}
    </span>
  );
}

const DISCIPLINE_COLORS = ['#e3bd6a', '#d9665a', '#5b9bd5', '#6fbf8a', '#b48ad8'];

// Radial tree: leaves spaced evenly around the circle (with a gap between disciplines),
// each parent sits at the mean angle of its children.
function layoutSkillGraph() {
  const R = [0, 95, 190, 285];
  const leafCount = SKILL_TREE.reduce((n, d) => n + d.groups.reduce((m, g) => m + g.skills.length, 0), 0);
  const gap = 1.5; // empty leaf slots between disciplines
  const step = (2 * Math.PI) / (leafCount + gap * SKILL_TREE.length);
  const pt = (a, r) => [Math.cos(a - Math.PI / 2) * r, Math.sin(a - Math.PI / 2) * r];
  let slot = 0;
  const nodes = []; const links = [];
  SKILL_TREE.forEach((d, di) => {
    const color = DISCIPLINE_COLORS[di];
    const groupNodes = d.groups.map((g) => {
      const leaves = g.skills.map(([name, level, at]) => ({ name, level, at, color, depth: 3, a: (slot++ + 0.5) * step }));
      const a = leaves.reduce((t, l) => t + l.a, 0) / leaves.length;
      return { name: g.name, color, depth: 2, a, leaves };
    });
    slot += gap;
    const disc = { name: d.discipline, color, depth: 1, a: groupNodes.reduce((t, g) => t + g.a, 0) / groupNodes.length };
    nodes.push(disc);
    links.push({ from: { a: disc.a, depth: 0 }, to: disc, color, at: groupNodes.flatMap((g) => g.leaves.flatMap((l) => l.at)) });
    groupNodes.forEach((g) => {
      nodes.push(g);
      links.push({ from: disc, to: g, color, at: g.leaves.flatMap((l) => l.at) });
      g.leaves.forEach((l) => { nodes.push(l); links.push({ from: g, to: l, color, at: l.at }); });
    });
  });
  const path = ({ from, to }) => {
    const rm = (R[from.depth] + R[to.depth]) / 2;
    const [x0, y0] = pt(from.a, R[from.depth]); const [x1, y1] = pt(from.a, rm);
    const [x2, y2] = pt(to.a, rm); const [x3, y3] = pt(to.a, R[to.depth]);
    return `M${x0},${y0}C${x1},${y1} ${x2},${y2} ${x3},${y3}`;
  };
  return { nodes: nodes.map((n) => ({ ...n, xy: pt(n.a, R[n.depth]) })), links: links.map((l) => ({ ...l, d: path(l) })) };
}
const SKILL_GRAPH = layoutSkillGraph();

function SkillGraph({ used }) {
  const [hover, setHover] = useState(null);
  return (
    <div className="skill-graph">
      <svg viewBox="-500 -500 1000 1000" role="img" aria-label="Radial skill graph: five disciplines branching into sub-skills, sized by self-rated level">
        {SKILL_GRAPH.links.map((l, i) => (
          <path key={i} d={l.d} stroke={l.color} className={used(l.at) ? 'sg-link' : 'sg-link dim'} />
        ))}
        {SKILL_GRAPH.nodes.map((n) => {
          const [x, y] = n.xy;
          if (n.depth < 3) {
            const r = n.depth === 1 ? 9 : 6;
            return (
              <g key={n.name} className="sg-node">
                <circle cx={x} cy={y} r={r} fill={n.color} />
                <text x={x} y={y - r - 6} textAnchor="middle" className={n.depth === 1 ? 'sg-disc' : 'sg-group'}>{n.name}</text>
              </g>
            );
          }
          const deg = (n.a * 180) / Math.PI - 90;
          const flip = n.a > Math.PI;
          const on = used(n.at);
          return (
            <g key={n.name} className={on ? 'sg-leaf' : 'sg-leaf dim'} transform={`translate(${x},${y})`}
              onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(null)}>
              <title>{`${n.name}: Level ${n.level} (${SKILL_LEVELS[n.level]}) · ${n.at.map((k) => SKILL_SOURCES[k]).join(', ')}`}</title>
              <circle r={2 + n.level * 1.4} fill={n.color} />
              <text transform={`rotate(${flip ? deg + 180 : deg})`} x={flip ? -12 : 12} dy="0.32em" textAnchor={flip ? 'end' : 'start'}>{n.name}</text>
            </g>
          );
        })}
        <circle r="34" className="sg-root" />
        <text textAnchor="middle" dy="0.35em" className="sg-root-label">Julien</text>
      </svg>
      <p className="skills-count sg-readout" aria-live="polite">
        {hover ? `${hover.name} · Level ${hover.level} ${SKILL_LEVELS[hover.level]} · ${hover.at.map((k) => SKILL_SOURCES[k]).join(', ')}` : 'Dot size = level. Hover a skill for detail.'}
      </p>
    </div>
  );
}

function SkillsApp() {
  const [source, setSource] = useState('all');
  const [view, setView] = useState('graph');
  const used = (at) => source === 'all' || at.includes(source);

  // Ranked view: strength = mean of a discipline's 3 strongest skills in the current filter,
  // so a few Aware-level extras don't bury depth. Ties go to the broader discipline.
  const ranked = SKILL_TREE.map(({ discipline, groups }) => {
    const levels = groups.flatMap((g) => g.skills).filter(([, , at]) => used(at)).map(([, l]) => l).sort((a, b) => b - a);
    const top = levels.slice(0, 3);
    return { discipline, count: levels.length, avg: top.length ? top.reduce((a, b) => a + b, 0) / top.length : 0 };
  }).sort((a, b) => b.avg - a.avg || b.count - a.count);
  const total = SKILL_TREE.flatMap((d) => d.groups.flatMap((g) => g.skills)).filter(([, , at]) => used(at)).length;

  return (
    <div className="skills-app">
      <h2 className="section-title">Skill Graph</h2>
      <div className="section-divider"></div>
      <p className="par">
        Everything I work with, across five disciplines, self-rated 1 (Aware) to 5 (Expert). Pick a role to light up the skills I used there.
      </p>

      <div className="skills-controls">
        <div className="skills-filter" role="group" aria-label="Filter by experience">
          {[['all', 'All'], ...Object.entries(SKILL_SOURCES)].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={source === key} onClick={() => setSource(key)}>{label}</button>
          ))}
        </div>
        <div className="skills-filter" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'graph'} onClick={() => setView('graph')}>Graph</button>
          <button type="button" aria-pressed={view === 'tree'} onClick={() => setView('tree')}>List</button>
          <button type="button" aria-pressed={view === 'ranked'} onClick={() => setView('ranked')}>Ranked</button>
        </div>
      </div>
      <p className="skills-count">{total} skills{source === 'all' ? '' : ` used at ${SKILL_SOURCES[source]}`}</p>

      {view === 'graph' && <SkillGraph used={used} />}
      {view === 'tree' && (
        <div className="skills-tree">
          {SKILL_TREE.map(({ discipline, groups }) => (
            <section key={discipline} className="skills-discipline">
              <h3 className="job-title">{discipline}</h3>
              {groups.map((g) => (
                <div key={g.name} className="skills-group">
                  <h4>{g.name}</h4>
                  <ul>
                    {g.skills.map(([name, level, at]) => (
                      <li key={name} className={used(at) ? '' : 'dim'} title={at.map((k) => SKILL_SOURCES[k]).join(', ')}>
                        <span>{name}</span><SkillPips level={level} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
      {view === 'ranked' && (
        <ul className="skills-ranked" aria-label="Disciplines ranked by the mean of their 3 strongest skills">
          {ranked.map(({ discipline, avg, count }) => (
            <li key={discipline}>
              <span className="skills-ranked-name">{discipline}</span>
              <span className="skills-bar"><span style={{ width: `${(avg / 5) * 100}%` }} /></span>
              <span className="skills-ranked-val">{count ? avg.toFixed(1) : '–'} <small>({count} skills)</small></span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ===================== Dev-board theme ====================

// Silkscreen labels for the J1 pin header, short enough to fit one pin.
const PIN_LABELS = {
  about: 'ABOUT', log: 'LOG', experience: 'EXP', research: 'RESEARCH',
  projects: 'PROJECTS', skills: 'SKILLS', opensource: 'OSS', robots: 'ROBOTS', competitions: 'COMPS',
  organizations: 'ORGS', certificates: 'CERTS', contact: 'CONTACT', terminal: 'TERM',
};

// Each window is an I2C display module wired to its J1 pin: one ribbon per visible window.
const SIGNALS = ['GND', 'VCC', 'SCL', 'SDA'];
const WIRE_COLORS = ['#4d5350', '#b5473d', '#c4a23c', '#4a7cbc'];

// Endpoints are measured from the real pins every frame while a window is visible,
// so ribbons follow drag, resize and maximize without hooking each of them.
// ponytail: rAF loop + querySelector per frame; fine for 12 windows, cache nodes if it ever profiles hot.
function Wires({ windows }) {
  const svgRef = useRef(null);
  const ids = windows.filter((w) => !w.minimized).map((w) => w.id);
  const key = ids.join(',');
  useEffect(() => {
    if (!key) return undefined;
    let raf;
    const tick = () => {
      for (const id of key.split(',')) {
        const pad = document.querySelector(`.dock-item[data-app="${id}"] .pin-pad`);
        const pins = document.querySelectorAll(`.window[data-win="${id}"] .module-pin i`);
        if (!pad || !pins.length) continue;
        const p = pad.getBoundingClientRect();
        pins.forEach((pin, i) => {
          const path = svgRef.current && svgRef.current.querySelector(`[data-w="${id}-${i}"]`);
          if (!path) return;
          const r = pin.getBoundingClientRect();
          const sx = r.left + r.width / 2;
          const sy = r.top + r.height / 2;
          const ex = p.left + p.width / 2 + (i - 1.5) * 5;
          const ey = p.top - 8;
          const dy = Math.max(40, Math.abs(ey - sy) / 2);
          path.setAttribute('d', `M${sx},${sy} C${sx},${sy + dy} ${ex},${ey - dy} ${ex},${ey}`);
        });
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return (
    <svg ref={svgRef} className="wires" aria-hidden="true">
      {ids.map((id) => SIGNALS.map((sig, i) => (
        <path key={`${id}-${sig}`} data-w={`${id}-${i}`} stroke={WIRE_COLORS[i]} />
      )))}
    </svg>
  );
}

// Background: the page is an ESP32-style dev board, kept faint so the content leads.
function BoardArt() {
  return (
    <svg className="board-art" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#1d2723" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0,560 H90 L120,530 H300" />
        <path d="M1280,250 H1180 L1150,280 V420" />
        <path d="M640,800 V720 L670,690 H900" />
        <path d="M0,180 H60 L80,160 H200" />
      </g>
      <g fill="#121715" stroke="#1d2723" strokeWidth="2.5">
        <circle cx="300" cy="530" r="5" /><circle cx="1150" cy="420" r="5" />
        <circle cx="900" cy="690" r="5" /><circle cx="200" cy="160" r="5" />
      </g>
      <g opacity="0.35" fill="#d4ab52">
        <rect x="34" y="260" width="16" height="16" />
        {[296, 324, 352, 380, 408].map((y) => <circle key={y} cx="42" cy={y} r="8" />)}
        {[520, 548, 576, 604].map((y) => <circle key={y} cx="1238" cy={y} r="8" />)}
      </g>
      <path d="M1040,96 H1052 V56 H1066 V96 H1080 V56 H1094 V96 H1108 V56 H1122 V96 H1136 V56 H1150 V96 H1162"
        fill="none" stroke="#5c4f2c" strokeWidth="3" />
      {[[28, 28], [1252, 28], [28, 772], [1252, 772]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="12" fill="#c9a04c" />
          <circle cx={x} cy={y} r="6.5" fill="#050605" />
        </g>
      ))}
    </svg>
  );
}

// ===================== Sub-app components ====================

function MenuBar() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const fmt = time.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' });
  const date = time.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <div className="menu-bar">
      <span className="menu-bar-left">
        <span className="menu-bar-indicator" aria-hidden="true" />
        julien@portfolio
      </span>
      <div className="menu-bar-right">
        <span>{date}</span>
        <span className="menu-bar-clock">{fmt}</span>
      </div>
    </div>
  );
}

const SUGGESTED_QUESTIONS = [
  'Why should we hire you as an AI engineering intern?',
  'What have you published?',
  "What's the hardest system you've shipped?",
  'What cloud work have you done in production?',
];

// Home-page chat over the RAG. Answers come back in my voice (see PERSONA in
// the RAG repo's queryrun.py).
function AskMe() {
  const [messages, setMessages] = useState([]); // { role: 'user' | 'me' | 'error', text }
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, loading]);

  const send = async (question) => {
    const q = question.trim();
    if (!q || loading) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setLoading(true);
    try {
      const { text } = await askRag(q);
      setMessages((m) => [...m, { role: 'me', text }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'error', text: err.message }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ask" aria-label="Ask me anything">
      <p className="ask-label">Ask me anything. Answers come from my resume, papers, and GitHub.</p>
      {(messages.length > 0 || loading) && (
        <div className="ask-log" ref={logRef} aria-live="polite">
          {messages.map((m, i) => (
            <p key={i} className={`ask-msg ask-${m.role}`}>{m.text}</p>
          ))}
          {loading && <p className="ask-msg ask-me ask-thinking">Thinking…</p>}
        </div>
      )}
      <form className="ask-form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
          placeholder="Ask anything, or paste a job description…"
          aria-label="Your question"
          maxLength={4000}
          rows={1}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>Ask</button>
      </form>
      {messages.length === 0 && (
        <div className="ask-suggestions">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button key={q} type="button" className="tech-badge" onClick={() => send(q)} disabled={loading}>{q}</button>
          ))}
        </div>
      )}
    </section>
  );
}

// Each number is measured: FalseCoTQA paper, the Co-operators model's test set, the Triton benchmark.
const HIGHLIGHTS = [
  { tag: 'RESEARCH', value: '−30%', note: '5 papers · 2× NSERC',
    text: 'QA accuracy when a model gets a plausible but wrong reasoning chain. FalseCoTQA, first author, SIGIR-AP 2025 best paper nominee.' },
  { tag: 'PRODUCTION', value: '96.9%', note: 'a human approves every action',
    text: 'Test accuracy of the email triage model I shipped at Co-operators. Runs on AKS, deploys through ArgoCD.' },
  { tag: 'AGENTS', value: '1.16×', note: 'next: agents that verify themselves',
    text: 'Speedup over PyTorch on softmax from an agent that writes, tests and profiles its own Triton kernels.' },
];

// Visible on the home page (not only inside windows) so search engines can read them.
// Titles and links mirror ResearchApp; update both when a paper is added.
const PAPERS = [
  { title: 'From Hints to Answers: Uncertainty-Aware LLM-Guided Retrieval for Multi-Hop Question Answering', venue: 'Canadian AI 2026 (PMLR v318)', href: 'https://proceedings.mlr.press/v318/alavi26a.html' },
  { title: 'Cause-Conditioned Multi-Task Learning for Answerable Question Suggestion in MRC', venue: 'Canadian AI 2026 (PMLR v318)', href: 'https://proceedings.mlr.press/v318/moradisani26a.html' },
  { title: 'FalseCoTQA: Adversarial Multi-Hop QA via Knowledge-Grounded False Chains of Thought', venue: 'SIGIR-AP 2025 · first author · best paper nominee', href: 'https://dl.acm.org/doi/pdf/10.1145/3767695.3769494' },
  { title: 'Uncovering the Persuasive Fingerprint of LLMs in Jailbreaking Attacks', venue: 'CIKM 2025', href: 'https://dl.acm.org/doi/pdf/10.1145/3746252.3760929' },
  { title: 'UnAnswGen: A Systematic Approach for Generating Unanswerable Questions in Machine Reading Comprehension', venue: 'SIGIR-AP 2024', href: 'https://dl.acm.org/doi/pdf/10.1145/3673791.3698413' },
];

const WORK = [
  { role: 'Cloud Engineer and Administrator', org: 'Co-operators', when: 'Jan 2026 to Dec 2026' },
  { role: 'Research Assistant, Cyber Science Lab', org: 'University of Guelph', when: 'May 2025 to now' },
  { role: 'NSERC USRA research intern (twice)', org: 'University of Guelph', when: '2024 and 2025' },
];

function HomeApp({ heroImage, onOpenLog }) {
  return (
    <div className="home-app">
      <div className="hero-container">
        <div className="hero-text">
          <p className="hero-eyebrow">rst:0x1 (POWERON) · boot ok</p>
          <h1 className="hero-title">Julien Serbanescu</h1>
          <p className="hero-subtitle">I find where AI breaks, then build agents that hold up.</p>
          {/* The quotable fact line: same wording as llms.txt, the JSON-LD description and every profile bio */}
          <p className="hero-facts">Computer engineering student at the University of Guelph. 5 papers on where LLMs fail (SIGIR-AP, CIKM, Canadian AI; one a SIGIR-AP 2025 best paper nominee), ML in production at Co-operators, merged PRs in pydantic-ai and mcp-atlassian.</p>

          <AskMe />

          <div className="hero-links">
            <a href="https://www.linkedin.com/in/julien-serbanescu-6ba52a241/" target="_blank" rel="noopener noreferrer" className="hero-link-btn">LinkedIn</a>
            <a href="https://github.com/Julien-ser" target="_blank" rel="noopener noreferrer" className="hero-link-btn">GitHub</a>
            <a href="https://scholar.google.com/citations?user=mnpXcUwAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" className="hero-link-btn">Scholar</a>
          </div>
        </div>
        <div className="profile-container">
          <div className="profile-photo">
            <div className="profile-ring" aria-hidden="true" />
            <a href="https://www.linkedin.com/in/julien-serbanescu-6ba52a241/" target="_blank" rel="noopener noreferrer" className="profile-link">
              <img src={heroImage} alt="Julien Serbanescu" className="profile-image" />
            </a>
          </div>
          <button type="button" className="hero-link-btn hero-link-log" onClick={onOpenLog}>Captain's Log</button>
          <LogIntroButton />
        </div>
      </div>
      <section className="chip-cards" aria-label="Highlights">
        {HIGHLIGHTS.map((h) => (
          <article key={h.tag} className="chip-card">
            <span className="chip-tag">{h.tag}</span>
            <span className="chip-value">{h.value}</span>
            <p className="chip-text">{h.text}</p>
            <span className="chip-note">{h.note}</span>
          </article>
        ))}
      </section>
      <div className="datasheet">
        <section className="datasheet-block" aria-labelledby="papers-h">
          <h2 id="papers-h" className="datasheet-h">Papers</h2>
          <ol className="datasheet-list">
            {PAPERS.map((p) => (
              <li key={p.href}>
                <a href={p.href} target="_blank" rel="noopener noreferrer">{p.title}</a>
                <span className="datasheet-meta">{p.venue}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="datasheet-block" aria-labelledby="work-h">
          <h2 id="work-h" className="datasheet-h">Work</h2>
          <ul className="datasheet-list">
            {WORK.map((w) => (
              <li key={w.role}>
                <span className="datasheet-role">{w.role}</span>
                <span className="datasheet-meta">{w.org} · {w.when}</span>
              </li>
            ))}
          </ul>
        </section>
        {/* Real links to the static log pages (scripts/build-log-pages.mjs) so crawlers find them */}
        <section className="datasheet-block datasheet-wide" aria-labelledby="log-h">
          <h2 id="log-h" className="datasheet-h">Captain's Log · latest</h2>
          <ul className="datasheet-list">
            {LOG_ENTRIES.slice(0, 4).map((e) => (
              <li key={e.slug}>
                <a href={`${import.meta.env.BASE_URL}log/${e.slug}/`}>{e.title}</a>
                <span className="datasheet-meta">Stardate {e.stardate} · {e.date}</span>
              </li>
            ))}
          </ul>
          <a className="datasheet-more" href={`${import.meta.env.BASE_URL}log/`}>All entries →</a>
        </section>
      </div>
    </div>
  );
}

function AboutApp() {
  return (
    <div className="about-app">
      <h2 className="section-title">About Me</h2>
      <div className="section-divider"></div>
      <div className="about-text">
        <p className="par">
          I'm Julien Serbanescu, a Computer Engineering student at the University of Guelph with co-op, minoring in Entrepreneurship. I work on AI, cloud infrastructure and security, and I publish research on where language models fail.
        </p>
        <p className="par">
          As a two-time NSERC USRA recipient, I've conducted research on robust multi-hop question answering with retrieval-augmented LLMs and adversarial robustness in LLMs and CNNs. I co-developed Latent Twin Retrieval (LTR) for evaluating misinformation resilience in QA systems, and built RL-based defenses for LLM jailbreak detection and mitigation.
        </p>
        <p className="par">
          Professionally, I serve as Cloud Engineer and Administrator at Co-Operators, where I optimize Azure infrastructure, automate workflows, and drive compliance initiatives. Previously, I co-founded AthenaGuard, a cybersecurity startup where I architected phishing detection systems using GradientBoost models and built full-stack applications. I also lead the Guelph AI Club and the software subteam of the university's Robotics team, mentoring the next generation of engineers.
        </p>
      </div>
    </div>
  );
}

function ExperienceApp({ coOperatorsLogo, cySciLogo, guelphLogo, athenaGuardLogo }) {
  return (
    <div className="experience-app">
      <h2 className="section-title">Experience</h2>
      <div className="section-divider"></div>

      <div className="experience-item">
        <h3 className="job-title">Cloud Engineer and Administrator</h3>
        <img src={coOperatorsLogo} alt="Co-operators Logo" className="image" />
        <p className="job-date">
          <span className="date-range">Jan 2026 - Present</span>
          <span className="location">Co-Operators, Toronto, ON</span>
        </p>
        <p className="job-description">Cloud infrastructure, security logging and automation at one of Canada's largest insurance cooperatives.</p>
        <ul className="job-highlights">
          <li>Architected an <strong>ML email classifier on AKS</strong>, selecting <strong>LinearSVC + TF-IDF</strong> (96.9% test accuracy) over Naive Bayes and Logistic Regression through <strong>MLflow</strong> experiment tracking. Automated <strong>ServiceNow</strong> ticket creation and deduplication via <strong>Microsoft Graph API</strong> and <strong>.NET</strong>, cutting triage time for the <strong>30+ person CPOE team by 77%</strong> (30 min to under 7 min).</li>
          <li>Engineered a <strong>Splunk Cloud/Enterprise</strong> log ingestion pipeline across <strong>8 IAM servers</strong>, handling <strong>2.5M+ events/day</strong> and <strong>50 GB</strong> of indexed IAM telemetry, with real-time dashboards that auto-generate <strong>ServiceNow</strong> incidents. Extended automated monitoring across <strong>215 Azure</strong> file share instances.</li>
          <li>Recognized for <strong>"Execute with accountability"</strong> after eliminating <strong>233 orphaned service accounts (16.1% reduction)</strong> from <strong>Azure Active Directory</strong> via automated <strong>PowerShell</strong>, strengthening <strong>IGA/PAM</strong> posture.</li>
          <li>Executed a <strong>zero-downtime PostgreSQL v13 to v16</strong> migration using <strong>Terraform (IaC)</strong> across both <strong>Azure</strong> and <strong>AWS</strong>, validating deployments against JFrog Artifactory instances on each cloud.</li>
          <li>Delivered <strong>Python/FastAPI</strong> and <strong>Jinja2</strong> automation across <strong>10+ Jira and Confluence projects</strong> (30+ screens), extended with <strong>4 Rovo agents</strong> running custom system prompts that auto-generate sprint completion reports and retrospectives on close. Mentored a <strong>Kyndryl team of 6+</strong> future Jira admins with ongoing support and how-to recordings; resolved <strong>200+ Jira</strong> and <strong>100+ ServiceNow</strong> tickets.</li>
          <li>Extracted <strong>20 auditor-ready evidence artifacts</strong> spanning <strong>10 SOC 2 controls</strong> (incident management, incident communication, server decommissioning) through targeted <strong>Splunk SPL</strong> and <strong>ServiceNow</strong> queries for external audit review.</li>
        </ul>
      </div>

      <div className="experience-item">
        <h3 className="job-title">Cyber Science Lab Research Assistant</h3>
        <img src={cySciLogo} alt="University of Guelph Logo" className="image" />
        <p className="job-date">
          <span className="date-range">May 2025 - Present</span>
          <span className="location">University of Guelph, Guelph, ON</span>
        </p>
        <p className="job-description">At the Cyber Science Lab I test how language and vision models break under attack, and build reinforcement-learning defenses against LLM jailbreaks.</p>
        <ul className="job-highlights">
          <li>Implemented baseline and inference pipelines for psychologically inspired LLM jailbreak methods, achieving up to <strong>97% attack success rate</strong> and reducing model <strong>perplexity to 23.6</strong> across multiple LLMs.</li>
          <li><a href="https://github.com/CyberScienceLab/Julien-Reinforcement-Learning-for-Real-Time-Jailbreak-Recovery-" target="_blank" rel="noopener noreferrer" className="subtle-link">Developed a real-time, adaptive RL-based defense system</a> against LLM jailbreaks using <strong>Gymnasium</strong> and <strong>Stable Baselines3</strong>, achieving a <strong>96% true positive rate</strong> on malicious prompt detection, with only a <strong>39%</strong> false positive rate. Deployed the trained policy via <strong>ONNX</strong> on <strong>FastAPI</strong> for lightweight, low-latency inference. Developed auto-patching layer using <strong>SentenceTransformers embeddings</strong> for detecting and defending against malicious/harmful prompts.</li>
          <li>Built auto-vaccination for vision-language models (VLMs) that cut attack success rate (ASR): <strong>BLIP-2 (100%→25%)</strong> and <strong>LLaVA (99.2%→6.3%)</strong>, while maintaining task quality and model performance.</li>
        </ul>
      </div>

      <div className="experience-item">
        <h3 className="job-title">USRA AI Research Intern – Robust Multi-hop QA with Retrieval-Augmented LLMs</h3>
        <img src={guelphLogo} alt="University of Guelph Logo" className="image" />
        <p className="job-date">
          <span className="date-range">May 2025 - Aug 2025</span>
          <span className="location">University of Guelph, Guelph, ON</span>
        </p>
        <p className="job-description">Awarded a second NSERC Undergraduate Student Research Award (USRA) and conducted research on robust multi-hop QA using retrieval-augmented language models (RALMs).</p>
        <ul className="job-highlights">
          <li>Developed a <strong>Latent Twin Retrieval (LTR)</strong> method for adversarial entity substitution with knowledge graph DBpedia embeddings.</li>
          <li>Used LTR to create a robustness benchmark for multi-hop QA, injecting factually plausible fabrications that reduced model accuracy by <strong>30%</strong>, exposing reasoning failures in <strong>GPT-3.5 Turbo</strong>, <strong>Mixtral-8x7B</strong>, and <strong>LLaMA 2</strong>.</li>
        </ul>
      </div>

      <div className="experience-item">
        <h3 className="job-title">AthenaGuard CTO and Cofounder</h3>
        <img src={athenaGuardLogo} alt="AthenaGuard Logo" className="image" />
        <p className="job-date">
          <span className="date-range">Aug 2024 - Mar 2025</span>
          <span className="location">AthenaGuard, Guelph, ON</span>
        </p>
        <p className="job-description">AthenaGuard is a startup that uses machine learning to flag suspicious emails, texts and calls. As CTO and cofounder, I lead the development of the core platform and models.</p>
        <ul className="job-highlights">
          <li>Built a Flask web app with OAuth and Flutter SMS detection; trained <strong>GradientBoost</strong> models achieving <strong>87% accuracy</strong> for email/text phishing detection.</li>
        </ul>
      </div>

      <div className="experience-item">
        <h3 className="job-title">USRA AI Research Intern – Machine Reading Comprehension Data and Model Training</h3>
        <img src={guelphLogo} alt="University of Guelph Logo" className="image" />
        <p className="job-date">
          <span className="date-range">May 2024 - Aug 2024</span>
          <span className="location">University of Guelph, Guelph, ON</span>
        </p>
        <p className="job-description">Awarded a NSERC USRA research position, collaborating remotely with master's students on publications.</p>
        <ul className="job-highlights">
          <li><a href="https://github.com/Julien-ser/UnAnswGen" target="_blank" rel="noopener noreferrer" className="subtle-link">Utilized various NLP methods</a> such as <strong>NLTK</strong> and <strong>SpaCy</strong> in Python to generate unanswerable questions, producing <strong>944,326 candidate</strong> questions and refining them into a final dataset of <strong>130,319 instances</strong>.</li>
          <li><a href="https://github.com/Hadis-mrd/Answerable_Suggestion_Model/" target="_blank" rel="noopener noreferrer" className="subtle-link">Designed and implemented a <strong>multi-task learning (MTL)</strong> AI model</a> for classification and generation, <strong>outperforming baseline generative models by 6%</strong> for unanswerability detection and answerable generation.</li>
        </ul>
      </div>
    </div>
  );
}

function ResearchApp() {
  return (
    <div className="research-app">
      <h2 className="section-title">Research History</h2>
      <p className="research-lede">
        Five peer-reviewed conference papers on retrieval-augmented reasoning, machine reading
        comprehension, and LLM adversarial robustness.
      </p>

      <div className="experience-item">
        <h3 className="job-title">From Hints to Answers: Uncertainty-Aware LLM-Guided Retrieval for Multi-Hop Question Answering</h3>
        <p className="job-date-location">
          <span className="date-range">2026</span> |
          <span className="location">Canadian AI 2026 (PMLR v318)</span>
        </p>
        <p className="authors">
          Mahdiyar Ali Akbar Alavi, Bita Azad, <strong>Julien Serbanescu</strong>, Fattane Zarrinkalam, Faezeh Ensan
        </p>
        <p className="par">
          An uncertainty-aware retrieval framework in which the model's own confidence signals steer
          evidence gathering across multi-hop question answering, using hints to guide retrieval
          rather than committing to a fixed chain up front.
        </p>
        <div className="pdf-preview">
          <h4>Read the Paper:</h4>
          <div className="pdf-options">
            <a
              href="https://proceedings.mlr.press/v318/alavi26a.html"
              target="_blank"
              rel="noreferrer"
              className="pdf-link preview-link"
            >
              <span className="pdf-icon" aria-hidden="true"></span> View on PMLR
            </a>
          </div>
        </div>
      </div>

      <div className="experience-item">
        <h3 className="job-title">Cause-Conditioned Multi-Task Learning for Answerable Question Suggestion in MRC</h3>
        <p className="job-date-location">
          <span className="date-range">2026</span> |
          <span className="location">Canadian AI 2026 (PMLR v318)</span>
        </p>
        <p className="authors">
          Hadiseh Moradisani, Fattane Zarrinkalam, <strong>Julien Serbanescu</strong>, Zeinab Noorian
        </p>
        <p className="par">
          A joint multi-task framework that classifies why a question is unanswerable across six
          causes (entity swap, number swap, antonym, negation, mutual exclusion, no information)
          while simultaneously generating a revised question the passage can answer. Reader
          ensembles and LLM judges validate the suggestions by majority vote.
        </p>
        <div className="pdf-preview">
          <h4>Read the Paper:</h4>
          <div className="pdf-options">
            <a
              href="https://proceedings.mlr.press/v318/moradisani26a.html"
              target="_blank"
              rel="noreferrer"
              className="pdf-link preview-link"
            >
              <span className="pdf-icon" aria-hidden="true"></span> View on PMLR
            </a>
          </div>
        </div>
      </div>

      <div className="experience-item">
        <h3 className="job-title">FalseCoTQA: Adversarial Multi-Hop QA via Knowledge-Grounded False Chains of Thought</h3>
        <p className="job-date-location">
          <span className="date-range">Sep. 2025</span> |
          <span className="location">SIGIR-AP 2025</span>
        </p>
        <p className="authors">
          <strong>Julien Serbanescu</strong>, Mahdiyar Ali Akbar Alavi, Faezeh Ensan, Fattane Zarrinkalam
        </p>
        <p className="par">
          An adversarial multi-hop QA benchmark that injects knowledge-grounded fabrications into
          reasoning chains, exposing failures that cut accuracy by 30% on GPT-3.5 Turbo,
          Mixtral-8x7B, and LLaMA 2. <strong>Nominated for best paper</strong> at SIGIR-AP 2025.
        </p>
        <div className="pdf-preview">
          <h4>Read the Paper:</h4>
          <div className="pdf-options">
            <a
              href="https://dl.acm.org/doi/pdf/10.1145/3767695.3769494"
              target="_blank"
              rel="noreferrer"
              className="pdf-link preview-link"
            >
              <span className="pdf-icon" aria-hidden="true"></span> View on ACM
            </a>
          </div>
        </div>
      </div>

      <div className="experience-item">
        <h3 className="job-title">Uncovering the Persuasive Fingerprint of LLMs in Jailbreaking Attacks</h3>
        <p className="job-date-location">
          <span className="date-range">Aug. 2025</span> |
          <span className="location">CIKM 2025</span>
        </p>
        <p className="authors">
          Havva Alizadeh Noughabi, <strong>Julien Serbanescu</strong>, Fattane Zarrinkalam, Ali Dehghantanha
        </p>
        <p className="par">
          An investigation of the persuasive patterns large language models fall back on during
          jailbreak attempts, and what those recurring rhetorical signatures reveal about model
          vulnerability.
        </p>
        <div className="pdf-preview">
          <h4>Read the Paper:</h4>
          <div className="pdf-options">
            <a
              href="https://dl.acm.org/doi/pdf/10.1145/3746252.3760929"
              target="_blank"
              rel="noreferrer"
              className="pdf-link preview-link"
            >
              <span className="pdf-icon" aria-hidden="true"></span> View on ACM
            </a>
          </div>
        </div>
      </div>

      <div className="experience-item">
        <h3 className="job-title">UnAnswGen: A Systematic Approach for Generating Unanswerable Questions in Machine Reading Comprehension</h3>
        <p className="job-date-location">
          <span className="date-range">Aug. 2024</span> |
          <span className="location">SIGIR-AP 2024</span>
        </p>
        <p className="authors">
          Hadiseh Moradisani, Fattane Zarrinkalam, <strong>Julien Serbanescu</strong>, Zeinab Noorian
        </p>
        <p className="par">
          A systematic pipeline for generating unanswerable questions, producing 944,326 candidates
          refined into a 130,319-instance dataset for evaluating LLM robustness under incomplete or
          misleading context.
        </p>
        <div className="pdf-preview">
          <h4>Read the Paper:</h4>
          <div className="pdf-options">
            <a
              href="https://dl.acm.org/doi/pdf/10.1145/3673791.3698413"
              target="_blank"
              rel="noreferrer"
              className="pdf-link preview-link"
            >
              <span className="pdf-icon" aria-hidden="true"></span> View on ACM
            </a>
          </div>
        </div>
      </div>

      <div className="experience-item">
        <h3 className="job-title">Google Scholar Profile</h3>
        <p className="par">
          You can explore more of my publications and citations on my <a href="https://scholar.google.com/citations?user=mnpXcUwAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" className="subtle-link">Google Scholar profile</a>.
        </p>
      </div>
    </div>
  );
}

function ProjectsApp({ projects, selectedProjectId, setSelectedProjectId }) {
  const selected = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const selectedIndex = projects.indexOf(selected);
  const go = (step) => setSelectedProjectId(projects[(selectedIndex + step + projects.length) % projects.length].id);
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };
  return (
    <div className="projects-app" tabIndex={0} onKeyDown={onKeyDown}>
      <h2 className="section-title">Projects</h2>
      <div className="section-divider"></div>
      <p className="projects-instruction">Pick a project, or use ← → to browse.</p>
      <div className="project-chips" role="tablist" aria-label="Projects">
        {projects.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={idx === selectedIndex}
            className={`project-chip ${idx === selectedIndex ? 'active' : ''}`}
            onClick={() => setSelectedProjectId(p.id)}
            title={p.title}
          >
            {p.short || p.title.split(':')[0]}
          </button>
        ))}
      </div>
      <div className="project-pager">
        <button type="button" className="pager-btn" onClick={() => go(-1)} aria-label="Previous project">‹ Prev</button>
        <span className="pager-count">{selectedIndex + 1} / {projects.length}</span>
        <button type="button" className="pager-btn" onClick={() => go(1)} aria-label="Next project">Next ›</button>
      </div>
      <div className="carousel-view">
        <div className="carousel-item active" role="tabpanel">
          <h3>{selected.title}</h3>
          <img src={selected.image} alt={selected.alt} className="project-details-image" />
          <p>{selected.description}</p>
          <div className="project-links">
            <a href={selected.href} target="_blank" rel="noreferrer">View Project</a>
            {selected.demoUrl && <a href={selected.demoUrl} target="_blank" rel="noreferrer">Live Demo</a>}
          </div>
        </div>
      </div>
    </div>
  );
}

function RobotsApp({ robotVideos, activeRobotVideoIndex, setActiveRobotVideoIndex }) {
  const activeRobotVideo = robotVideos[activeRobotVideoIndex];
  return (
    <div className="robots-app">
      <h2 className="section-title">Robots and Gadgets</h2>
      <div className="section-divider"></div>
      <p className="projects-instruction">Use dots to select a video.</p>
      {/* Dot nav at top */}
      <div className="carousel-dots">
        {robotVideos.map((video, index) => (
          <button
            key={video.id}
            type="button"
            className={`carousel-dot ${index === activeRobotVideoIndex ? 'active' : ''}`}
            onClick={() => setActiveRobotVideoIndex(index)}
            aria-label={video.title}
          />
        ))}
      </div>
      {/* Carousel main */}
      <div className="carousel-view">
        <div className={`robot-video-frame ${activeRobotVideo.provider ? `is-${activeRobotVideo.provider}` : ''}`}>
          <iframe src={activeRobotVideo.embedUrl} title={activeRobotVideo.title} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
        </div>
        <div className="robot-video-meta">
          <h3>{activeRobotVideo.title}</h3>
          <p>{activeRobotVideo.description}</p>
          <a href={activeRobotVideo.sourceUrl} target="_blank" rel="noreferrer">Open Source Video</a>
          {activeRobotVideo.postUrl && <> · <a href={activeRobotVideo.postUrl} target="_blank" rel="noreferrer">LinkedIn Post</a></>}
          {activeRobotVideo.repoUrl &&<> · <a href={activeRobotVideo.repoUrl} target="_blank" rel="noreferrer">Code on GitHub</a></>}
        </div>
      </div>
    </div>
  );
}

function CompetitionsApp() {
  return (
    <div className="competitions-app">
      <h2 className="section-title">Competitions and Events</h2>
      <div className="section-divider"></div>

      <div className="experience-item">
        <h3 className="job-title">Hackathons</h3>
        <p className="job-date-location">
          <span className="date-range">March 2024 - Jan. 2025</span> |
          <span className="location">University of Waterloo, University of Guelph, University of Toronto, McMaster (Waterloo, Guelph, Toronto, Hamilton, ON)</span>
        </p>
        <ul className="job-highlights">
          <li>
            <strong>HackTheNorth, Canada's biggest hackathon:</strong> Used Dynamsoft, Groq, ExaAI, Flowbite frontend, and Flask bridging for a web app that scanned NDC medicine codes and answered general questions about medicines.
            <a href="https://devpost.com/software/medisense-x3f5ul" target="_blank" rel="noopener noreferrer" className="subtle-link">Learn more</a>
          </li>
          <li>
            <strong>GenesisAI Hackathon UofT, largest AI hackathon:</strong> Used PyTorch, Transformers, Django, and Javascript, HTML, CSS frontend to create a software assistant for the elderly and others suffering from loneliness.
            <a href="https://devpost.com/software/s-a-m-67ho5f" target="_blank" rel="noopener noreferrer" className="subtle-link">Learn more</a>
          </li>
          <li>
            <strong>GDSC Guelph Hackathon UofG:</strong> Used Tensorflow, JS, Gemini API for JS, and Flask to make a Chrome extension providing AI insights into LinkedIn pages, including sector prediction, conversation tips, and overall summaries.
            <a href="https://devpost.com/software/justin" target="_blank" rel="noopener noreferrer" className="subtle-link">Learn more</a>
          </li>
          <li>
            <strong>DeltaHacks XI McMaster:</strong> Constructed a software that scans garbage using Roboflow, YOLO, Streamlit and OpenCV, and gives the proper recycling category and reusability methods using OpenAI api, using a ReactJS frontend.
            <a href="https://devpost.com/software/bin-there-ai" target="_blank" rel="noopener noreferrer" className="subtle-link">Learn more</a>
            <div className="demo-video">
              <h4>Watch Demo</h4>
              <iframe src="https://www.youtube.com/embed/0-X8YIOtzBA" title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
            </div>
          </li>
          <li>
            <strong>GenesisAI 2025:</strong> MCP Research dashboard (Cohere, Pinecone) Synthia.
            <a href="https://devpost.com/software/synthia-by-nuvelaai" target="_blank" rel="noopener noreferrer" className="subtle-link">Learn more</a>
            <div className="demo-video">
              <h4>Watch Demo</h4>
              <iframe src="https://www.youtube.com/embed/qqNyOJyrqvU" title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
            </div>
          </li>
          <li>
            <strong>GDSC Hacks 2025:</strong> A2A emotional/task framework Neuralbloom.
            <a href="https://devpost.com/software/neuralbloom" target="_blank" rel="noopener noreferrer" className="subtle-link">Learn more</a>
            <div className="demo-video">
              <h4>Watch Demo</h4>
              <iframe src="https://www.youtube.com/embed/BAi9m_QdGBs" title="YouTube video player" frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
            </div>
          </li>
        </ul>
      </div>

      <div className="experience-item">
        <h3 className="job-title">Crack The Code, CyberSci Regionals</h3>
        <p className="job-date-location">
          <span className="date-range">Nov. 2024</span> |
          <span className="location">Canada Cyber Foundry, Guelph & KPMG Office, Toronto, ON</span>
        </p>
        <ul className="job-highlights">
          <li>
            <strong>Crack The Code Ontario:</strong> Performed queries on Splunk using its search process language (SPL) to traverse logs and locate information about attacks and malicious code in version control systems like GitHub.
          </li>
          <li>
            <strong>CyberSci Regionals:</strong> Using a Kali VM and OpenVPN, navigated localhost files, manipulated file types for proper upload, and used tools like Burp Suite and htop to locate malicious files and processes in an SSH server.
          </li>
        </ul>
      </div>
    </div>
  );
}

function OrgsApp() {
  return (
    <div className="orgs-app">
      <h2 className="section-title">Organizations</h2>
      <div className="section-divider"></div>
      <div className="experience-section">
        <div className="experience-item">
          <h3 className="job-title">Guelph AI Club – Technical Lead and President</h3>
          <div className="job-date-location">
            <span className="date-range">Jan 2024 - Present</span>
            <span className="location">University of Guelph, Guelph, ON</span>
          </div>
          <div className="job-description">
            <p>Led workshops on <strong>scikit-learn, Hugging Face, PyTorch</strong>, and <strong>Google Colab/Kaggle</strong>; mentored beginners and promoted ethical AI practices to <strong>20+ members</strong></p>
          </div>
        </div>

        <div className="experience-item">
          <h3 className="job-title">CyberSecurity Club – Jarvis AI Project Lead</h3>
          <div className="job-date-location">
            <span className="date-range">Jan 2024 - Mar 2024</span>
            <span className="location">University of Guelph, Guelph, ON</span>
          </div>
          <div className="job-description">
            <p><a href="https://github.com/Julien-ser/Jarvis-ai-TTE" target="_blank" rel="noopener noreferrer">Built a gesture-controlled AI assistant</a> using <strong>OpenAI API, SpeechRecognition, Mediapipe, and OpenCV</strong>; showcased at <strong>IBM Toronto Tech Expo</strong></p>
          </div>
        </div>

        <div className="experience-item">
          <h3 className="job-title">UoG Robotics Team – Software Subteam Leader</h3>
          <div className="job-date-location">
            <span className="date-range">Sep 2023 - Present</span>
            <span className="location">University of Guelph, Guelph, ON</span>
          </div>
          <div className="job-description">
            <p>Leading a <strong>10 member</strong> software team for CIRC (Canadian International Rover Challenge) using <strong>Docker, Python, YOLO, Webots, ROS (Robot Operating System)</strong>, and coordinating across sub-teams with <strong>GitHub</strong> workflows</p>
            <ul className="job-highlights">
              <li>
                <a href="https://github.com/ugrt/docker-container" target="_blank" rel="noopener noreferrer" className="subtle-link">Built a <strong>Docker + Docker Compose</strong> dev environment</a> based on <strong>ROS 2 Humble</strong> (<code>ros:humble-ros-base</code>) with <strong>NiceGUI</strong> support, standardizing the team's development workflow and eliminating environment drift across contributors' machines for the CIRC competition.
              </li>
              <li>
                <a href="https://github.com/ugrt/dynamixel-control" target="_blank" rel="noopener noreferrer" className="subtle-link">Implemented a full <strong>inverse kinematics pipeline</strong></a> for a 5-motor <strong>Dynamixel</strong> rover arm using <strong>Denavit-Hartenberg</strong> forward kinematics and <strong>law-of-cosines 2R IK</strong> with wrist decoupling (joints: dual shoulder, elbow, dual wrist; L1=L2=437 mm). Built a <strong>ROS 2</strong> teleoperation node (<code>dynajoy</code>) with live-switchable velocity and Cartesian IK control modes via Xbox controller.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function CertsApp() {
  return (
    <div className="certs-app">
      <h2 className="section-title">Certificates</h2>
      <div className="section-divider"></div>
      <div className="experience-section">

        <div className="experience-item">
          <h3 className="job-title">Verified Industry Credentials</h3>
          <div className="job-date-location">
            <span className="date-range">Jul 2026 – Aug 2026</span>
            <span className="location">AMD · Oracle</span>
          </div>
          <div className="job-description">
            <p>Proctored credentials with public, independently verifiable badge records:</p>
            <ul className="cert-list">
              <li><strong>AMD ROCm Certified Associate</strong> — Aug 2026 · AMD GPU architecture, HIP programming, CUDA porting, ROCm libraries (rocBLAS / MIOpen / rocFFT), PyTorch on ROCm, and kernel optimization. Hands-on labs executed on an AMD Instinct <strong>MI300X</strong>. · <a href="https://www.credly.com/badges/35d964c6-cc21-4afe-9280-4881cbd1e89e/public_url" target="_blank" rel="noopener noreferrer" className="subtle-link">Verify on Credly →</a></li>
              <li><strong>Oracle Agentic AI Certified Foundations Associate</strong> — Jul 2026 – Jul 2028 · Foundations of agentic AI systems. · <a href="https://catalog-education.oracle.com/ords/certview/sharebadge?id=53AF69D482CAFD56001581E5BC32C039173A794981DDD8C3ECCC2AC9C1BCF1AB" target="_blank" rel="noopener noreferrer" className="subtle-link">Verify badge →</a></li>
            </ul>
          </div>
        </div>

        <div className="experience-item">
          <h3 className="job-title">Anthropic &amp; Claude Certifications</h3>
          <div className="job-date-location">
            <span className="date-range">Apr 2026 – May 2026</span>
            <span className="location">Anthropic</span>
          </div>
          <div className="job-description">
            <p>Completed the full Anthropic learning path covering the Claude API, Claude Code, agentic workflows, and the Model Context Protocol:</p>
            <ul className="cert-list">
              <li><strong>Building with the Claude API</strong> — May 2026 · Skills: Claude Agent SDK, Anthropic Claude</li>
              <li><strong>AI Fluency Framework &amp; Foundations</strong> — May 2026 · Skills: AI Fluency</li>
              <li><strong>Claude Code in Action</strong> — Apr 2026 · Skills: Claude Agent SDK, Claude Code Subagents</li>
              <li><strong>Model Context Protocol: Advanced Topics</strong> — Apr 2026 · Skills: MCP, Claude Agent SDK</li>
              <li><strong>Introduction to Model Context Protocol</strong> — Apr 2026 · Skills: MCP</li>
              <li><strong>Introduction to Subagents</strong> — Apr 2026 · Skills: Claude Code Subagents</li>
              <li><strong>Introduction to Agent Skills</strong> — Apr 2026 · Skills: Claude Code Subagents, Claude Skills</li>
              <li><strong>Introduction to Claude Cowork</strong> — Apr 2026 · Skills: Anthropic Claude</li>
              <li><strong>Claude Code 101</strong> — Apr 2026 · Skills: Claude Code Subagents, Claude Skills</li>
              <li><strong>Claude 101</strong> — Apr 2026 · Skills: Anthropic Claude</li>
            </ul>
            <p><a href="https://www.linkedin.com/in/julien-serbanescu-6ba52a241/details/certifications/" target="_blank" rel="noopener noreferrer" className="subtle-link">View credentials on LinkedIn →</a></p>
          </div>
        </div>

        <div className="experience-item">
          <h3 className="job-title">Other Professional Certifications</h3>
          <div className="job-date-location">
            <span className="date-range">May 2021 – Present</span>
          </div>
          <div className="job-description">
            <p>Additional certifications across AI/ML, cloud computing, and specialized technologies:</p>
            <ul className="cert-list">
              <li><strong>Cisco Splunk for AI Operations (CAIOP)</strong> — Cisco U, Sep 2026 · Applying Splunk to AIOps: anomaly detection over machine data, predictive alerting, and AI-assisted incident triage.</li>
              <li><strong>Designing Cisco UCS X-Series for AI (DCUCSX)</strong> — Cisco U, Sep 2026 · Designing UCS X-Series data center infrastructure for AI/ML workloads: GPU node topology, fabric, and storage sizing for training and inference.</li>
              <li><strong>Kaggle Certificates:</strong> Machine Learning, Deep Learning, Pandas, Time Series, Feature Engineering, Computer Vision, Intro to SQL, Advanced SQL</li>
              <li><strong>Google Cloud Badges:</strong> Big Data and Machine Learning Fundamentals, Build and Deploy Machine Learning Solutions on Vertex AI</li>
              <li><strong>Care AI Certificate:</strong> Introducing Artificial Intelligence: The Road Ahead</li>
              <li><strong>DeepLearning.AI Courses:</strong> LangChain Chat with Your Data, Reinforcement Fine-Tuning LLMs With GRPO, Attention in Transformers: Concepts and Code in PyTorch, DSPy: Build and Optimize Agentic Apps, ACP: Agent Communication Protocol</li>
              <li><strong>MLOps Essentials:</strong> Model Development and Integration — NASBA, Mar 2026</li>
              <li><strong>Introduction to Enterprise Security (eLearning)</strong> — Splunk, Mar 2026</li>
              <li><strong>Learn Databricks GenAI</strong> — LinkedIn, Mar 2026</li>
            </ul>
            <p><a href="https://www.linkedin.com/in/julien-serbanescu-6ba52a241/details/certifications/" target="_blank" rel="noopener noreferrer" className="subtle-link">View all credentials on LinkedIn →</a></p>
          </div>
        </div>

      </div>
    </div>
  );
}

function ContactApp() {
  return (
    <div className="contact-app">
      <h2 className="section-title">Contact</h2>
      <div className="section-divider"></div>
      <div className="contact-container">
        <div className="contact-intro">
          <p className="par">Open to research collaborations, engineering roles, and interesting conversations about AI, robotics, and systems.</p>
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <h3>Personal Email</h3>
            <p>General &amp; collaboration</p>
            <a href="mailto:julien.serbanescu@gmail.com" className="contact-link">
              <span style={{ wordBreak: 'break-all' }}>julien.serbanescu@gmail.com</span>
              <div className="link-arrow">→</div>
            </a>
          </div>

          <div className="contact-card">
            <h3>School Email</h3>
            <p>Academic &amp; research</p>
            <a href="mailto:serbanej@uoguelph.ca" className="contact-link">
              <span>serbanej@uoguelph.ca</span>
              <div className="link-arrow">→</div>
            </a>
          </div>

          <div className="contact-card">
            <h3>LinkedIn</h3>
            <p>Professional network</p>
            <a href="https://www.linkedin.com/in/julien-serbanescu-6ba52a241/" target="_blank" rel="noreferrer" className="contact-link">
              <span>julien-serbanescu</span>
              <div className="link-arrow">→</div>
            </a>
          </div>

          <div className="contact-card">
            <h3>GitHub</h3>
            <p>Code &amp; projects</p>
            <a href="https://github.com/Julien-ser" target="_blank" rel="noreferrer" className="contact-link">
              <span>Julien-ser</span>
              <div className="link-arrow">→</div>
            </a>
          </div>

          <div className="contact-card">
            <h3>Kaggle</h3>
            <p>ML competitions</p>
            <a href="https://www.kaggle.com/julienserbanescu" target="_blank" rel="noreferrer" className="contact-link">
              <span>julienserbanescu</span>
              <div className="link-arrow">→</div>
            </a>
          </div>

          <div className="contact-card">
            <h3>Twitter / X</h3>
            <p>Tech updates</p>
            <a href="https://x.com/Da_Julster" target="_blank" rel="noreferrer" className="contact-link">
              <span>@Da_Julster</span>
              <div className="link-arrow">→</div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
