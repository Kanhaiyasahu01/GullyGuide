import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const CommunityForum = () => {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });
  const [commentInputs, setCommentInputs] = useState({});

  useEffect(() => {
    // Simulate fetching forum posts (extend backend if needed)
    setPosts([
      {
        id: 1,
        title: 'Best restaurants in GullyGuide?',
        content: 'Any recommendations?',
        author: 'User1',
        comments: [
          { id: 1, author: 'User2', content: 'Try the riverside cafe, it has great food!' }
        ]
      }
    ]);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Simulate posting (add backend endpoint if needed)
    setPosts([...posts, { id: posts.length + 1, ...form, author: 'You', comments: [] }]);
    toast.success('Post added!');
    setForm({ title: '', content: '' });
  };

  const handleCommentSubmit = (postId, e) => {
    e.preventDefault();
    const commentText = commentInputs[postId]?.trim();
    if (!commentText) return;

    setPosts(posts.map(post => {
      if (post.id !== postId) return post;
      return {
        ...post,
        comments: [
          ...(post.comments || []),
          { id: (post.comments?.length || 0) + 1, author: 'You', content: commentText }
        ]
      };
    }));

    setCommentInputs({ ...commentInputs, [postId]: '' });
    toast.success('Comment added!');
  };

  return (
    <div className="p-4 min-h-screen relative" style={{ backgroundImage: "url('/assets/gradient.jpg')", backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
      <h1 className="text-3xl font-bold mb-4 text-white">Community Forum</h1>
      <form onSubmit={handleSubmit} className="mb-8 bg-white/12 border border-white/25 p-4 rounded backdrop-blur-xl">
        <input
          type="text"
          placeholder="Question/Topic"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full p-2 mb-2 border border-white/30 bg-white/20 text-white placeholder:text-white/60 rounded"
          required
        />
        <textarea
          placeholder="Details"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full p-2 mb-2 border border-white/30 bg-white/20 text-white placeholder:text-white/60 rounded"
          required
        />
        <button type="submit" className="bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white px-4 py-2 rounded hover:scale-105 transition">Post Question</button>
      </form>
      <div>
        {posts.map(p => (
          <div key={p.id} className="bg-white/12 border border-white/25 p-4 rounded shadow-md mb-4 backdrop-blur-xl">
            <h3 className="text-xl font-bold text-white">{p.title}</h3>
            <p className="text-white/80 mb-3">{p.content}</p>
            <p className="text-sm text-white/60 mb-4">By: {p.author}</p>

            {p.comments?.length > 0 && (
              <div className="mb-4 space-y-3">
                {p.comments.map(comment => (
                  <div key={comment.id} className="rounded-xl bg-black/20 p-3 border border-white/10">
                    <p className="text-sm font-semibold text-white">{comment.author}</p>
                    <p className="text-white/80">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={(e) => handleCommentSubmit(p.id, e)} className="space-y-2">
              <textarea
                placeholder="Write a comment..."
                value={commentInputs[p.id] || ''}
                onChange={(e) => setCommentInputs({ ...commentInputs, [p.id]: e.target.value })}
                className="w-full p-2 border border-white/30 bg-white/10 text-white placeholder:text-white/60 rounded"
                rows={2}
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-orange-500 via-orange-400 to-yellow-400 text-white px-4 py-2 rounded hover:scale-105 transition"
              >
                Post Comment
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommunityForum;
