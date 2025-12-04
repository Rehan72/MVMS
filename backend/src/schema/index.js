import { gql } from 'graphql-tag';

export const typeDefs = gql`
  # Scalars
  scalar DateTime
  scalar JSON

  # Enums
  enum UserRole {
    SUPER_ADMIN
    ORG_ADMIN
    USER
  }

  enum OrganizationStatus {
    ACTIVE
    INACTIVE
    SUSPENDED
  }

  # Types
  type User {
    id: ID!
    email: String!
    firstName: String!
    lastName: String!
    role: UserRole!
    isActive: Boolean!
    emailVerified: Boolean!
    profilePicture: String
    phoneNumber: String
    createdAt: DateTime!
    updatedAt: DateTime!
    organization: Organization!
  }

  type Organization {
    id: ID!
    name: String!
    slug: String!
    description: String
    logo: String
    website: String
    status: OrganizationStatus!
    settings: JSON
    createdAt: DateTime!
    updatedAt: DateTime!
    users: [User!]!
    vendors: [Vendor!]!
    products: [Product!]!
    orders: [Order!]!
    categories: [Category!]!
  }

  type Vendor {
    id: ID!
    name: String!
    email: String!
    phoneNumber: String
    description: String
    logo: String
    isActive: Boolean!
    commissionRate: Float!
    createdAt: DateTime!
    updatedAt: DateTime!
    organization: Organization!
    products: [Product!]!
    orders: [Order!]!
  }

  type Category {
    id: ID!
    name: String!
    description: String
    slug: String!
    isActive: Boolean!
    createdAt: DateTime!
    updatedAt: DateTime!
    organization: Organization!
    products: [Product!]!
    parent: Category
    children: [Category!]!
  }

  type Product {
    id: ID!
    name: String!
    description: String
    sku: String!
    price: Float!
    costPrice: Float
    quantity: Int!
    minQuantity: Int!
    isActive: Boolean!
    images: [String!]!
    attributes: JSON
    createdAt: DateTime!
    updatedAt: DateTime!
    organization: Organization!
    vendor: Vendor
    category: Category
    orderItems: [OrderItem!]!
  }

  type Order {
    id: ID!
    orderNumber: String!
    status: String!
    totalAmount: Float!
    taxAmount: Float!
    shippingCost: Float!
    discountAmount: Float!
    paymentStatus: String!
    paymentMethod: String
    shippingAddress: JSON!
    billingAddress: JSON!
    notes: String
    createdAt: DateTime!
    updatedAt: DateTime!
    organization: Organization!
    vendor: Vendor
    user: User!
    orderItems: [OrderItem!]!
  }

  type OrderItem {
    id: ID!
    quantity: Int!
    unitPrice: Float!
    totalPrice: Float!
    createdAt: DateTime!
    order: Order!
    product: Product!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  # Input types
  input RegisterInput {
    email: String!
    firstName: String!
    lastName: String!
    password: String!
    organizationName: String!
    organizationSlug: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input OrganizationInput {
    name: String!
    slug: String!
    description: String
    logo: String
    website: String
  }

  input VendorInput {
    name: String!
    email: String!
    phoneNumber: String
    description: String
    logo: String
    commissionRate: Float!
  }

  input ProductInput {
    name: String!
    description: String
    sku: String!
    price: Float!
    costPrice: Float
    quantity: Int!
    minQuantity: Int!
    images: [String!]!
    attributes: JSON
    vendorId: ID
    categoryId: ID
  }

  input CategoryInput {
    name: String!
    description: String
    slug: String!
    parentId: ID
  }

  input OrderInput {
    items: [OrderItemInput!]!
    shippingAddress: JSON!
    billingAddress: JSON!
    paymentMethod: String
    notes: String
  }

  input OrderItemInput {
    productId: ID!
    quantity: Int!
  }

  # Queries
  type Query {
    # User queries
    me: User
    users: [User!]!
    user(id: ID!): User

    # Organization queries
    organizations: [Organization!]!
    organization(id: ID!): Organization
    organizationBySlug(slug: String!): Organization

    # Vendor queries
    vendors: [Vendor!]!
    vendor(id: ID!): Vendor

    # Product queries
    products: [Product!]!
    product(id: ID!): Product
    productsByVendor(vendorId: ID!): [Product!]!
    productsByCategory(categoryId: ID!): [Product!]!

    # Category queries
    categories: [Category!]!
    category(id: ID!): Category
    categoriesTree: [Category!]!

    # Order queries
    orders: [Order!]!
    order(id: ID!): Order
    ordersByUser(userId: ID!): [Order!]!
    ordersByVendor(vendorId: ID!): [Order!]!
  }

  # Mutations
  type Mutation {
    # Authentication
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    logout: Boolean!

    # User management
    createUser(input: RegisterInput!): User!
    updateUser(id: ID!, input: RegisterInput!): User!
    deleteUser(id: ID!): Boolean!

    # Organization management
    createOrganization(input: OrganizationInput!): Organization!
    updateOrganization(id: ID!, input: OrganizationInput!): Organization!
    deleteOrganization(id: ID!): Boolean!

    # Vendor management
    createVendor(input: VendorInput!): Vendor!
    updateVendor(id: ID!, input: VendorInput!): Vendor!
    deleteVendor(id: ID!): Boolean!

    # Product management
    createProduct(input: ProductInput!): Product!
    updateProduct(id: ID!, input: ProductInput!): Product!
    deleteProduct(id: ID!): Boolean!
    updateProductQuantity(id: ID!, quantity: Int!): Product!

    # Category management
    createCategory(input: CategoryInput!): Category!
    updateCategory(id: ID!, input: CategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!

    # Order management
    createOrder(input: OrderInput!): Order!
    updateOrderStatus(id: ID!, status: String!): Order!
    processPayment(orderId: ID!, paymentMethod: String!): Order!
  }

  # Subscriptions
  type Subscription {
    orderCreated: Order!
    orderUpdated: Order!
    productUpdated: Product!
  }
`;