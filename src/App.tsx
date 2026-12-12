import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { DOC_MAP, getDocPage } from './data/navigation';
import { TopNavSection } from './types/docs';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DocContent } from './components/DocContent';
import { TableOfContents } from './components/TableOfContents';
import { SearchModal } from './components/SearchModal';
import { PresentationStudio } from './components/PresentationStudio';

const THEME_STORAGE_KEY = 'agents-docs-theme';

function parseHashRoute(): { slug: string; anchor?: string } {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw) return { slug: 'slides' };
  const [slugPart, anchorPart] = raw.split('/');
  if (slugPart === 'slides') {
    return { slug: 'slides' };
  }
  if (slugPart && DOC_MAP[slugPart]) {
    return { slug: slugPart, anchor: anchorPart || undefined };
  }
  return { slug: 'slides' };
}

function readInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }
  return 'light';
}

export default function App() {
  const [activeSlug, setActiveSlug] = useState<string>(() => parseHashRoute().slug);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readInitialTheme());
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isPresentationView = activeSlug === 'slides';
  const currentPage = getDocPage(isPresentationView ? 'overview' : activeSlug);
  const activeTopNav: TopNavSection = isPresentationView
    ? 'presentation'
    : currentPage.topNav;

  // Sync theme to <html> class & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage failure
    }
  }, [theme]);

  // Global keyboard shortcuts: Cmd/Ctrl + K opens Algolia DocSearch
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !searchOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchOpen]);

  // Sync browser hash navigation (Back / Forward)
  useEffect(() => {
    const onHashChange = () => {
      const { slug, anchor } = parseHashRoute();
      setActiveSlug(slug);
      if (anchor) {
        window.setTimeout(() => {
          document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Scroll-spy for right-rail Table of Contents
  useEffect(() => {
    if (isPresentationView) return;
    const firstId = currentPage.sections[0]?.id ?? '';
    setActiveHeadingId(firstId);

    const sectionElements = currentPage.sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveHeadingId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-80px 0px -65% 0px',
        threshold: 0.05,
      }
    );

    sectionElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentPage, isPresentationView]);

  const navigateToPage = useCallback((slug: string, anchor?: string) => {
    if (slug === 'slides') {
      setActiveSlug('slides');
      if (window.location.hash !== '#slides') {
        window.history.pushState(null, '', '#slides');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = getDocPage(slug);
    setActiveSlug(target.slug);
    const nextHash = anchor ? `#${target.slug}/${anchor}` : `#${target.slug}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    if (anchor) {
      window.setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          setActiveHeadingId(anchor);
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelectTopNav = useCallback(
    (section: TopNavSection) => {
      switch (section) {
        case 'docs':
          navigateToPage('overview');
          break;
        case 'guides':
          navigateToPage('streaming');
          break;
        case 'examples':
          navigateToPage('orchestration');
          break;
        case 'reference':
          navigateToPage('api-reference');
          break;
        case 'presentation':
          navigateToPage('slides');
          break;
      }
    },
    [navigateToPage]
  );

  const handleJumpToSection = useCallback(
    (sectionId: string) => {
      setActiveHeadingId(sectionId);
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
      const nextHash = `#${currentPage.slug}/${sectionId}`;
      window.history.replaceState(null, '', nextHash);
    },
    [currentPage.slug]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-slate-900 dark:bg-[#090C12] dark:text-slate-100">
        <Header
          activeTopNav={activeTopNav}
          onSelectTopNav={handleSelectTopNav}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        {isPresentationView ? (
          <div className="mx-auto flex w-full max-w-[1440px]">
            <Sidebar
              activeSlug={activeSlug}
              onNavigate={(slug) => navigateToPage(slug)}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
            <main className="min-w-0 flex-1">
              <PresentationStudio
                theme={theme}
                onBackToDocs={() => navigateToPage('overview')}
              />
            </main>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-[1440px]">
            <Sidebar
              activeSlug={activeSlug}
              onNavigate={(slug) => navigateToPage(slug)}
              mobileOpen={mobileMenuOpen}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />

            <main className="flex min-w-0 flex-1 justify-between">
              <DocContent
                page={currentPage}
                onNavigate={(slug) => navigateToPage(slug)}
                onJumpToSection={handleJumpToSection}
              />

              <div className="pr-6">
                <TableOfContents
                  page={currentPage}
                  activeHeadingId={activeHeadingId}
                  onJumpToSection={handleJumpToSection}
                />
              </div>
            </main>
          </div>
        )}

        <SearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSelect={(slug, anchor) => navigateToPage(slug, anchor)}
        />
      </div>
    </MotionConfig>
  );
}
