import { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const CommunityForum = () => {
  const [posts, setPosts] = useState([]);
  const [form, setForm] = useState({ title: '', content: '' });

  useEffect(() => {
    // Simulate fetching forum posts (extend backend if needed)
    setPosts([{ id: 1, title: 'Best restaurants in Bilaspur?', content: 'Any recommendations?', author: 'User1' }]);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Simulate posting (add backend endpoint if needed)
    setPosts([...posts, { id: posts.length + 1, ...form, author: 'You' }]);
    toast.success('Post added!');
    setForm({ title: '', content: '' });
  };

  return (
    <div className="p-4">
      <h1 className="text-3xl font-bold mb-4">Community Forum</h1>
      <form onSubmit={handleSubmit} className="mb-8 bg-gray-100 p-4 rounded">
        <input
          type="text"
          placeholder="Question/Topic"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full p-2 mb-2 border"
          required
        />
        <textarea
          placeholder="Details"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="w-full p-2 mb-2 border"
          required
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2">Post Question</button>
      </form>
      <div>
        {posts.map(p => (
          <div key={p.id} className="bg-white p-4 rounded shadow-md mb-4">
            <h3 className="text-xl font-bold">{p.title}</h3>
            <p>{p.content}</p>
            <p className="text-sm text-gray-500">By: {p.author}</p>
            {/* Add reply functionality if needed */}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommunityForum;