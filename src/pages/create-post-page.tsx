import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HomeCreatePost } from "@/components/client/home/home-create-post"
import { HomeCreateSidebar } from "@/components/client/home/home-create-sidebar"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import postAPI, { type Post as ApiPost } from "@/api/post/postAPI";

export function CreatePostPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Check if this is edit mode
  const editPostId = location.pathname.startsWith("/edit-post/") 
    ? location.pathname.split("/edit-post/")[1] 
    : null;
  
  const [editPost, setEditPost] = useState<ApiPost | null>(null);
  const [loading, setLoading] = useState(!!editPostId);
  const [title, setTitle] = useState("Chỉnh sửa bài đăng");

  useEffect(() => {
    if (editPostId) {
      // Fetch post data for editing
      const fetchPost = async () => {
        try {
          setLoading(true);
          const response = await postAPI.getPostById(Number(editPostId));
          if (response.status.code === "200" && response.data) {
            // Handle both array and single object formats
            const postData = Array.isArray(response.data) 
              ? response.data[0] 
              : response.data;
            setEditPost(postData);
            setTitle(`Chỉnh sửa: ${postData.title || ""}`);
          } else {
            toast.error("Không tìm thấy bài đăng");
            navigate("/my-posts");
          }
        } catch (error) {
          console.error("Error fetching post for edit:", error);
          toast.error("Không thể tải bài đăng");
          navigate("/my-posts");
        } finally {
          setLoading(false);
        }
      };
      fetchPost();
    }
  }, [editPostId, navigate]);

  const handleEditSuccess = () => {
    toast.success("Cập nhật thành công! Vui lòng chờ bộ phận kiểm duyệt duyệt bài");
    navigate("/my-posts");
  };

  if (loading) {
    return (
      <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
        <LeftSidebar />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Đang tải bài đăng...</p>
          </div>
        </div>
        <HomeCreateSidebar />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />
      <HomeCreatePost 
        editPost={editPost || undefined}
        onEditSuccess={handleEditSuccess}
      />
      <HomeCreateSidebar />
    </main>
  )
}
