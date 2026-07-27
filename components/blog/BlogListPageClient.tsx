"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { usePublishedBlogPosts } from "@/hooks/usePublicBlogPosts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContactButton } from "@/components/layout/FloatingContactButton";
import { Container } from "@/components/ui/Container";
import { AnimatedSection, StaggerGroup, StaggerItem } from "@/components/ui/AnimatedSection";
import { formatDate } from "@/lib/utils";

export function BlogListPageClient() {
  const { posts, loading } = usePublishedBlogPosts();

  return (
    <>
      <Navbar forceSolid />
      <main className="bg-white pb-24 pt-32 lg:pb-32">
        <Container>
          <AnimatedSection className="mx-auto max-w-2xl text-center">
            <span className="mb-3 inline-block rounded-full bg-brand-gradient-soft px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-brand-blue">
              Blog
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">บทความ &amp; ข่าวสาร</h1>
            <p className="mt-4 text-base text-ink-soft sm:text-lg">
              อัปเดตความรู้ เทคนิค และเรื่องราวจากทีมงาน Dechasawatgroup
            </p>
          </AnimatedSection>

          {loading && posts.length === 0 ? (
            <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-80 animate-pulse rounded-xl2 bg-surface-off shadow-soft" />
              ))}
            </div>
          ) : (
            <StaggerGroup className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <StaggerItem key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-xl2 bg-white shadow-soft transition-shadow duration-300 hover:shadow-card"
                  >
                    <div className="relative h-52 w-full overflow-hidden">
                      {post.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host
                        <img
                          src={post.coverImageUrl}
                          alt={post.title}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-brand-gradient-soft" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-ink-faint">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {formatDate(post.createdAt)}
                      </span>
                      <h2 className="mt-3 text-lg font-semibold text-ink transition-colors group-hover:text-brand-blue">
                        {post.title}
                      </h2>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">
                        {post.excerpt}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue">
                        อ่านต่อ
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          )}

          {!loading && posts.length === 0 && (
            <div className="mt-14 rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
              ยังไม่มีบทความให้แสดง
            </div>
          )}
        </Container>
      </main>
      <Footer />
      <FloatingContactButton />
    </>
  );
}
