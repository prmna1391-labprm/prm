import React from 'react';
import { useApp } from '../context/AppContext';
import {
  IMAGES,
  LIBRARY_CATEGORIES,
  LIBRARY_ITEMS_BY_ID,
  toPersianDigits,
} from '../data/curriculum';
import { SmartImage } from '../components/SmartImage';

export const LibraryScreen: React.FC = () => {
  const { activeLibraryCategory, setActiveLibraryCategory } = useApp();
  const currentCategory =
    LIBRARY_ITEMS_BY_ID[activeLibraryCategory] || LIBRARY_CATEGORIES[0];

  return (
    <main className="max-w-5xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
      {/* Editorial Banner */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12 items-center">
        <div className="md:col-span-5">
          <SmartImage
            src={IMAGES.libraryManuscript}
            alt="نسخه‌های خطی و قلم نی کتابخانه ادبی"
            className="w-full h-44 md:h-52 object-cover"
            fallbackIcon="local_library"
            fallbackLabel="کتابخانه ادبی شیرین‌سخن"
          />
        </div>
        <div className="md:col-span-7 p-gutter-xl flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-light-secondary">گنجینه ادب و فرهنگ ایران</span>
          <h1 className="font-headline text-headline-lg text-light-on-surface">کتابخانه ادبی</h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            سفری خواندنی به دنیای شاعران، نویسندگان، قالب‌های شعری، آرایه‌های ادبی، دانش زبانی، حکایت‌ها و تاریخ ادبیات فارسی.
          </p>
        </div>
      </section>

      {/* Illustrated Cubic Topic Buttons */}
      <section aria-label="بخش‌های موضوعی کتابخانه" className="flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg text-light-on-surface">موضوعات کلیدی ادبیات</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-md items-stretch">
          {LIBRARY_CATEGORIES.map((topic) => {
            const isActive = activeLibraryCategory === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveLibraryCategory(topic.id)}
                aria-pressed={isActive}
                className={`group bg-light-surface-container-lowest rounded-xl overflow-hidden shadow-sm flex flex-col text-right transition-colors duration-state-change focus-visible:outline-2 focus-visible:outline-light-primary cursor-pointer ${
                  isActive
                    ? 'border border-light-primary ring-2 ring-light-primary'
                    : 'border border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <div className="w-full aspect-square overflow-hidden bg-light-surface-container-low">
                  <SmartImage
                    src={topic.image}
                    alt={topic.alt}
                    className="w-full h-full object-cover"
                    fallbackIcon="auto_stories"
                    fallbackLabel={topic.title}
                  />
                </div>
                <div className="p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-light-on-surface">{topic.title}</span>
                    <span className="font-label text-label-sm text-light-primary bg-emerald-tint px-2 py-0.5 rounded-full tabular-nums">
                      {toPersianDigits(topic.items.length)} مورد
                    </span>
                  </div>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {topic.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Topic Header & Cards Grid */}
      <section aria-label="محتوای انتخاب‌شده کتابخانه" className="flex flex-col gap-gutter-md">
        <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-primary">
            {currentCategory.title}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {currentCategory.desc}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
          {currentCategory.items.map((item) => (
            <article
              key={item.title}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-sm h-full"
            >
              {item.tag && (
                <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-md py-gutter-xs rounded-full self-start">
                  {item.tag}
                </span>
              )}
              <h3 className="font-title text-title-lg text-light-on-surface">{item.title}</h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
