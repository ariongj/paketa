import { Fragment, useEffect, useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import type { HomeSection } from '@/lib/types';
import { useDb } from '@/store/db';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { HeroSection } from '@/site/sections/Hero';
import {
  BlogSection, CategoriesSection, CtaSection, FaqSection, FeaturedSection, InstagramSection, ProcessSection,
  ProjectsSection, PromoSection, ServicesSection, StatsSection, TrustSection,
} from '@/site/sections/HomeSections';
import { IndustriesSection, LogosSection, TechnologySection } from '@/site/sections/PrintSections';
import { PlacementBanners } from '@/site/components/Placements';
import { StudioShowcase } from '@/site/components/studio/StudioShowcase';

function renderSection(s: HomeSection): ReactNode {
  switch (s.type) {
    case 'hero':
      return <HeroSection slides={s.data.slides} autoplay={s.data.autoplay} />;
    case 'trust':
      return <TrustSection data={s.data} />;
    case 'categories':
      return <CategoriesSection data={s.data} />;
    case 'featured':
      return <FeaturedSection data={s.data} />;
    case 'promo':
      return <PromoSection data={s.data} />;
    case 'process':
      return <ProcessSection data={s.data} />;
    case 'services':
      return <ServicesSection data={s.data} />;
    case 'projects':
      return <ProjectsSection data={s.data} />;
    case 'stats':
      return <StatsSection data={s.data} />;
    case 'blog':
      return <BlogSection data={s.data} />;
    case 'faq':
      return <FaqSection data={s.data} />;
    case 'instagram':
      return <InstagramSection data={s.data} />;
    case 'cta':
      return <CtaSection data={s.data} />;
    case 'industries':
      return <IndustriesSection data={s.data} />;
    case 'technology':
      return <TechnologySection data={s.data} />;
    case 'logos':
      return <LogosSection data={s.data} />;
    default:
      return null;
  }
}

/** Sections the storefront shows: the published homepage, or the unpublished draft with ?preview=1 (CMS builder). */
function useHomeSections() {
  const live = useDb((s) => s.home);
  const draft = useDb((s) => s.homeDraft);
  const [params] = useSearchParams();
  const preview = params.get('preview') === '1';
  const home = preview ? (draft ?? live) : live;
  return useMemo(() => home.filter((s) => s.enabled), [home]);
}

export default function Home() {
  const enabled = useHomeSections();
  usePageTitle(undefined);

  // CMS live preview: the homepage builder posts { type: 'shop:scrollTo', id } into this iframe
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== 'shop:scrollTo') return;
      const el = document.querySelector<HTMLElement>(`[data-section="${e.data.id}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('preview-highlight');
      window.setTimeout(() => el.classList.remove('preview-highlight'), 1600);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  // The 3D studio showcase is part of the storefront, not a CMS section: it comes right after the opening section (the hero).
  const studioAfter = enabled[0]?.id;

  return (
    <>
      {enabled.map((s) => (
        <Fragment key={s.id}>
          <div data-section={s.id} className="scroll-mt-24">
            {renderSection(s)}
          </div>
          {s.id === studioAfter && <StudioShowcase />}
          {s.type === 'featured' && <PlacementBanners position="home-banner" className="bg-paper pb-24 sm:pb-28" />}
        </Fragment>
      ))}
    </>
  );
}
