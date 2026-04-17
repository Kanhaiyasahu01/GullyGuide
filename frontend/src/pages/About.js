import { useMemo, useState } from 'react';

const About = () => {
  const [cursorPos, setCursorPos] = useState({ x: 40, y: 40 });

  const backgroundStyle = useMemo(() => ({
    backgroundColor: '#050b18',
    backgroundImage: `radial-gradient(circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(14,165,233,0.18), rgba(15,23,42,0.96) 36%)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  }), [cursorPos]);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - left) / width) * 100);
    const y = Math.round(((e.clientY - top) / height) * 100);
    setCursorPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const teamMembers = [
    { name: 'HIMANSHU DADSENA', role: 'Frontend Engineer' },
    { name: 'NISHANT SAHU', role: 'Backend Engineer' },
    { name: 'SAMEER JAISWAL', role: 'Full Stack Contributor' }
  ];

  return (
    <div onMouseMove={handleMouseMove} className="min-h-screen px-4 py-24 text-white relative overflow-hidden" style={backgroundStyle}>
      <div className="absolute left-[-6rem] top-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="absolute right-0 bottom-0 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl">
        <div className="mb-12 rounded-[2rem] border border-white/10 bg-white/10 p-10 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.4)] backdrop-blur-xl">
          <span className="inline-flex rounded-full bg-sky-500/20 px-4 py-2 text-sm font-semibold text-sky-100">About GullyGuide</span>
          <h1 className="mt-6 text-5xl font-extrabold tracking-tight">Building the best local discovery platform.</h1>
          <p className="mt-6 max-w-3xl text-lg text-white/75 leading-8">
            GullyGuide connects local communities with jobs, events, places, news, and recommendations. Our goal is to make every neighborhood easier to explore and every local voice easier to hear.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3 mb-12">
          <div className="rounded-[2rem] border border-white/15 bg-white/10 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)] backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Our Mission</h2>
            <p className="mt-4 text-white/70 leading-7">
              Empower local explorers with trusted recommendations, hyperlocal opportunities, and meaningful community connections.
            </p>
          </div>
          <div className="rounded-[2rem] border border-white/15 bg-white/10 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)] backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">What we build</h2>
            <p className="mt-4 text-white/70 leading-7">
              A community-first platform for sharing events, shops, tourism spots, jobs, and trusted local stories — all in one place.
            </p>
          </div>
          <div className="rounded-[2rem] border border-white/15 bg-white/10 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)] backdrop-blur-xl">
            <h2 className="text-xl font-semibold text-white">Our Values</h2>
            <ul className="mt-4 space-y-3 text-white/70 leading-7">
              <li>• Community empowerment</li>
              <li>• Local discovery</li>
              <li>• Trust and transparency</li>
            </ul>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/15 bg-white/10 p-10 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.4)] backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white">Meet the team behind GullyGuide</h2>
              <p className="mt-4 text-white/70 leading-7 max-w-2xl">
                Our small but passionate team is building tools that help locals discover and share what matters most in their neighborhoods.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white/80 ring-1 ring-white/10">
              React · Node.js · MongoDB
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map(member => (
              <div key={member.name} className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.2)]">
                <div className="text-sm uppercase tracking-[0.25em] text-sky-200/80">Team member</div>
                <h3 className="mt-3 text-2xl font-semibold text-white">{member.name}</h3>
                <p className="mt-2 text-white/70">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
