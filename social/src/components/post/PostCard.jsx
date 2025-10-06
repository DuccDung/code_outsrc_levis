import { useState, useEffect } from "react";
import { MessageCircle, Heart, Share2, X, ChevronLeft, ChevronRight, MoreVertical } from "lucide-react";
import BoxComment from "./BoxComment";

export default function PostCard({ post, onEdit, onDelete, onChangePrivacy }) {
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [likes, setLikes] = useState(post.likes || 0);
  const [liked, setLiked] = useState(false);
  const [shares, setShares] = useState(post.shares || 0);

  const [showModal, setShowModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 🆕 Dropdown cài đặt
  const [showMenu, setShowMenu] = useState(false);

  const images = post.media?.filter(f => f.mediaType === "image") || [];

  const toggleLike = () => {
    setLiked(prevLiked => {
      setLikes(prevLikes => (prevLiked ? prevLikes - 1 : prevLikes + 1));
      return !prevLiked;
    });
  };

  const handleShare = () => setShares(prev => prev + 1);

  const openModal = (index) => {
    setCurrentIndex(index);
    setShowModal(true);
  };

  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  const avatar = post.photoPath || "/default-avatar.png";

  // 🆕 Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".post-menu")) setShowMenu(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // 🆕 Keyboard điều hướng modal
  useEffect(() => {
    const handleKey = (e) => {
      if (!showModal) return;
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showModal]);

  return (
    <div className="bg-white rounded-2xl shadow p-4 flex gap-4 relative">
      {/* Avatar */}
      <div className="flex-shrink-0">
        <img
          src={avatar}
          alt={post.accountName || "Người dùng"}
          className="w-10 h-10 rounded-full border"
        />
      </div>

      {/* Content */}
      <div className="flex-1">
        {/* Header */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span className="font-semibold text-gray-900">
            {post.accountName || "Người dùng"}
          </span>
          <div className="relative post-menu">
            <button
              onClick={() => setShowMenu(prev => !prev)}
              className="p-1 rounded-full hover:bg-gray-100"
            >
              <MoreVertical size={18} />
            </button>

            {/* Dropdown menu */}
            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white border rounded-xl shadow-lg z-50">
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onEdit?.(post);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  ✏️ Chỉnh sửa bài viết
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onChangePrivacy?.(post);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  🔒 Chỉnh sửa người xem
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDelete?.(post);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-red-100 text-red-600"
                >
                  🗑 Xoá bài viết
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="mt-2 space-y-3">
          {post.content && <p className="text-gray-800">{post.content}</p>}

          {/* Ảnh */}
        {images.length > 0 && (
          <div className={images.length === 1 ? "w-full" : "grid grid-cols-2 gap-2"}>
            {images.slice(0, 4).map((file, idx) => {
              const isLastVisible = idx === 3 && images.length > 4;
              return (
                <div
                  key={idx}
                  className="relative cursor-pointer group"
                  onClick={() => openModal(idx)}
                >
                  <img
                    src={file.mediaUrl}
                    className={`w-full rounded-lg object-cover ${
                      images.length === 1 ? "max-h-[500px]" : "max-h-60"
                    }`}
                    alt={`post-img-${idx}`}
                  />
        
                  {/* 🆕 Overlay đen + dấu + */}
                  {isLastVisible && (
                    <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center text-white text-3xl font-bold">
                      +{images.length - 4}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}


          {/* Video */}
          {post.media?.filter(f => f.mediaType === "video").length > 0 && (
            <div className="space-y-2">
              {post.media
                .filter(f => f.mediaType === "video")
                .map((file, idx) => (
                  <video key={idx} controls className="w-full rounded-lg">
                    <source src={file.mediaUrl} type="video/mp4" />
                    Trình duyệt không hỗ trợ video.
                  </video>
                ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center gap-6 text-gray-500 text-sm">
          <button
            className={`flex items-center gap-1 ${
              liked ? "text-red-500" : "hover:text-red-500"
            }`}
            onClick={toggleLike}
          >
            <Heart size={18} fill={liked ? "red" : "none"} />
            {likes}
          </button>

          <button
            className="flex items-center gap-1 hover:text-blue-600"
            onClick={() => setShowComments(true)}
          >
            <MessageCircle size={18} />
            {comments.length}
          </button>

          <button
            className="flex items-center gap-1 hover:text-green-600"
            onClick={handleShare}
          >
            <Share2 size={18} />
            {shares}
          </button>
        </div>
      </div>

      {/* Popup Comment */}
      {showComments && (
        <BoxComment
          comments={comments}
          setComments={setComments}
          onClose={() => setShowComments(false)}
        />
      )}

      {/* Modal xem ảnh */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300"
            onClick={() => setShowModal(false)}
          >
            <X size={30} />
          </button>

          <button
            className="absolute left-4 text-white hover:text-gray-300"
            onClick={prevImage}
          >
            <ChevronLeft size={40} />
          </button>

          <img
            src={images[currentIndex].mediaUrl}
            alt={`modal-img-${currentIndex}`}
            className="max-h-[90vh] max-w-[90vw] rounded-lg shadow-lg object-contain"
          />

          <button
            className="absolute right-4 text-white hover:text-gray-300"
            onClick={nextImage}
          >
            <ChevronRight size={40} />
          </button>
        </div>
      )}
    </div>
  );
}
