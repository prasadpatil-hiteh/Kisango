'use client';

import { useParams, notFound } from 'next/navigation';
import { blogs } from '@/lib/blogs';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function BlogPostPage() {
  const params = useParams();
  const { id } = params;

  const post = blogs.find((p) => p.id === id);

  if (!post) {
    notFound();
  }

  // Placeholder for full content. In a real CMS, this would be part of the blog data.
  const fullContent = `
<p>${post.excerpt}</p>
<br/>
<p>In the heart of India's agricultural landscape, a quiet revolution is underway. Sustainable farming, once a niche concept, is now entering the mainstream, driven by a combination of environmental necessity, government initiatives, and a growing consumer demand for healthier food. This shift promises not only to protect our natural resources but also to create a more resilient and profitable future for millions of farmers.</p>
<br/>
<h3 class="text-xl font-bold font-headline mt-4 mb-2">The Core Principles</h3>
<p>At its core, sustainable agriculture is about balance. It's about meeting the needs of the present without compromising the ability of future generations to meet their own. This involves a holistic approach that considers ecological health, economic profitability, and social equity. Key practices include minimizing soil erosion, conserving water, reducing reliance on chemical fertilizers and pesticides, and promoting biodiversity.</p>
<br/>
<h3 class="text-xl font-bold font-headline mt-4 mb-2">Water Conservation: The Drip Irrigation Miracle</h3>
<p>Water is a critical, and often scarce, resource in Indian agriculture. Traditional flood irrigation methods are notoriously inefficient, leading to massive water wastage. This is where technologies like drip irrigation come in. As highlighted in our "Guide to Drip Irrigation for Small Farms," this method delivers water directly to the roots of the plants, reducing evaporation and runoff. The results are staggering: water savings of up to 70% and significant increases in crop yield.</p>
<br/>
<p>By adopting these and other sustainable practices, Indian farmers are not just cultivating crops; they are cultivating a healthier planet and a more prosperous future for their communities. The journey is long, but the seeds of change have been sown, and they are beginning to bear fruit.</p>
`;


  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" asChild className="mb-6">
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
            </Link>
        </Button>
        <Card className="overflow-hidden">
            <div className="relative h-64 md:h-96 w-full">
                <Image
                    src={post.imageUrl}
                    alt={post.title}
                    fill
                    className="object-cover"
                    priority
                />
            </div>
            <div className="p-6 md:p-8">
                <p className="text-muted-foreground text-sm mb-2">{post.date}</p>
                <h1 className="text-3xl md:text-4xl font-bold font-headline mb-6">
                    {post.title}
                </h1>
                <div
                    className="prose prose-lg max-w-none text-foreground/90"
                    dangerouslySetInnerHTML={{ __html: fullContent }}
                />
            </div>
        </Card>
      </div>
    </div>
  );
}
