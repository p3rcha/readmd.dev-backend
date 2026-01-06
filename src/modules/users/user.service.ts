import { prisma } from '../../db/prisma';
import { hashPassword } from '../../utils/crypto';

export interface UpdateUserInput {
  email?: string | undefined;
  name?: string | null | undefined;
  password?: string | undefined;
  isAdmin?: boolean | undefined;
}

export class UserService {
  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async getAllUsers() {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return users;
  }

  async updateUser(userId: string, input: UpdateUserInput) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // If removing admin status, check if this would leave no admins
    if (input.isAdmin === false && existingUser.isAdmin) {
      const adminCount = await prisma.user.count({
        where: { isAdmin: true },
      });
      if (adminCount <= 1) {
        throw new Error('Cannot remove the last admin');
      }
    }

    // If email is being changed, check for duplicates
    if (input.email && input.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: input.email },
      });
      if (emailExists) {
        throw new Error('Email already in use');
      }
    }

    // Build update data
    const updateData: {
      email?: string;
      name?: string | null;
      password?: string;
      isAdmin?: boolean;
    } = {};

    if (input.email !== undefined) updateData.email = input.email;
    if (input.name !== undefined) updateData.name = input.name;
    if (input.isAdmin !== undefined) updateData.isAdmin = input.isAdmin;
    
    // Hash password if provided
    if (input.password) {
      updateData.password = await hashPassword(input.password);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        isAdmin: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  async deleteUser(userId: string) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new Error('User not found');
    }

    // Prevent deleting the last admin
    if (existingUser.isAdmin) {
      const adminCount = await prisma.user.count({
        where: { isAdmin: true },
      });
      if (adminCount <= 1) {
        throw new Error('Cannot delete the last admin');
      }
    }

    // Delete user and their files
    await prisma.file.deleteMany({
      where: { ownerId: userId },
    });

    await prisma.user.delete({
      where: { id: userId },
    });

    return { success: true, message: 'User deleted successfully' };
  }
}

export const userService = new UserService();

