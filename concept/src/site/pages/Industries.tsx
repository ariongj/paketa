// Industries we serve: /industrite (overview) and /industrite/:slug (detail).
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowRight, ArrowUpRight, SearchX } from 'lucide-react';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { ButtonLink } from '@/components/ui/Button';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { Place } from '@/site/components/Place';
import { ProductCard } from '@/site/components/ProductCard';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { C, CtaBand, Heading } from '@/site/components/company/Blocks';
import { ProjectLightbox } from '@/site/components/company/ProjectLightbox';
import { Eyebrow } from '@/site/components/company/Print';
import { techById } from '@/site/components/company/tech';
import { QUOTE_HREF, scrollToId } from '@/site/components/company/data';
import { INDUSTRIES, industryBySlug, projectsForIndustry, type Industry } from '@/site/components/industries/data';
import { NotFoundBlock } from '@/site/components/content/NotFoundBlock';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useDb } from '@/store/db';
import { useActiveProducts, useCategories } from '@/store/hooks';
import { isRealJob, placeOf } from '@/lib/projects';
import { cn } from '@/lib/utils';

const T = defineDict({
  sq: {
    eyebrow: 'Industritë',
    title: 'Paketim i ndërtuar për *industrinë tuaj*',
    lead: 'Kështu duken paketimet aty ku përdoren. Prekni një produkt në foto për ta parë nga afër.',
    explore: 'Shiko industrinë',
    reqEyebrow: 'Kërkesat tipike',
    reqTitle: 'Çfarë kërkon produkti, *dhe si përgjigjemi*',
    techEyebrow: 'Teknologjitë që përdorim',
    productsEyebrow: 'Nga katalogu',
    productsTitle: 'Produkte për *{name}*',
    productsText: 'Çmimi për copë bie me sasinë. Për diçka krejt ndryshe, kërkoni ofertë.',
    allIn: 'Të gjitha: {name}',
    projectsEyebrow: 'Projekte',
    projectsTitle: 'Punë të realizuara në *këtë industri*',
    allProjects: 'Të gjitha projektet',
    otherEyebrow: 'Industri të tjera',
    nfEyebrow: 'Industria nuk u gjet',
    nfTitle: 'Kjo industri *nuk ekziston*',
    nfText: 'Adresa mund të jetë shkruar gabim. Zgjidhni një nga industritë që shërbejmë.',
    allIndustries: 'Të gjitha industritë',
    ctaTitle: 'Projekti juaj i radhës: *{name}*',
  },
  en: {
    eyebrow: 'Industries',
    title: 'Packaging built for *your industry*',
    lead: 'This is how the packs look where they are used. Tap a product in a picture to see it up close.',
    explore: 'Explore industry',
    reqEyebrow: 'Typical requirements',
    reqTitle: 'What the product needs, *and how we answer*',
    techEyebrow: 'Technology we use',
    productsEyebrow: 'From the catalogue',
    productsTitle: 'Products for *{name}*',
    productsText: 'The price per piece drops with quantity. For something entirely different, ask for a quote.',
    allIn: 'All: {name}',
    projectsEyebrow: 'Projects',
    projectsTitle: 'Work delivered in *this industry*',
    allProjects: 'All projects',
    otherEyebrow: 'Other industries',
    nfEyebrow: 'Industry not found',
    nfTitle: 'This industry *doesn’t exist*',
    nfText: 'The address may be mistyped. Choose one of the industries we serve.',
    allIndustries: 'All industries',
    ctaTitle: 'Your next *{name}* project',
  },
});

export default function Industries() {
  const { slug } = useParams();
  if (!slug) return <Overview />;
  const ind = industryBySlug(slug);
  return ind ? <Detail key={ind.slug} ind={ind} /> : <UnknownIndustry />;
}

/* ================================================================== */
/* Overview                                                            */
/* ================================================================== */
function IndustryRow({ ind, n }: { ind: Industry; n: number }) {
  const t = useDict(T);
  const l = useL();
  return (
    <article id={ind.slug} className={cn('grid scroll-mt-28 items-center gap-6 lg:gap-12 xl:gap-16', n % 2 === 0 ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]' : 'lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]')}>
      <Place image={ind.image} alt={l(ind.name)} eager={n === 1} className={cn('max-sm:rounded-2xl', n % 2 === 0 && 'lg:order-last')} />
      <div>
        <h2 className="display text-[30px] leading-[1.04] text-ink sm:text-[40px]">
          <Link to={`/industrite/${ind.slug}`} className="transition-colors hover:text-brand-700">
            {l(ind.name)}
          </Link>
        </h2>
        <p className="mt-3.5 text-[16px] leading-relaxed text-muted">{l(ind.intro)}</p>
        <ul className="mt-5 border-t border-line">
          {ind.points.map((p, i) => (
            <li key={i} className={cn('border-b border-line py-2.5 text-[14.5px] leading-snug text-ink-soft', i > 2 && 'max-lg:hidden')}>
              {l(p)}
            </li>
          ))}
        </ul>
        <ButtonLink to={`/industrite/${ind.slug}`} variant="dark" className="mt-6" iconRight={<ArrowRight className="h-4 w-4" />}>
          {t('explore')}
        </ButtonLink>
      </div>
    </article>
  );
}

