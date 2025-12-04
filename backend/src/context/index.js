import { prisma } from '../config/database.js';
import { redis } from '../config/redis.js';

export const createContext = ({ request, params }) => {
  const authHeader = request.headers.get('authorization');
  let user = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    // In a real implementation, you'd decode and verify the JWT here
    // For now, we'll extract user info from headers for simplicity
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    const organizationId = request.headers.get('x-organization-id');

    if (userId && userRole) {
      user = {
        id: userId,
        role: userRole,
        organizationId: organizationId
      };
    }
  }

  return {
    prisma,
    redis,
    user,
    request
  };
};