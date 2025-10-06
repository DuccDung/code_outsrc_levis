import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { Image, Video, Settings } from "lucide-react"; // icon đẹp từ lucide-react
import { createPostService } from "../../services/postService";
export default function CreatePost({ onPostCreated }) {
  const { user } = useAuthStore();
  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]); // lưu ảnh/video
  const [showSetup, setShowSetup] = useState(false); // mở menu setup

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;


    // // TODO: Gọi API tạo bài viết kèm content + files
    // console.log("Tạo bài viết:", { content, files });

    const form_data = new FormData();
    form_data.append("userId", user.userId);
    form_data.append("content", content);

    files.forEach((file, index) => {
      form_data.append('files', file);  // Không cần dùng chỉ số ở đây
    });


    // Gửi yêu cầu POST mà không cần thiết lập Content-Type
    fetch('http://localhost:5175/api/Posts/post', {
      method: 'POST',
      headers: {
        'Accept': '*/*',  // Chấp nhận bất kỳ kiểu dữ liệu nào từ server
      },
      body: form_data  // Trình duyệt sẽ tự động thêm Content-Type là multipart/form-data
    })
      .then(response => response.json())
      .then(data => {
        console.log('Success:', data);
        alert("Tạo bài viết thành công!");
        setContent("");
        setFiles([]);
      })
      .catch(error => {
        console.error('Error:', error);
      });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-xl shadow flex flex-col gap-2"
    >
      {/* Ô nhập nội dung */}
      <textarea
        className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        placeholder="Bạn đang nghĩ gì?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />

      {/* Preview media */}
      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {files.map((file, i) => (
            <div key={i} className="relative group">
              {file.type.startsWith("image") ? (
                <img
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  className="rounded-lg object-cover w-full h-24"
                />
              ) : (
                <video
                  src={URL.createObjectURL(file)}
                  className="rounded-lg w-full h-24 object-cover"
                  controls
                />
              )}
              {/* Nút xóa */}
              <button
                type="button"
                onClick={() => handleRemoveFile(i)}
                className="absolute top-1 right-1 bg-black/70 text-white text-xs rounded-full px-2 opacity-0 group-hover:opacity-100 transition"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Thanh nút: ảnh, video, setup */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex gap-3">
          {/* Ảnh */}
          <label className="cursor-pointer p-2 rounded-full hover:bg-blue-300 hover:scale-105 transition flex items-center justify-center">
            <Image size={18} />
            <span className="hidden sm:inline">Ảnh</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          {/* Video */}
          <label className="cursor-pointer p-2 rounded-full hover:bg-blue-300 hover:scale-105 transition flex items-center justify-center">
            <Video size={18} />
            <span className="hidden sm:inline">Video</span>
            <input
              type="file"
              accept="video/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </label>
        </div>

        {/* Nút setup */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowSetup((prev) => !prev)}
            className="p-2 rounded-full hover:bg-gray-100"
          >
            <Settings size={18} />
          </button>

          {showSetup && (
            <div className="absolute right-0 mt-2 w-40 bg-white border rounded-xl shadow-lg p-2">
              <button className="w-full text-left px-2 py-1 hover:bg-gray-100 rounded">
                Công khai
              </button>
              <button className="w-full text-left px-2 py-1 hover:bg-gray-100 rounded">
                Bạn bè
              </button>
              <button className="w-full text-left px-2 py-1 hover:bg-gray-100 rounded">
                Chỉ mình tôi
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Nút đăng */}
      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded-lg mt-2 hover:bg-blue-600 transition"
      >
        Đăng
      </button>
    </form>
  );
}