function Overview() {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  usePageTitle(ts('nav_industries'));
  return (
    <>
      <section className="bg-paper pb-10 pt-8 sm:pb-14 sm:pt-12">
        <div className="container-x">
          <Breadcrumbs items={[{ label: ts('nav_industries') }]} />
          <div className="mt-8 animate-fade-up">
            <Eyebrow>{t('eyebrow')}</Eyebrow>
            <h1 className="display mt-4 max-w-4xl text-[40px] leading-[1.0] text-ink sm:text-[62px]">
              <Accent text={t('title')} />
            </h1>
            <p className="mt-5 max-w-2xl text-[16.5px] leading-[1.7] text-ink-soft">{t('lead')}</p>
          </div>
          <nav aria-label={ts('nav_industries')} className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
            {INDUSTRIES.map((ind) => (
              <button
                key={ind.slug}
                type="button"
                onClick={() => scrollToId(ind.slug)}
                className="h-11 shrink-0 rounded-full border border-line bg-white px-5 text-[14.5px] font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink"
              >
                {l(ind.name)}
              </button>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-paper pb-16 sm:pb-24">
        <div className="container-x space-y-14 sm:space-y-24">
          {INDUSTRIES.map((ind, i) => (
            <Reveal key={ind.slug}>
              <IndustryRow ind={ind} n={i + 1} />
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBand image="/images/p/mostra-finishing.webp" className="bg-paper" />
    </>
  );
}

/* ================================================================== */
/* Detail                                                              */
/* ================================================================== */
function Detail({ ind }: { ind: Industry }) {
  const t = useDict(T);
  const tc = useDict(C);
  const ts = useDict(site);
  const l = useL();
  const products = useActiveProducts();
  const cats = useCategories();
  const allProjects = useDb((s) => s.projects);
  const [open, setOpen] = useState<number | null>(null);
  const name = l(ind.name);
  usePageTitle(name);

  const picks = useMemo(() => {
    const byId = ind.productIds.map((id) => products.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
    if (byId.length >= 4) return byId.slice(0, 8);
    const more = products.filter((p) => ind.categoryIds.includes(p.categoryId) && !byId.includes(p));
    return [...byId, ...more].slice(0, 8);
  }, [products, ind]);
  const linkedCats = cats.filter((c) => ind.categoryIds.includes(c.id));
  const techs = ind.tech.map(techById).filter((x): x is NonNullable<typeof x> => !!x);
  // only jobs that were really done; the products above already serve as examples
  const jobs = useMemo(() => projectsForIndustry(ind, allProjects.filter(isRealJob)).slice(0, 3), [ind, allProjects]);
  const others = INDUSTRIES.filter((x) => x.slug !== ind.slug);
  const pill = 'inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-[14px] font-semibold text-ink-soft transition-colors hover:border-ink hover:text-ink';

  return (
    <>
      {/* Hero */}
      <section className="bg-paper pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="container-x">
          <Breadcrumbs items={[{ label: ts('nav_industries'), to: '/industrite' }, { label: name }]} />
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-12 xl:gap-16">
            <div className="animate-fade-up">
              <h1 className="display text-[40px] leading-[1.0] text-ink sm:text-[56px]">{name}</h1>
              <p className="mt-5 text-[16.5px] leading-[1.7] text-ink-soft">{l(ind.intro)}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink to={QUOTE_HREF} size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {tc('quote')}
                </ButtonLink>
                <a href="#produktet" className="inline-flex h-13 items-center gap-2 rounded-full border border-ink/20 px-7 text-[15px] font-semibold text-ink transition hover:border-ink">
                  {tc('products')}
                </a>
              </div>
            </div>
            <Place image={ind.image} alt={name} eager className="max-sm:rounded-2xl" />
          </div>
          <ul className="mt-10 grid border-t border-line sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {ind.points.map((p, i) => (
              <li key={i} className="border-b border-line py-3 text-[15px] font-medium leading-snug text-ink">
                {l(p)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Requirements + technology */}
      <section className="border-y border-line bg-white py-16 sm:py-24">
        <div className="container-x">
          <Reveal>
            <Heading eyebrow={t('reqEyebrow')} title={t('reqTitle')} />
          </Reveal>
          <div className="mt-10 grid gap-x-14 gap-y-8 sm:grid-cols-2 sm:gap-y-12">
            {ind.requirements.map((r, i) => (
              <div key={i} className="border-t-2 border-ink pt-4">
                <h3 className="text-[18.5px] font-semibold leading-snug text-ink">{l(r.title)}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{l(r.text)}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 border-t border-line pt-6 sm:mt-14">
            <div className="text-[14.5px] font-semibold text-ink">{t('techEyebrow')}</div>
            <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {techs.map((x) => (
                <Link key={x.id} to={`/teknologjia#${x.id}`} className={pill}>
                  {l(x.name)}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Products */}
      {picks.length > 0 && (
        <section id="produktet" className="scroll-mt-20 py-16 sm:py-24">
          <div className="container-x">
            <Reveal>
              <Heading eyebrow={t('productsEyebrow')} title={t('productsTitle', { name })} text={t('productsText')} />
            </Reveal>
            {linkedCats.length > 0 && (
              <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                {linkedCats.map((c) => (
                  <Link key={c.id} to={`/produktet/${c.slug}`} className={pill}>
                    {t('allIn', { name: l(c.name) })}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
              {picks.map((p, i) => (
                <Reveal key={p.id} delay={(i % 4) * 70} className="h-full">
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Finished jobs, once there are any */}
      {jobs.length > 0 && (
        <section className="border-t border-line bg-white py-16 sm:py-24">
          <div className="container-x">
            <Reveal>
              <Heading
                eyebrow={t('projectsEyebrow')}
                title={t('projectsTitle')}
                action={
                  <ButtonLink to="/projektet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                    {t('allProjects')}
                  </ButtonLink>
                }
              />
            </Reveal>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map((p, i) => (
                <button key={p.id} type="button" onClick={() => setOpen(i)} className="group block w-full text-left">
                  <span className="block aspect-[4/3] overflow-hidden rounded-2xl bg-sand">
                    <Img src={p.image} small alt={l(p.title)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </span>
                  <span className="mt-3.5 block text-[17px] font-semibold leading-snug text-ink group-hover:text-brand-700">{l(p.title)}</span>
                  <span className="mt-1 block text-[13.5px] text-muted">{placeOf(p)}</span>
                </button>
              ))}
            </div>
          </div>
          <ProjectLightbox projects={jobs} index={open ?? 0} open={open !== null} onClose={() => setOpen(null)} onIndex={setOpen} />
        </section>
      )}

      {/* Other industries */}
      <section className="border-t border-line py-14 sm:py-20">
        <div className="container-x">
          <h2 className="display text-[26px] text-ink sm:text-[34px]">{t('otherEyebrow')}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-x-5">
            {others.map((o) => (
              <Link key={o.slug} to={`/industrite/${o.slug}`} className="group block">
                <span className="block aspect-[16/10] overflow-hidden rounded-2xl bg-sand">
                  <Img src={o.image} small alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </span>
                <span className="mt-2.5 block text-[15.5px] font-semibold leading-snug text-ink group-hover:text-brand-700">{l(o.name)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title={t('ctaTitle', { name })} />
    </>
  );
}

function UnknownIndustry() {
  const t = useDict(T);
  const l = useL();
  usePageTitle(t('nfEyebrow'));
  return (
    <NotFoundBlock
      icon={<SearchX className="h-6 w-6" />}
      eyebrow={t('nfEyebrow')}
      title={t('nfTitle')}
      text={t('nfText')}
      actions={
        <ButtonLink to="/industrite" variant="dark" iconRight={<ArrowRight className="h-4 w-4" />}>
          {t('allIndustries')}
        </ButtonLink>
      }
    >
      <ul className="grid gap-2 sm:grid-cols-2">
        {INDUSTRIES.map((ind) => (
          <li key={ind.slug}>
            <Link to={`/industrite/${ind.slug}`} className="flex items-center justify-between rounded-xl px-3 py-2.5 text-[15px] font-semibold text-ink hover:bg-paper">
              {l(ind.name)} <ArrowRight className="h-4 w-4 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </NotFoundBlock>
  );
}
