import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PubSub } from 'graphql-subscriptions';
import { GraphQLScalarType } from 'graphql';
import { Kind } from 'graphql/language/index.js';

// Initialize PubSub for subscriptions
const pubsub = new PubSub();

// Custom DateTime scalar
const DateTime = new GraphQLScalarType({
  name: 'DateTime',
  description: 'DateTime custom scalar type',
  serialize(value) {
    return value instanceof Date ? value.toISOString() : null;
  },
  parseValue(value) {
    return new Date(value);
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

// Custom JSON scalar
const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'JSON custom scalar type',
  serialize(value) {
    return value;
  },
  parseValue(value) {
    return value;
  },
  parseLiteral(ast) {
    switch (ast.kind) {
      case Kind.STRING:
      case Kind.BOOLEAN:
        return ast.value;
      case Kind.INT:
      case Kind.FLOAT:
        return parseFloat(ast.value);
      case Kind.OBJECT: {
        const value = Object.create(null);
        ast.fields.forEach(field => {
          value[field.name.value] = parseLiteral(field.value);
        });
        return value;
      }
      case Kind.LIST:
        return ast.values.map(parseLiteral);
      case Kind.NULL:
        return null;
      default:
        return null;
    }
  }
});

const parseLiteral = (ast) => {
  if (ast.kind === Kind.STRING || ast.kind === Kind.BOOLEAN) {
    return ast.value;
  }
  if (ast.kind === Kind.INT || ast.kind === Kind.FLOAT) {
    return parseFloat(ast.value);
  }
  if (ast.kind === Kind.OBJECT) {
    const value = Object.create(null);
    ast.fields.forEach(field => {
      value[field.name.value] = parseLiteral(field.value);
    });
    return value;
  }
  if (ast.kind === Kind.LIST) {
    return ast.values.map(parseLiteral);
  }
  return null;
};

export const resolvers = {
  DateTime,
  JSON: JSONScalar,

  Query: {
    // User queries
    me: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.user.findUnique({
        where: { id: user.id },
        include: { organization: true }
      });
    },

    users: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.user.findMany({
        where: {
          organizationId: user.organizationId
        },
        include: { organization: true }
      });
    },

    user: async (_, { id }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.user.findFirst({
        where: {
          id,
          organizationId: user.organizationId
        },
        include: { organization: true }
      });
    },

    // Organization queries
    organizations: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      if (user.role === 'SUPER_ADMIN') {
        return await prisma.organization.findMany();
      }
      
      return await prisma.organization.findMany({
        where: { id: user.organizationId }
      });
    },

    organization: async (_, { id }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      if (user.role === 'SUPER_ADMIN') {
        return await prisma.organization.findUnique({ where: { id } });
      }
      
      return await prisma.organization.findFirst({
        where: {
          id,
          ...(user.role !== 'SUPER_ADMIN' && { id: user.organizationId })
        }
      });
    },

    organizationBySlug: async (_, { slug }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.organization.findUnique({
        where: { slug }
      });
    },

    // Vendor queries
    vendors: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.vendor.findMany({
        where: { organizationId: user.organizationId },
        include: { organization: true }
      });
    },

    vendor: async (_, { id }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.vendor.findFirst({
        where: {
          id,
          organizationId: user.organizationId
        },
        include: { organization: true }
      });
    },

    // Product queries
    products: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.product.findMany({
        where: { organizationId: user.organizationId },
        include: {
          organization: true,
          vendor: true,
          category: true,
          orderItems: true
        }
      });
    },

    product: async (_, { id }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.product.findFirst({
        where: {
          id,
          organizationId: user.organizationId
        },
        include: {
          organization: true,
          vendor: true,
          category: true,
          orderItems: true
        }
      });
    },

    productsByVendor: async (_, { vendorId }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.product.findMany({
        where: {
          vendorId,
          organizationId: user.organizationId
        },
        include: {
          organization: true,
          vendor: true,
          category: true,
          orderItems: true
        }
      });
    },

    productsByCategory: async (_, { categoryId }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.product.findMany({
        where: {
          categoryId,
          organizationId: user.organizationId
        },
        include: {
          organization: true,
          vendor: true,
          category: true,
          orderItems: true
        }
      });
    },

    // Category queries
    categories: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.category.findMany({
        where: { organizationId: user.organizationId },
        include: {
          organization: true,
          products: true,
          parent: true,
          children: true
        }
      });
    },

    category: async (_, { id }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      return await prisma.category.findFirst({
        where: {
          id,
          organizationId: user.organizationId
        },
        include: {
          organization: true,
          products: true,
          parent: true,
          children: true
        }
      });
    },

    categoriesTree: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const categories = await prisma.category.findMany({
        where: {
          organizationId: user.organizationId,
          parentId: null // Root categories
        },
        include: {
          children: {
            include: {
              children: true
            }
          },
          products: true
        }
      });
      
      return categories;
    },

    // Order queries
    orders: async (_, __, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const where = user.role === 'SUPER_ADMIN' 
        ? {} 
        : { organizationId: user.organizationId };
      
      return await prisma.order.findMany({
        where,
        include: {
          organization: true,
          vendor: true,
          user: true,
          orderItems: {
            include: { product: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    },

    order: async (_, { id }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const where = {
        id,
        ...(user.role !== 'SUPER_ADMIN' && { organizationId: user.organizationId })
      };
      
      return await prisma.order.findFirst({
        where,
        include: {
          organization: true,
          vendor: true,
          user: true,
          orderItems: {
            include: { product: true }
          }
        }
      });
    },

    ordersByUser: async (_, { userId }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const where = {
        userId,
        ...(user.role !== 'SUPER_ADMIN' && { organizationId: user.organizationId })
      };
      
      return await prisma.order.findMany({
        where,
        include: {
          organization: true,
          vendor: true,
          user: true,
          orderItems: {
            include: { product: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    },

    ordersByVendor: async (_, { vendorId }, { prisma, user }) => {
      if (!user) throw new Error('Not authenticated');
      
      const where = {
        vendorId,
        ...(user.role !== 'SUPER_ADMIN' && { organizationId: user.organizationId })
      };
      
      return await prisma.order.findMany({
        where,
        include: {
          organization: true,
          vendor: true,
          user: true,
          orderItems: {
            include: { product: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    },
  },

  Mutation: {
    // Authentication mutations
    register: async (_, { input }, { prisma }) => {
      const { email, firstName, lastName, password, organizationName, organizationSlug } = input;
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new Error('User already exists');
      }

      // Check if organization slug is unique
      const existingOrg = await prisma.organization.findUnique({
        where: { slug: organizationSlug }
      });
      if (existingOrg) {
        throw new Error('Organization slug already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create organization and user in a transaction
      return await prisma.$transaction(async (tx) => {
        const organization = await tx.organization.create({
          data: {
            name: organizationName,
            slug: organizationSlug,
          }
        });

        const user = await tx.user.create({
          data: {
            email,
            firstName,
            lastName,
            password: hashedPassword,
            role: 'ORG_ADMIN',
            organizationId: organization.id,
            emailVerified: true
          },
          include: { organization: true }
        });

        // Generate JWT token
        const token = jwt.sign(
          { userId: user.id, role: user.role, organizationId: organization.id },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        return { token, user };
      });
    },

    login: async (_, { input }, { prisma }) => {
      const { email, password } = input;

      // Find user with organization
      const user = await prisma.user.findUnique({
        where: { email },
        include: { organization: true }
      });

      if (!user || !user.isActive) {
        throw new Error('Invalid credentials');
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, role: user.role, organizationId: user.organizationId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      return { token, user };
    },

    logout: async (_, __, { user }) => {
      // In a real implementation, you'd invalidate the JWT token
      // For now, we'll just return true
      return true;
    },

    // More mutations would be implemented here...
    // createUser, updateUser, createOrganization, etc.
  },

  Subscription: {
    orderCreated: {
      subscribe: () => pubsub.asyncIterator(['ORDER_CREATED'])
    },

    orderUpdated: {
      subscribe: () => pubsub.asyncIterator(['ORDER_UPDATED'])
    },

    productUpdated: {
      subscribe: () => pubsub.asyncIterator(['PRODUCT_UPDATED'])
    }
  }
};