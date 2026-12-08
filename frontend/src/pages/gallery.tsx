'use client';

import { useState, useRef, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/navigation/footer';
import { GalleryMasonry } from '@/components/gallery/GalleryMasonry';
import { GalleryLightbox } from '@/components/gallery/GalleryLightbox';
import { GalleryIntroOverlay } from '@/components/gallery/GalleryIntroOverlay';
import { GALLERY_ITEMS, GalleryItem } from '@/data/gallery';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export default function GalleryPage() {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [lightboxList, setLightboxList] = useState<GalleryItem[]>(GALLERY_ITEMS);
  const [selectedEventId, setSelectedEventId] = useState<string>('all');
  const [introComplete, setIntroComplete] = useState(false);
  const [cameraLanded, setCameraLanded] = useState(false);
  const mobileCameraRef = useRef<HTMLSpanElement | null>(null);
  const desktopCameraRef = useRef<HTMLSpanElement | null>(null);

  const handleCameraArrive = useCallback(() => {
    setCameraLanded(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setCameraLanded(true);
    setIntroComplete(true);
  }, []);

  // Lightbox index calculations across active context
  const currentIndex = selectedItem
    ? lightboxList.findIndex((item) => item.id === selectedItem.id)
    : -1;

  const handlePrev = () => {
    if (lightboxList.length === 0) return;
    if (currentIndex <= 0) {
      setSelectedItem(lightboxList[lightboxList.length - 1]);
    } else {
      setSelectedItem(lightboxList[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (lightboxList.length === 0) return;
    if (currentIndex >= lightboxList.length - 1) {
      setSelectedItem(lightboxList[0]);
    } else {
      setSelectedItem(lightboxList[currentIndex + 1]);
    }
  };

  return (
    <>
      <Head>
        <title>Photo Gallery | GDGoc FIEM</title>
        <meta
          name="description"
          content="A visual glimpse into our most memorable events, hackathons, and workshops at GDG on Campus FIEM, Kolkata."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main className="relative min-h-screen bg-[#F3F0E8] font-sans selection:bg-[#050505] selection:text-[#F3F0E8] overflow-x-hidden">
        {/* Architectural Background Grid Texture */}
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(to right, #000 1px, transparent 1px),
              linear-gradient(to bottom, #000 1px, transparent 1px)
            `,
            backgroundSize: '4rem 4rem',
          }}
        />

        {/* Global Floating Navbar */}
        <Navbar theme="light" />

        {/* Architectural Camera Shutter, Flash & Dock Intro */}
        {!introComplete && (
          <GalleryIntroOverlay
            mobileCameraRef={mobileCameraRef}
            desktopCameraRef={desktopCameraRef}
            onCameraArrive={handleCameraArrive}
            onComplete={handleIntroComplete}
          />
        )}

        {/* =========================================================================
            THE SIGNATURE PHOTO GALLERY (Jigsaw Canvas)
            Integrated event searching, interactive arise wave, and fluid photo grid
           ========================================================================= */}
        <div className="relative z-10 pt-24 md:pt-36">
          <GalleryMasonry
            items={GALLERY_ITEMS}
            selectedEventId={selectedEventId}
            onSelectEvent={setSelectedEventId}
            introComplete={introComplete}
            hideCameraForIntro={!cameraLanded}
            mobileCameraRef={mobileCameraRef}
            desktopCameraRef={desktopCameraRef}
            onSelectImage={(item, currentPhotos) => {
              setLightboxList(currentPhotos && currentPhotos.length > 0 ? currentPhotos : GALLERY_ITEMS);
              setSelectedItem(item);
            }}
          />

          {/* Fullscreen Interactive Lightbox Modal */}
          <GalleryLightbox
            item={selectedItem}
            currentIndex={currentIndex}
            total={lightboxList.length}
            onClose={() => setSelectedItem(null)}
            onPrev={handlePrev}
            onNext={handleNext}
          />

          {/* Signature Closing CTA Section */}
          <section className="relative w-full py-24 md:py-32 border-t-[3px] border-[#050505] bg-white">
            <div className="max-w-5xl mx-auto px-6 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-4xl sm:text-6xl md:text-7xl font-black text-[#050505] uppercase tracking-tighter mb-6 leading-[0.95]">
                  Experience It In Person.
                </h2>
                <p className="text-base sm:text-lg md:text-xl font-bold text-[#575550] max-w-xl mx-auto mb-10 leading-relaxed">
                  Join upcoming sessions, hackathons, and meetups to build with Kolkata’s most passionate student developers.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/events"
                    className="px-8 py-4 bg-[#050505] text-[#F3F0E8] font-black uppercase tracking-widest text-xs sm:text-sm shadow-[5px_5px_0px_#4285F4] hover:shadow-[2px_2px_0px_#4285F4] hover:translate-x-0.5 hover:translate-y-0.5 transition-all border-[2px] border-[#050505] flex items-center gap-2"
                  >
                    <span>View Upcoming Events</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/teams"
                    className="px-8 py-4 bg-white text-[#050505] font-black uppercase tracking-widest text-xs sm:text-sm shadow-[5px_5px_0px_#050505] hover:shadow-[2px_2px_0px_#050505] hover:translate-x-0.5 hover:translate-y-0.5 transition-all border-[2px] border-[#050505]"
                  >
                    Meet The Organizers
                  </Link>
                </div>
              </motion.div>
            </div>
          </section>
        </div>
        <Footer />
      </main>
    </>
  );
}
