import type { Blog } from './types';
import { placeholderImages } from './placeholder-images';

const rawBlogs: Omit<Blog, 'imageUrl'>[] = [
    {
        id: '1',
        title: 'The Future of Sustainable Farming in India',
        excerpt: 'Exploring innovative techniques and government policies that are shaping the future of eco-friendly agriculture in the subcontinent.',
        date: 'July 28, 2024',
        imageId: 'blog-sustainable-farming',
    },
    {
        id: '2',
        title: 'A Guide to Drip Irrigation for Small Farms',
        excerpt: 'Learn how to implement a cost-effective drip irrigation system to conserve water and maximize crop yield, even on a small plot of land.',
        date: 'July 25, 2024',
        imageId: 'farm-field-bg',
    },
    {
        id: '3',
        title: 'Top 5 Monsoon Crops for High Profits',
        excerpt: 'Discover the most profitable crops to cultivate during the Indian monsoon season, from traditional grains to high-demand vegetables.',
        date: 'July 22, 2024',
        imageId: 'blog-monsoon-crops',
    },
    {
        id: '4',
        title: 'How Kisango is Empowering Rural Labor',
        excerpt: 'A look into how our platform is connecting skilled agricultural workers with fair employment opportunities, transforming rural economies.',
        date: 'July 19, 2024',
        imageId: 'job-1',
    }
];

const enrichedBlogs: Blog[] = rawBlogs.map(blog => {
    const placeholder = placeholderImages.find(p => p.id === blog.imageId);
    return {
        ...blog,
        imageUrl: placeholder?.imageUrl || ''
    };
});

export const blogs: Blog[] = enrichedBlogs;
