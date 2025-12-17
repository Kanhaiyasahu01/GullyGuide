import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const AdminDashboard = ({ data }) => (
  <div className="p-4">
    <h2 className="text-2xl font-bold">Admin Dashboard</h2>
    <BarChart width={600} height={300} data={[data]}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="users" fill="#8884d8" />
      <Bar dataKey="news" fill="#82ca9d" />
      <Bar dataKey="jobs" fill="#ffc658" />
      <Bar dataKey="events" fill="#ff7300" />
      <Bar dataKey="reports" fill="#00ff00" />
    </BarChart>
    {/* Add tables for managing users, reports, etc. */}
  </div>
);

export default AdminDashboard;