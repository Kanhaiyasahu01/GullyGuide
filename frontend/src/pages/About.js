const About = () => {
  return (
    <div
      className="
        min-h-screen px-6
        pt-24 md:pt-28 pb-12
        bg-gradient-to-br from-indigo-50 via-white to-sky-100
        dark:from-[#020617] dark:via-[#020617] dark:to-[#020617]
      "
    >
      <div className="max-w-5xl mx-auto space-y-12">

        {/* Header */}
        <div className="text-center">
          <h1
            className="
              text-4xl md:text-5xl font-extrabold tracking-tight
              bg-gradient-to-r from-indigo-600 to-sky-500
              bg-clip-text text-transparent
            "
          >
            About Bilaspur Connect
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Connecting people, opportunities, and voices of Bilaspur.
          </p>
        </div>

        {/* About Section */}
        <div
          className="
            backdrop-blur-xl bg-white/70 dark:bg-slate-900/70
            border border-gray-200 dark:border-slate-700
            rounded-2xl p-8 shadow-xl
          "
        >
          <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
            What is Bilaspur Connect?
          </h2>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            Bilaspur Connect is a community-driven digital platform built to bring
            together the people of Bilaspur. It enables locals to stay informed,
            discover opportunities, share events, and contribute meaningful
            content — all in one trusted space.
          </p>
        </div>

        {/* Features Grid */}
        <div>
          <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white text-center">
            What We Do
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Local News",
                desc: "Verified and community-reported news focused on Bilaspur.",
              },
              {
                title: "Jobs & Opportunities",
                desc: "Find local jobs, internships, and hiring updates easily.",
              },
              {
                title: "Events & Updates",
                desc: "Stay updated with cultural, social, and community events.",
              },
              {
                title: "Community Posts",
                desc: "Share information, announcements, and local discussions.",
              },
              {
                title: "Verified Contributors",
                desc: "Trusted contributors ensure authenticity and reliability.",
              },
              {
                title: "Admin Moderation",
                desc: "Content is reviewed to maintain quality and safety.",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="
                  backdrop-blur-xl bg-white/60 dark:bg-slate-900/60
                  border border-gray-200 dark:border-slate-700
                  rounded-xl p-6 shadow-md
                  hover:shadow-xl transition
                "
              >
                <h3 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div
          className="
            backdrop-blur-xl bg-white/70 dark:bg-slate-900/70
            border border-gray-200 dark:border-slate-700
            rounded-2xl p-8 shadow-xl
          "
        >
          <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
            Team
          </h2>
          <p className="text-gray-700 dark:text-gray-300">
            Bilaspur Connect is built and maintained by a passionate developer,
            with the vision of empowering local voices and strengthening the
            community through technology.
          </p>
        </div>

        {/* Vision */}
        <div
          className="
            backdrop-blur-xl
            bg-gradient-to-r from-indigo-600 to-sky-500
            rounded-2xl p-8 shadow-xl text-white
          "
        >
          <h2 className="text-2xl font-bold mb-4">
            Our Vision
          </h2>
          <p className="leading-relaxed text-white/90">
            To become Bilaspur’s most trusted digital community platform —
            expanding into mobile apps, enhanced contributor programs,
            business listings, and city-wide digital engagement.
          </p>
        </div>

      </div>
    </div>
  );
};

export default About;
