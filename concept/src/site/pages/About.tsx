import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { C, CtaBand, Heading } from '@/site/components/company/Blocks';
import { Place } from '@/site/components/Place';
import { Eyebrow } from '@/site/components/company/Print';
import { FACTS, FLOW, PROMISES, WHY } from '@/site/components/company/tech';
import { QUOTE_HREF } from '@/site/components/company/data';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useCategories } from '@/store/hooks';
import { cn } from '@/lib/utils';

const T = defineDict({
  sq: {
    eyebrow: 'Rreth nesh',
    title: 'Paketimi i produktit tuaj, *nga skedari te kutia*',
    lead: '{brand} prodhon kuti, etiketa, qese dhe materiale promovuese me porosi. Offset, digjital, flexo, prerje me matricë, ngjitje dhe finishing bëhen nën një çati, ndaj porosia nuk udhëton nga një punishte te tjetra.',
    technology: 'Teknologjia jonë',
    storyEyebrow: 'Historia',
    storyTitle: 'Fillon me një skedar, *mbaron me një kuti*',
    story1: 'Punojmë me biznese që e shesin produktin edhe me paketimin: pastiçeri e restorante, butikë, prodhues ushqimesh, kozmetikë e detergjentesh. Dikush vjen me dizajnin gati, dikush vetëm me një mostër në dorë.',
    story2: 'Në të dyja rastet rruga është e njëjtë: zgjidhet materiali, kontrollohet skedari, dërgohet prova dhe pastaj printohet. Çmimin e shihni para se të porosisni, për çdo sasi.',
    vision: 'Paketimi i mirë nuk ka nevojë për shpjegim: hapet lehtë, mbron produktin dhe njihet nga larg.',
    whyEyebrow: 'Pse këtu',
    whyTitle: 'Çfarë bën *dallimin*',
    everyOrder: 'Me çdo porosi',
    wayEyebrow: 'Rruga e porosisë',
    wayTitle: 'Gjashtë hapa, *një person kontakti*',
    wayText: 'I njëjti person ju përgjigjet nga pyetja e parë deri te dorëzimi.',
    makeEyebrow: 'Çfarë prodhojmë',
    makeTitle: 'Nga kutia te *etiketa*',
    picture: 'Raft me kuti çaji, reçel, jogurt, vaj ulliri dhe një qese blerjesh',
    allProducts: 'Të gjitha produktet',
  },
  en: {
    eyebrow: 'About us',
    title: 'Your product’s packaging, *from file to box*',
    lead: '{brand} makes custom boxes, labels, bags and promotional print. Offset, digital, flexo, die-cutting, gluing and finishing all happen under one roof, so an order never travels from one workshop to the next.',
    technology: 'Our technology',
    storyEyebrow: 'Our story',
    storyTitle: 'It starts with a file and *ends with a box*',
    story1: 'We work with businesses whose packaging does part of the selling: pastry shops and restaurants, boutiques, makers of food, cosmetics and detergents. Some arrive with finished artwork, others with nothing but a sample in hand.',
    story2: 'Either way the route is the same: choose the material, check the file, send the proof, then print. You see the price before you order, for every quantity.',
    vision: 'Good packaging needs no explanation: it opens easily, protects the product and is recognised from across the room.',
    whyEyebrow: 'Why here',
    whyTitle: 'What makes the *difference*',
    everyOrder: 'With every order',
    wayEyebrow: 'The way of an order',
    wayTitle: 'Six steps, *one contact*',
    wayText: 'The same person answers you from the first question to delivery.',
    makeEyebrow: 'What we make',
    makeTitle: 'From carton to *label*',
    picture: 'Shelf with tea cartons, jam, yoghurt, olive oil and a shopping bag',
    allProducts: 'All products',
  },
});

