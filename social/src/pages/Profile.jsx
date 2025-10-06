  import { useParams, useNavigate } from "react-router-dom";
  import { useEffect, useState } from "react";
  import { MoreVertical } from "lucide-react"; // icon ba chấm
  import PostCard from "../components/post/PostCard";
  import { meService } from "../services/authService";
  import { useAuthStore } from "../store/authStore";


  export default function Profile() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [currentUser, setCurrentUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const { user } = useAuthStore();
    
    useEffect(() => {
      const fetchMe = async () => {
        try {
          const res = await fetch(`http://localhost:5175/api/get_profile/${id}`);
          if (!res.ok) throw new Error("Không thể tải dữ liệu người dùng");
          const data = await res.json();
          setProfile(data)
          setCurrentUser(data);
        } catch (err) {
          console.error("Không lấy được thông tin người dùng hiện tại", err);
        }
      };
      fetchMe();
    }, []);

  useEffect(() => {
      if (!user) {
        navigate("/login");
        return;
      }

      const fetchPosts = async () => {
        try {
          setLoading(true);
          fetch(`http://localhost:5175/api/get/post?userId=${id}`)
            .then(res => res.json())
            .then(data => {
              setPosts(data);  // Dùng data, không phải result
            });
        } catch (err) {
          console.error("Fetch_home_posts_error:", err);
        } finally {
          setLoading(false);
        }
      };

      fetchPosts();
    }, [user, navigate]);

    useEffect(() => {
      let isMounted = true;
      const fetchProfile = async () => {
        try {
          setLoading(true);
          setError(null);
          const res = await fetch(`http://localhost:5175/api/get_profile/${id}`);
          if (!res.ok) throw new Error("Không thể tải dữ liệu người dùng");
          const data = await res.json();

          const filteredPosts = data.posts?.filter(
            (p) => p.authorId === id || p.isShared
          );
        } catch (err) {
          if (isMounted) setError(err.message);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      if (id) fetchProfile();
      return () => {
        isMounted = false;
      };
    }, [id]);

    const handleFollowClick = async () => {
      if (!profile) return;
      try {
        if (profile.isFollowing) {
          await fetch(`/api/follow/${id}`, { method: "DELETE" });
          setProfile({
            ...profile,
            isFollowing: false,
            followers: (profile.followers || 0) - 1,
          });
        } else {
          await fetch(`/api/follow/${id}`, { method: "POST" });
          setProfile({
            ...profile,
            isFollowing: true,
            followers: (profile.followers || 0) + 1,
          });
        }
      } catch (err) {
        console.error("Follow error:", err);
      }
    };

    const handleFriendClick = async () => {
      if (!profile) return;
      try {
        if (profile.friendStatus === "friends") {
          await fetch(`/api/friends/${id}`, { method: "DELETE" });
          setProfile({ ...profile, friendStatus: "none" });
        } else if (profile.friendStatus === "requested") {
          await fetch(`/api/friends/cancel/${id}`, { method: "POST" });
          setProfile({ ...profile, friendStatus: "none" });
        } else {
          await fetch(`/api/friends/${id}`, { method: "POST" });
          setProfile({ ...profile, friendStatus: "requested" });
        }
      } catch (err) {
        console.error("Friend error:", err);
      }
    };

    const handleMessageClick = () => navigate("/messages");

    const handleReport = () => {
      alert("Báo cáo người dùng!");
      setMenuOpen(false);
    };

    const handleBlock = () => {
      alert("Người dùng đã bị chặn!");
      setMenuOpen(false);
    };

    if (loading) return <p className="text-center py-10">⏳ Đang tải...</p>;
    if (error) return <p className="text-center text-red-500 py-10">❌ {error}</p>;
    if (!profile) return <p className="text-center py-10">Không tìm thấy người dùng</p>;

    const isOwnProfile =
      currentUser && Number(currentUser.id) === Number(profile.id); // đang không so sánh được id


    return (
  <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
    {/* Profile Card */}
    <div className="bg-gradient-to-r from-blue-50 to-white border rounded-2xl shadow-md p-6 relative">
      
      {/* 3-dot menu */}
      {!isOwnProfile && (
        <div className="absolute top-4 right-4">
          <button
            className="p-2 rounded-full hover:bg-gray-100 transition"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MoreVertical size={20} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white border rounded-xl shadow-lg z-50 overflow-hidden">
              {profile.isFollowing && (
                <button
                  onClick={handleFollowClick}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Bỏ theo dõi
                </button>
              )}
              {profile.friendStatus === "friends" && (
                <button
                  onClick={handleFriendClick}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                >
                  Hủy kết bạn
                </button>
              )}
              <button
                onClick={handleBlock}
                className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Chặn
              </button>
              <button
                onClick={handleReport}
                className="block w-full text-left px-4 py-2 hover:bg-red-50 text-red-600"
              >
                Báo cáo
              </button>
            </div>
          )}
        </div>
      )}

      {/* Avatar + Info */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        {/* Avatar */}
        <img
          src={profile.backgroundUrl || "/default-avatar.png"}
          alt="avatar"
          className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-lg object-cover"
        />

        {/* Info */}
        <div className="flex-1 text-center md:text-left space-y-3">
          <h1 className="text-2xl font-bold tracking-tight">{profile.fullName}</h1>
          <p className="text-gray-600">{profile.bio || "Chưa có tiểu sử"}</p>

          {/* Stats */}
          <div className="flex justify-center md:justify-start gap-6 text-gray-700">
            <span className="text-center">
              <b className="text-lg">{profile.posts?.length || 0}</b><br />
              <span className="text-sm">Bài viết</span>
            </span>
            <span className="text-center">
              <b className="text-lg">{profile.followers || 0}</b><br />
              <span className="text-sm">Người theo dõi</span>
            </span>
            <span className="text-center">
              <b className="text-lg">{profile.following || 0}</b><br />
              <span className="text-sm">Đang theo dõi</span>
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 justify-center md:justify-start pt-2">
            {isOwnProfile ? (
              <button
                onClick={() => navigate("/edit-profile")}
                className="px-5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-sm font-medium shadow-sm transition"
              >
                ✏️ Chỉnh sửa trang cá nhân
              </button>
            ) : (
              <>
                <button
                  onClick={handleFollowClick}
                  className={`px-5 py-2 rounded-xl text-sm font-medium shadow-sm transition 
                    ${profile.isFollowing
                      ? "bg-gray-300 text-black hover:bg-gray-400"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                    }`}
                >
                  {profile.isFollowing ? "Đang theo dõi" : "Theo dõi"}
                </button>

                <button
                  onClick={handleFriendClick}
                  className={`px-5 py-2 rounded-xl text-sm font-medium shadow-sm transition 
                    ${profile.friendStatus === "friends"
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : profile.friendStatus === "requested"
                        ? "bg-yellow-400 text-black hover:bg-yellow-500"
                        : "bg-gray-200 hover:bg-gray-300"
                    }`}
                >
                  {profile.friendStatus === "friends"
                    ? "Bạn bè"
                    : profile.friendStatus === "requested"
                      ? "Đã gửi lời mời"
                      : "Kết bạn"}
                </button>

                <button
                  onClick={handleMessageClick}
                  className="px-5 py-2 rounded-xl text-sm font-medium bg-gray-200 hover:bg-gray-300 shadow-sm transition"
                >
                  💬 Nhắn tin
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>

    {/* Posts */}
    <div className="bg-white border rounded-2xl shadow-md p-6">
      <h2 className="text-lg font-semibold mb-4 border-b pb-2">Bài viết</h2>
      {posts && posts.length > 0 ? (
        <div className="flex flex-col gap-6">
          {posts.map((post) => (
            <PostCard key={post.postId} post={post} />
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 py-10">
          Người dùng chưa có bài viết
        </p>
      )}
    </div>
  </div>
);
}