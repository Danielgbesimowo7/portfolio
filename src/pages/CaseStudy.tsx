import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { getCaseStudy } from '../data/caseStudies';
import {
  accentVars,
  Assumptions,
  CaseHeader,
  DecisionBlock,
  DecisionsIntro,
  EdgeStates,
  Flow,
  InShort,
  LookingBack,
  MoreScreens,
  NextCase,
  Problems,
  System,
} from '../components/case/Sections';
import { LandingFooter } from '../components/landing/Contact';
import { CampusShelfCase } from './CampusShelfCase';
import { CAMPUS_LIVE } from '../data/campusShelf';

export function CaseStudy() {
  const { slug } = useParams();
  return slug === 'campusshelf' && CAMPUS_LIVE ? <CampusShelfCase /> : <AppCaseStudy slug={slug} />;
}

function AppCaseStudy({ slug }: { slug: string | undefined }) {
  const c = getCaseStudy(slug);

  useEffect(() => {
    if (c) document.title = `${c.name} — Daniel Gbesimowo`;
    return () => {
      document.title = 'Daniel Gbesimowo — Product Designer';
    };
  }, [c]);

  if (!c) return <Navigate to="/" replace />;

  return (
    // keyed so every in-view animation resets when moving between case studies;
    // data-nav keeps "Work" highlighted in the nav
    <div key={c.slug} data-nav="work" style={accentVars(c)} className="bg-paper text-text">
      <main>
        <CaseHeader c={c} />
        <InShort c={c} />
        <Problems c={c} />
        <Assumptions c={c} />
        <Flow c={c} />
        <DecisionsIntro />
        {c.decisions.map((d, i) => (
          <DecisionBlock key={d.title} d={d} n={i + 1} last={i === c.decisions.length - 1} />
        ))}
        <div className="h-8" />
        <EdgeStates c={c} />
        <System c={c} />
        <LookingBack c={c} />
        <MoreScreens c={c} />
        <NextCase c={c} />
      </main>
      <LandingFooter />
    </div>
  );
}