export default function About() {
  const ts = useDict(site);
  const t = useDict(T);
  const tc = useDict(C);
  const l = useL();
  const cats = useCategories();
  usePageTitle(ts('nav_about'));

  return (
    <>
      <section className="bg-paper pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="container-x">
          <Breadcrumbs items={[{ label: ts('nav_about') }]} />
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-14">
            <div className="animate-fade-up">
              <Eyebrow>{t('eyebrow')}</Eyebrow>
              <h1 className="display mt-4 text-[40px] leading-[1.02] text-ink sm:text-[54px]">
                <Accent text={t('title')} />
              </h1>
              <p className="mt-5 max-w-xl text-[16.5px] leading-[1.7] text-ink-soft">{t('lead')}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink to={QUOTE_HREF} size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {tc('quote')}
                </ButtonLink>
                <ButtonLink to="/teknologjia" variant="outline" size="lg">
                  {t('technology')}
                </ButtonLink>
              </div>
            </div>
            <Place image="/images/vend/raft.webp" alt={t('picture')} eager className="max-sm:rounded-2xl" />
          </div>
          <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-7 border-t border-line pt-8 lg:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.value}>
                <dd className="display text-[38px] leading-none text-ink sm:text-[48px]">
                  {f.value}
                  {f.unit && <span className="ml-1 text-[0.5em] text-muted">{f.unit}</span>}
                </dd>
                <dt className="mt-2.5 text-[15px] font-semibold text-ink">{l(f.label)}</dt>
                <dd className="mt-0.5 text-[13.5px] leading-snug text-muted">{l(f.note)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Story + what comes with every order */}
      <section className="border-t border-line bg-white py-14 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Reveal>
            <Heading eyebrow={t('storyEyebrow')} title={t('storyTitle')} />
          </Reveal>
          <Reveal delay={80} className="space-y-5 text-[16.5px] leading-[1.75] text-ink-soft">
            <p>{t('story1')}</p>
            <p>{t('story2')}</p>
          </Reveal>
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-3 lg:col-span-2" aria-label={t('everyOrder')}>
            {PROMISES.map((p, i) => (
              <li key={i} className="border-t-2 border-ink pt-4">
                <div className="text-[17px] font-semibold leading-snug text-ink">{l(p.title)}</div>
                <div className="mt-1 text-[14.5px] leading-snug text-muted">{l(p.text)}</div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The way of an order */}
      <section className="bg-ink py-14 text-white sm:py-24">
        <div className="container-x">
          <Reveal>
            <Heading eyebrow={t('wayEyebrow')} title={t('wayTitle')} text={t('wayText')} tone="light" />
          </Reveal>
          <ol className="mt-10 sm:mt-14 sm:grid sm:grid-cols-3 sm:gap-x-8 sm:gap-y-10 lg:grid-cols-6">
            {FLOW.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={i} className="relative flex gap-4 pb-7 last:pb-0 sm:block sm:pb-0">
                  {i < FLOW.length - 1 && <span aria-hidden className="absolute bottom-0 left-[21px] top-11 w-px bg-white/20 sm:hidden lg:bottom-auto lg:left-[56px] lg:right-[-24px] lg:top-[22px] lg:block lg:h-px lg:w-auto" />}
                  <span className={cn('relative grid h-11 w-11 shrink-0 place-items-center rounded-full', i === 0 ? 'bg-brand-600' : 'bg-white/12')}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="sm:mt-5">
                    <h3 className="text-[17px] font-semibold leading-tight">{l(s.title)}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-snug text-white/60">{l(s.text)}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Why here */}
      <section className="py-14 sm:py-24">
        <div className="container-x">
          <Reveal>
            <Heading eyebrow={t('whyEyebrow')} title={t('whyTitle')} />
          </Reveal>
          <ul className="mt-8 grid gap-x-14 sm:mt-12 md:grid-cols-2">
            {WHY.map((w, i) => {
              const Icon = w.icon;
              return (
                <li key={i} className="flex gap-4 border-t border-line py-6 sm:gap-5 sm:py-7">
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-brand-600" strokeWidth={1.75} />
                  <div>
                    <h3 className="text-[18px] font-semibold leading-snug text-ink">{l(w.title)}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{l(w.text)}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <blockquote className="display mt-8 max-w-4xl border-t border-line pt-10 text-[26px] leading-[1.18] text-ink sm:text-[38px]">{t('vision')}</blockquote>
        </div>
      </section>

      {/* What we make */}
      <section className="border-t border-line bg-white py-14 sm:py-24">
        <div className="container-x">
          <Reveal>
            <Heading
              eyebrow={t('makeEyebrow')}
              title={t('makeTitle')}
              action={
                <ButtonLink to="/produktet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {t('allProducts')}
                </ButtonLink>
              }
            />
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-x-3.5 gap-y-6 sm:mt-12 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-6">
            {cats.map((c) => (
              <Link key={c.id} to={`/produktet/${c.slug}`} className="group block">
                <div className="aspect-square overflow-hidden rounded-2xl bg-sand">
                  <Img src={c.image} small alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <span className="mt-2.5 block text-[15px] font-semibold leading-snug text-ink group-hover:text-brand-700">{l(c.name)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand image="/images/p/mostra-finishing.webp" className="pt-14 sm:pt-20" />
    </>
  );
}
