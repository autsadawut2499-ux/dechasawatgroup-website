"use client";

import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { useBlogPostBySlug } from "@/hooks/usePublicBlogPosts";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingContactButton } from "@/components/layout/FloatingContactButton";
import { Container } from "@/components/ui/Container";
import { formatDate } from "@/lib/utils";
import { FormattedText } from "@/lib/richText";
import type { BlogPost } from "@/lib/types";

interface BlogDetailPageClientProps {
  slug: string;
  /** Server-fetched post so the page renders immediately (and stays visible for long articles). */
  initialPost?: BlogPost | null;
}

export function BlogDetailPageClient({ slug, initialPost = null }: BlogDetailPageClientProps) {
  const { post: remotePost, loading } = useBlogPostBySlug(slug);
  const post = remotePost ?? initialPost;
  const heroImage = post ? post.featuredImageUrl || post.coverImageUrl : "";

  return (
    <>
      <Navbar forceSolid />
      <main className="bg-white pb-24 pt-32 lg:pb-32">
        <Container className="max-w-3xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-brand-blue"
          >
            <ArrowLeft className="h-4 w-4" />
            กลับไปหน้าบทความ
          </Link>

          {loading && !post ? (
            <div className="mt-8 space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded-lg bg-surface-off" />
              <div className="h-72 w-full animate-pulse rounded-xl2 bg-surface-off" />
              <div className="h-4 w-full animate-pulse rounded bg-surface-off" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-surface-off" />
            </div>
          ) : !post ? (
            <div className="mt-14 rounded-xl2 border border-dashed border-ink/15 py-16 text-center text-sm text-ink-faint">
              ไม่พบบทความที่คุณต้องการ อาจถูกลบไปแล้วหรือยังไม่ได้เผยแพร่
            </div>
          ) : (
            <article>
              <span className="mt-8 flex items-center gap-1.5 text-xs font-medium text-ink-faint">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(post.createdAt)}
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{post.title}</h1>
              <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">{post.excerpt}</p>

              {heroImage && (
                <div className="mt-8 overflow-hidden rounded-xl2 shadow-card">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs can be any external host */}
                  <img src={heroImage} alt={post.title} className="w-full object-cover" />
                </div>
              )}

              <div className="prose-content mt-10 space-y-5 text-base leading-relaxed text-ink-soft">
                {post.content
                  .split(/\n\s*\n/)
                  .map((paragraph) => paragraph.trim())
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                      <FormattedText text={paragraph} />
                    </p>
                  ))}
              </div>
            </article>
          )}
        </Container>
      </main>
      <Footer />
      <FloatingContactButton />
    </>
  );
}
