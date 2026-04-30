import { motion } from "framer-motion";
import { ArrowRight, Camera, Cloud, LineChart } from "lucide-react";
import { Link } from "react-router-dom";


const features = [
  {
    icon: Camera,
    title: "Face Recognition",
    description: "Mark attendance with a quick live capture powered by computer vision."
  },
  {
    icon: LineChart,
    title: "Academic Tracking",
    description: "Visualize attendance health, internal scores, and subject performance in one view."
  },
  {
    icon: Cloud,
    title: "Cloud-Powered",
    description: "Built for AWS, MongoDB Atlas, Docker, and Jenkins CI/CD deployment."
  }
];


export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-[-8rem] h-[24rem] bg-[radial-gradient(circle,_rgba(59,130,246,0.3),_transparent_55%)] blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-10rem] right-[-8rem] h-[24rem] w-[24rem] rounded-full bg-cyan/20 blur-3xl" />

      <section className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl"
        >
          <span className="inline-flex items-center rounded-full border border-cyan/20 bg-cyan/10 px-4 py-2 text-xs uppercase tracking-[0.3em] text-cyan">
            Smart Campus Experience
          </span>
          <h1 className="mt-8 max-w-4xl font-heading text-5xl font-extrabold leading-tight text-white sm:text-6xl lg:text-7xl">
            Smart Campus Portal
            <span className="block bg-gradient-to-r from-white via-cyan to-electric bg-clip-text text-transparent">
              Attendance, Academics, and Cloud Ops in one demo.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300/85 sm:text-xl">
            A polished student portal built for modern campus workflows, with face-enabled attendance,
            academic insights, and a full DevOps-ready deployment pipeline.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link to="/login" className="primary-button">
              Launch Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/signup" className="secondary-button">
              Student Sign Up
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.15 }}
          className="mt-16 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]"
        >
          <div className="glass-card glow-border overflow-hidden p-8">
            <div className="flex flex-wrap gap-3">
              {["AWS", "MongoDB Atlas", "Docker", "Jenkins", "React", "Flask"].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-200"
                >
                  {chip}
                </span>
              ))}
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Real-Time Access", value: "24/7" },
                { label: "Cloud Storage", value: "S3" },
                { label: "Pipeline Ready", value: "CI/CD" }
              ].map((item) => (
                <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-slate-300/70">{item.label}</p>
                  <p className="mt-2 font-heading text-3xl font-bold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-8">
            <p className="text-sm uppercase tracking-[0.24em] text-cyan/75">SC Portal</p>
            <p className="mt-4 font-heading text-3xl font-bold text-white">Demo-ready UI with a futuristic campus feel.</p>
            <p className="mt-4 text-slate-300/80">
              Dark glassmorphism surfaces, animated metrics, and admin workflows make this ideal for a
              final-year cloud and DevOps project showcase.
            </p>
          </div>
        </motion.div>

        <div id="features" className="mt-20 grid gap-6 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.1 }}
                className="glass-card glow-border p-7"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-electric/30 to-cyan/30 text-cyan">
                  <Icon className="h-7 w-7" />
                </div>
                <h2 className="mt-6 font-heading text-2xl font-bold text-white">{feature.title}</h2>
                <p className="mt-3 text-slate-300/80">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
