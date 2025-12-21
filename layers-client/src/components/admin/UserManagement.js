import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { isAdmin } from '../../utils/roleUtils';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import { RefreshCw, Shield, ShieldOff, Users } from 'lucide-react';
import { cn } from '../../utils/cn';

const UserManagement = () => {
  const { showToast } = useToast();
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
      showToast('Failed to load users: ' + error.message, 'error');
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
      fetchUsers();
    } catch (error) {
      showToast('Error: ' + (error.response?.data || error.message), 'error');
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-text-primary font-display">Users</h2>
          <p className="text-text-secondary">Manage user access and roles</p>
        </div>
        <Button onClick={fetchUsers} variant="secondary" icon={RefreshCw} className="shadow-sm">
          Refresh List
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-text-secondary text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-bold">User</th>
                <th className="px-6 py-4 font-bold">Contact</th>
                <th className="px-6 py-4 font-bold">Roles</th>
                <th className="px-6 py-4 font-bold">Joined</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user) => {
                const userRoles = user.roles || [];
                const adminStatus = isAdmin(userRoles);
                const roleDisplay = getRoleDisplay(userRoles);
                return (
                  <tr key={user.userId} className="hover:bg-gray-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-text-primary">{user.username}</div>
                      <div className="text-xs text-text-muted font-mono mt-0.5 opacity-60">ID: {user.userId}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2.5 py-1 rounded-full text-xs font-bold border",
                        adminStatus
                          ? "bg-purple-50 text-purple-700 border-purple-100"
                          : "bg-gray-100 text-gray-700 border-gray-200"
                      )}>
                        {roleDisplay}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleRoleChange(user.userId, userRoles)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ml-auto",
                          adminStatus
                            ? "bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
                            : "bg-green-50 text-green-600 hover:bg-green-100 hover:text-green-700"
                        )}
                      >
                        {adminStatus ? <><ShieldOff size={14} /> Remove Admin</> : <><Shield size={14} /> Make Admin</>}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="bg-gray-100 rounded-full p-4 mb-4 text-gray-400">
                <Users size={32} />
              </div>
              <p className="text-text-muted">No users found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserManagement;

