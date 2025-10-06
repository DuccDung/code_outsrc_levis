import { useState } from "react";
import { Bell } from "lucide-react";

export default function NotificationBell() {
  // Mock data (sau này sẽ thay bằng API hoặc socket)
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Nguyễn Văn A đã gửi lời mời kết bạn", read: false },
    { id: 2, text: "Bạn có tin nhắn mới từ B", read: false },
    { id: 3, text: "Lê C đã thích bài viết của bạn", read: true },
  ]);

  const [open, setOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 rounded-full hover:bg-gray-100"
      >
        <Bell size={22} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-xl border z-50 animate-fade-in">
          <div className="flex justify-between items-center px-3 py-2 border-b">
            <span className="font-semibold text-gray-700">Thông báo</span>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-blue-600 hover:underline"
              >
                Đánh dấu đã đọc
              </button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="text-center text-gray-500 py-4">Không có thông báo</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-50 ${
                    !n.read ? "bg-blue-50" : ""
                  }`}
                >
                  {n.text}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
