import { Link } from "react-router-dom";
import { useCourseViewModel } from '@presentation/hooks/useCourseViewModel';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';
import { Zap, Shield, Clock } from 'lucide-react';
import { HomePageSkeleton } from '@presentation/components/ui/HomePageSkeleton';

export default function HomePage() {
  const { t } = useLanguage();
  const { courses, loading, error } = useCourseViewModel();

  if (loading) return <HomePageSkeleton />;

  if (error) return (
    <div className="min-h-screen flex items-center justify-center text-red-400 bg-background">
      <div className="text-center">
        <div className="text-4xl mb-4">{AppIcons.WARNING}</div>
        <p>{error}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-white selection:bg-primary selection:text-white">

      {/* HERO SECTION */}
      <section className="relative py-24 px-6 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 animate-fade-in-up">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-blue-300 text-sm font-semibold tracking-wide uppercase">
            {t.HOME.HERO_TAG}
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            {t.HOME.HERO_TITLE_START}<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">{t.HOME.HERO_TITLE_HIGHLIGHT}</span>{t.HOME.HERO_TITLE_END}
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            {t.HOME.HERO_SUBTITLE}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#courses" className="px-8 py-4 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1">
              {t.HOME.EXPLORE_BTN}
            </a>
            <Link to="/register" className="px-8 py-4 bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 hover:border-gray-500 rounded-xl font-bold text-lg transition-all">
              {t.HOME.JOIN_FREE}
            </Link>
          </div>
        </div>
      </section>

      {/* VALUE PROPS */}
      <section className="py-16 border-y border-gray-800/50 bg-black/20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-gray-800/20 border border-gray-700/50 hover:bg-gray-800/40 transition">
            <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <Clock size={24} />
            </div>
            <h2 className="text-xl font-bold mb-2">{t.HOME.SELF_PACED}</h2>
            <p className="text-gray-400">{t.HOME.SELF_PACED_DESC}</p>
          </div>
          <div className="p-6 rounded-2xl bg-gray-800/20 border border-gray-700/50 hover:bg-gray-800/40 transition">
            <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
              <Zap size={24} />
            </div>
            <h2 className="text-xl font-bold mb-2">{t.HOME.UPDATED_CONTENT}</h2>
            <p className="text-gray-400">{t.HOME.UPDATED_CONTENT_DESC}</p>
          </div>
          <div className="p-6 rounded-2xl bg-gray-800/20 border border-gray-700/50 hover:bg-gray-800/40 transition">
            <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 mb-4">
              <Shield size={24} />
            </div>
            <h2 className="text-xl font-bold mb-2">{t.HOME.CERTIFICATION}</h2>
            <p className="text-gray-400">{t.HOME.CERTIFICATION_DESC}</p>
          </div>
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section id="courses" className="py-20 px-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              {AppIcons.GRADUATION} {t.HOME.FEATURED_TITLE}
            </h2>
            <p className="text-gray-400">{t.HOME.EXPLORE_DESC}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => (
            <Link to={`/courses/${course.id}`} key={course.id} className="block group h-full">
              <div className="bg-background-card p-1 rounded-2xl border border-background-border hover:border-primary/50 transition-all duration-300 h-full hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

                <div className="p-7 h-full flex flex-col">
                  <div className="mb-4 flex justify-between items-start">
                    <div className="flex gap-2">
                      <div className="px-3 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {t.HOME.COURSE_TAG}
                      </div>
                      {course.status && course.status !== 'PUBLISHED' && (
                        <div className={`px-3 py-1 text-xs font-bold rounded-full border ${course.status === 'DRAFT' ? 'bg-gray-500/10 text-gray-400 border-gray-500/20' :
                          course.status === 'PENDING_REVIEW' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                            'bg-red-500/10 text-red-400 border-red-500/20'
                          }`}>
                          {course.status === 'DRAFT' ? t.HOME.STATUS_DRAFT :
                            course.status === 'PENDING_REVIEW' ? t.HOME.STATUS_REVIEW :
                              t.HOME.STATUS_REJECTED}
                        </div>
                      )}
                    </div>
                  </div>

                  <h2 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                    {course.title}
                  </h2>

                  <p className="text-gray-400 mb-6 line-clamp-3 text-sm leading-relaxed flex-grow">
                    {course.description}
                  </p>

                  <div className="pt-6 border-t border-gray-800 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-white">
                        {course.author?.firstName ? course.author.firstName.charAt(0).toUpperCase() : 'A'}
                      </div>
                      <span>{course.author ? `${course.author.firstName} ${course.author.lastName}` : t.HOME.INSTRUCTOR}</span>
                    </div>
                    <div className="text-primary group-hover:translate-x-1 transition-transform">
                      {AppIcons.ARROW_RIGHT}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FOOTER SIMPLE */}
      <footer className="py-10 text-center text-gray-400 text-sm border-t border-gray-800">
        <p>&copy; {new Date().getFullYear()}{t.HOME.FOOTER_TEXT}</p>
      </footer>
    </div>
  );
}