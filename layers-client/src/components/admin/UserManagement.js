import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { isAdmin } from '../../utils/roleUtils';
import Button from '../Button';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllUsers();
      setUsers(data);
    } catch (error) {
      alert('Failed to load users: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, currentRoles) => {
    const userIsAdmin = isAdmin(currentRoles);
    const newRole = userIsAdmin ? 'USER' : 'ADMIN';
    
    if (!window.confirm(`Are you sure you want to ${userIsAdmin ? 'remove' : 'grant'} admin privileges?`)) {
      return;
    }

    try {
      await adminService.updateUserRole(userId, newRole);
      alert(`User role updated successfully!`);
      fetchUsers();
    } catch (error) {
      alert('Error: ' + (error.response?.data || error.message));
    }
  };

  const getRoleDisplay = (roles) => {
    if (!roles || roles.length === 0) return 'No Role';
    const roleNames = roles.map(r => {
      const roleStr = typeof r === 'string' ? r : (r.roleName || r);
      return roleStr.replace('ROLE_', '');
    }).join(', ');
    return roleNames;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
        <Button onClick={fetchUsers} variant="outline">
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading users...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-powder">
                <th className="border px-4 py-3 text-left">ID</th>
                <th className="border px-4 py-3 text-left">Username</th>
                <th className="border px-4 py-3 text-left">Email</th>
                <th className="border px-4 py-3 text-left">Roles</th>
                <th className="border px-4 py-3 text-left">Created</th>
                <th className="border px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const userRoles = user.roles || [];
                const adminStatus = isAdmin(userRoles);
                const roleDisplay = getRoleDisplay(userRoles);
                return (
                  <tr key={user.userId} className="hover:bg-gray-50">
                    <td className="border px-4 py-3">{user.userId}</td>
                    <td className="border px-4 py-3 font-semibold">{user.username}</td>
                    <td className="border px-4 py-3">{user.email}</td>
                    <td className="border px-4 py-3">
                      <span className={`px-2 py-1 rounded text-sm font-semibold ${
                        adminStatus 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {roleDisplay}
                      </span>
                    </td>
                    <td className="border px-4 py-3 text-sm text-gray-600">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="border px-4 py-3">
                      <button
                        onClick={() => handleRoleChange(user.userId, userRoles)}
                        className={`px-4 py-2 rounded text-sm font-semibold transition-colors ${
                          adminStatus
                            ? 'bg-red-100 text-red-700 hover:bg-red-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                      >
                        {adminStatus ? 'Remove Admin' : 'Make Admin'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12 text-gray-500">No users found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserManagement;

