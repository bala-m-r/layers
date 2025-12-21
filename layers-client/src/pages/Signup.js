import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';
import { signup } from '../store/slices/authSlice';
import Button from '../components/Button';

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { loading, error } = useSelector((state) => state.auth);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      showToast('Passwords do not match', 'warning');
      return;
    }
    if (formData.password.length < 6) {
      showToast('Password must be at least 6 characters long', 'warning');
      return;
    }
    try {
      const result = await dispatch(signup({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      }));
      if (signup.fulfilled.match(result)) {
        showToast('Registration successful! Please login.', 'success');
        setTimeout(() => navigate('/login'), 1500);
      }
    } catch (error) {
      // Error is handled by the slice
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 md:space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-center text-2xl md:text-3xl font-black text-gradient mb-2">
            Create your account
          </h2>
          <p className="text-center text-sm md:text-base text-text-secondary">
            Join <span className="font-horizon">Layers</span> today
          </p>
        </motion.div>
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 md:mt-8 space-y-4 md:space-y-6"
          onSubmit={handleSubmit}
        >
          {error && (
            <div className="bg-accent-red/10 border-2 border-accent-red text-accent-red px-4 py-3 rounded-xl font-bold text-sm">
              {typeof error === 'string' ? error : 'Signup failed'}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-xs md:text-sm font-bold text-primary mb-1.5">Username</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border-2 border-primary/30 rounded-xl placeholder:text-primary/50 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm md:text-base"
                placeholder="Enter username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs md:text-sm font-bold text-primary mb-1.5">Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 border-2 border-primary/30 rounded-xl placeholder:text-primary/50 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm md:text-base"
                placeholder="Enter email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs md:text-sm font-bold text-primary mb-1.5">Password</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border-2 border-primary/30 rounded-xl placeholder:text-primary/50 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm md:text-base"
                placeholder="Enter password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs md:text-sm font-bold text-primary mb-1.5">Confirm Password</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 border-2 border-primary/30 rounded-xl placeholder:text-primary/50 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all text-sm md:text-base"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Button type="submit" variant="primary" className="w-full py-3 md:py-4 text-base md:text-lg" disabled={loading}>
              {loading ? 'Creating account...' : 'Sign up'}
            </Button>
          </div>

          <div className="text-center">
            <span className="text-xs md:text-sm text-text-secondary">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-primary hover:text-primary-dark transition-colors">
                Sign in
              </Link>
            </span>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

export default Signup;

