'use client';

import { useState, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/navigation/Navbar';
import { SeoHead } from '@/components/seo/SeoHead';
import {
  absoluteUrl,
  buildBreadcrumbSchema,
  ORGANIZATION_ID,
  WEBSITE_ID,
} from '@/lib/seo';
import { GalleryMasonry } from '@/components/gallery/GalleryMasonry';
import { GalleryIntroOverlay } from '@/components/gallery/GalleryIntroOverlay';
import { EVENT_GALLERIES, GALLERY_ITEMS, GalleryItem } from '@/data/gallery';

const GalleryLightbox = dynamic(
  () => import('@/components/gallery/GalleryLightbox').then((m) => m.GalleryLightbox),
  { ssr: false },
);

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

  const galleryStructuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'ImageGallery',
      name: 'Photo Gallery | GDG on Campus FIEM',
      description:
        'Event photography from workshops, hackathons, and community sessions at GDG on Campus FIEM.',
      url: absoluteUrl('/gallery'),
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
      hasPart: EVENT_GALLERIES.filter((g) => g.id !== 'all').map((album) => ({
        '@type': 'CreativeWork',
        name: album.name,
        description: album.description,
      })),
    },
    buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Gallery', path: '/gallery' },
    ]),
  ];

  return (
    <>
      <SeoHead
        title="Photo Gallery | GDG on Campus FIEM"
        description="Browse event photography and campus highlights from AMD × GDG Slingshot, CloudCraft, Hack-To-Hire Ideathon, and Study Jams at GDG on Campus FIEM."
        canonicalPath="/gallery"
        ogImage="/images/gallery/cloudcraft-team.webp"
        ogImageAlt="GDG on Campus FIEM community members and event highlights gallery"
        structuredData={galleryStructuredData}
      />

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
        </div>
      </main>
    </>
  );
}
