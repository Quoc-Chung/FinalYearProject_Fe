import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type MediaType = "IMAGE" | "VIDEO"

interface ProfilePostImage {
  imageId: number
  mediaType: MediaType
  objectKey: string
  fileName: string
  sortOrder: number
}

interface MediaCardProps {
  posts: { images: ProfilePostImage[] }[]
}

export function MediaCard({ posts }: MediaCardProps) {
  const allImages = posts.flatMap((post) => post.images).slice(0, 6)

  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Media gần đây</CardTitle>
        <CardDescription className="text-zinc-500">Ảnh/video từ PostImage</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2">
        {allImages.map((media) => (
          <div
            key={media.imageId}
            className="group relative aspect-square overflow-hidden rounded-lg border border-zinc-800"
          >
            <img
              src={media.objectKey}
              alt={media.fileName}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
            <span className="absolute right-1 bottom-1 rounded bg-zinc-950/80 px-1 py-0.5 text-[10px] text-zinc-200">
              {media.mediaType}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
