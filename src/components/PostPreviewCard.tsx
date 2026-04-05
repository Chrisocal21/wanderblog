import { Link } from 'react-router-dom'
import { Post } from '../types'
import { formatDate, getExcerpt, estimateReadTime } from '../lib/storage'
import { useBasePath } from '../hooks/useBasePath'

interface PostPreviewCardProps {
  post: Post
}

export default function PostPreviewCard({ post }: PostPreviewCardProps) {
  const basePath = useBasePath()
  const defaultImage = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=600&fit=crop'
  
  // Extract position from URL if present
  const imageUrl = post.coverImageUrl?.split('#')[0] || defaultImage
  const imagePosition = post.coverImageUrl?.includes('#position=') 
    ? decodeURIComponent(post.coverImageUrl.split('#position=')[1])
    : 'center center'
  const excerpt = getExcerpt(post.contentJson, post.excerpt)
  
  return (
    <Link to={post.slug ? `${basePath}/post/${post.slug}` : basePath}>
      <article className="
        relative overflow-hidden rounded-xl bg-card 
        cursor-pointer transition-all duration-300
        hover:scale-[1.02] active:scale-[0.98]
        aspect-[16/9]
      ">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${imageUrl})`,
            backgroundPosition: imagePosition
          }}
        />
        
        {/* Gradient Overlay */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 100%)'
          }}
        />
        
        {/* Trip Tag Badge */}
        {post.tripTag && (
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="text-xs font-medium text-foreground/90">
              {post.tripTag}
            </span>
          </div>
        )}
        
        {/* Read Time Badge */}
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
          <span className="text-xs font-medium text-foreground/90">
            {estimateReadTime(post.contentJson)} min
          </span>
        </div>
        
        {/* Content */}
        <div className="relative p-6 flex flex-col justify-end h-full">
          <h2 className="text-2xl font-semibold text-white leading-tight mb-2 drop-shadow-lg">
            {post.title}
          </h2>

          {excerpt && (
            <p className="mb-3 max-w-xl text-sm text-gray-200/90 drop-shadow-lg">
              {excerpt}
            </p>
          )}
          
          <div className="flex items-center gap-2 text-sm text-gray-200 drop-shadow-lg">
            <time dateTime={new Date(post.publishedAt || post.createdAt).toISOString()}>
              {formatDate(post.publishedAt || post.createdAt)}
            </time>
          </div>
        </div>
      </article>
    </Link>
  )
}
