import { useState } from "react";
import { ArrowRight, Dumbbell, X, Maximize2 } from "lucide-react";
import { Link } from "react-router-dom";
import PublicNavbar from "../../components/public/PublicNavbar";

const galleryItems = [
  {
    id: 1,
    title: "Training Floor",
    category: "Gym",
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 2,
    title: "Strength Training",
    category: "Strength",
    image:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 3,
    title: "Personal Training",
    category: "Training",
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 4,
    title: "Performance Training",
    category: "Performance",
    image:
      "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 5,
    title: "Premium Equipment",
    category: "Equipment",
    image:
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 6,
    title: "Athletic Performance",
    category: "Performance",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 7,
    title: "Functional Training",
    category: "Training",
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 8,
    title: "Gym Lifestyle",
    category: "Lifestyle",
    image:
      "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1400&q=90",
  },
  {
    id: 9,
    title: "Strength & Conditioning",
    category: "Strength",
    image:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1400&q=90",
  },
];

const categories = [
  "All",
  "Gym",
  "Strength",
  "Training",
  "Performance",
  "Equipment",
  "Lifestyle",
];

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const filteredItems =
    activeCategory === "All"
      ? galleryItems
      : galleryItems.filter(
          (item) => item.category === activeCategory
        );

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F1E8]">
      <PublicNavbar />

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative flex min-h-[65vh] items-center justify-center overflow-hidden pt-[76px]">

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=90')",
          }}
        />

        <div className="absolute inset-0 bg-black/75" />

        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-[#080808]" />

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.08)_0%,transparent_65%)]" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">

          <div className="mb-7 flex items-center justify-center gap-4">

            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#E7AE4F]" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.45em] text-[#E7AE4F] sm:text-xs">
              Dynamics Gallery
            </span>

            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#E7AE4F]" />

          </div>

          <h1 className="font-serif text-5xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl">

            Experience

            <br />

            <span className="bg-gradient-to-r from-[#F2BD62] via-[#E7AE4F] to-[#C48827] bg-clip-text italic text-transparent">
              Dynamics.
            </span>

          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-base font-light leading-8 text-white/55 sm:text-lg">
            Take a look inside the environment built for
            people who train with purpose, perform with
            confidence and refuse to settle for ordinary.
          </p>

        </div>
      </section>

      {/* =====================================================
          GALLERY
      ===================================================== */}

      <section className="px-6 py-24 sm:px-10 sm:py-32 lg:px-16">

        <div className="mx-auto max-w-[1400px]">

          {/* HEADER */}

          <div className="mb-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-5 flex items-center gap-3">

                <span className="h-px w-8 bg-[#E7AE4F]" />

                <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#E7AE4F]">
                  Inside Dynamics
                </span>

              </div>

              <h2 className="font-serif text-4xl tracking-tight sm:text-5xl lg:text-6xl">

                Built for

                <span className="ml-2 italic text-[#E7AE4F]">
                  performance.
                </span>

              </h2>

            </div>

            <p className="max-w-md text-sm font-light leading-7 text-white/45">
              Explore our training environment, equipment,
              coaching and the atmosphere that makes Dynamics
              different.
            </p>

          </div>

          {/* FILTERS */}

          <div className="mb-12 flex flex-wrap gap-2">

            {categories.map((category) => (

              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  activeCategory === category
                    ? "bg-[#E7AE4F] text-black shadow-[0_0_20px_rgba(231,174,79,0.18)]"
                    : "border border-white/10 bg-white/[0.02] text-white/50 hover:border-[#E7AE4F]/40 hover:text-[#E7AE4F]"
                }`}
              >
                {category}
              </button>

            ))}

          </div>

          {/* GRID */}

          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">

            {filteredItems.map((item) => (

              <div
                key={item.id}
                className="group relative mb-5 break-inside-avoid cursor-pointer overflow-hidden border border-white/10 bg-white/[0.02]"
                onClick={() => setSelectedImage(item)}
              >

                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full grayscale-[15%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
                />

                {/* Overlay */}

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />

                {/* Number */}

                <div className="absolute left-5 top-5 flex h-9 w-9 items-center justify-center border border-[#E7AE4F]/30 bg-black/50 text-[10px] font-bold text-[#E7AE4F] backdrop-blur-md">
                  {String(item.id).padStart(2, "0")}
                </div>

                {/* Expand */}

                <div className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center border border-white/10 bg-black/40 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
                  <Maximize2 size={15} />
                </div>

                {/* Info */}

                <div className="absolute bottom-0 left-0 right-0 p-6">

                  <div className="mb-2 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#E7AE4F]">
                    {item.category}
                  </div>

                  <h3 className="font-serif text-2xl text-white">
                    {item.title}
                  </h3>

                </div>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* =====================================================
          CTA
      ===================================================== */}

      <section className="relative overflow-hidden border-t border-white/10 px-6 py-28">

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(231,174,79,0.06)_0%,transparent_65%)]" />

        <div className="relative mx-auto max-w-3xl text-center">

          <Dumbbell
            size={30}
            className="mx-auto mb-7 text-[#E7AE4F]"
            strokeWidth={1.5}
          />

          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl">

            Ready to train

            <br />

            <span className="italic text-[#E7AE4F]">
              with purpose?
            </span>

          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm font-light leading-7 text-white/45">
            Stop watching. Start training. Become part of
            the Dynamics community.
          </p>

          <Link
            to="/register"
            className="group mt-9 inline-flex items-center gap-3 bg-[#E7AE4F] px-8 py-4 text-sm font-bold uppercase tracking-wider text-black transition-all duration-300 hover:bg-[#F2BD62] hover:shadow-[0_0_30px_rgba(231,174,79,0.3)]"
          >
            Join Dynamics

            <ArrowRight
              size={17}
              className="transition-transform duration-300 group-hover:translate-x-1.5"
            />
          </Link>

        </div>

      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="border-t border-white/10 bg-[#050505] px-6 sm:px-10 lg:px-16">

        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-5 py-8 text-xs text-white/30 sm:flex-row">

          <div className="flex items-center gap-2">

            <Dumbbell
              size={16}
              className="text-[#E7AE4F]"
            />

            <span>
              © {new Date().getFullYear()} Dynamics Gym.
              All rights reserved.
            </span>

          </div>

          <span className="font-semibold uppercase tracking-[0.25em] text-[#E7AE4F]/60">
            Train. Perform. Evolve.
          </span>

        </div>

      </footer>

      {/* =====================================================
          LIGHTBOX
      ===================================================== */}

      {selectedImage && (

        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-5 backdrop-blur-md"
          onClick={() => setSelectedImage(null)}
        >

          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center border border-white/10 bg-white/[0.05] text-white transition hover:border-[#E7AE4F]/50 hover:text-[#E7AE4F]"
            aria-label="Close image"
          >
            <X size={22} />
          </button>

          <div
            className="relative max-h-[90vh] max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >

            <img
              src={selectedImage.image}
              alt={selectedImage.title}
              className="max-h-[82vh] max-w-full object-contain"
            />

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent px-6 pb-6 pt-16">

              <div className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#E7AE4F]">
                {selectedImage.category}
              </div>

              <h3 className="mt-1 font-serif text-2xl text-white">
                {selectedImage.title}
              </h3>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default Gallery;
