# Layers E-Commerce Application

A full-stack B2C e-commerce application for men's fashion built with React and Spring Boot.

## Tech Stack

### Backend
- **Spring Boot 4.0.0** - Java framework
- **PostgreSQL** - Database
- **Spring Security** - Authentication & Authorization
- **JWT** - Token-based authentication
- **Razorpay** - Payment gateway integration
- **Lombok** - Boilerplate code reduction

### Frontend
- **React 19** - UI library
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Razorpay SDK** - Payment integration

## Prerequisites

- Java 17 or higher
- Node.js 16+ and npm
- PostgreSQL 12+
- Maven 3.6+

## Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE layers_db;
```

2. The application will automatically create tables using JPA's `ddl-auto=update` setting.

3. Default roles (ROLE_USER, ROLE_ADMIN) will be automatically created on first startup.

## Backend Setup

1. Navigate to the backend directory:
```bash
cd layersServer
```

2. Update `src/main/resources/application.properties` with your database credentials:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/layers_db
spring.datasource.username=your_username
spring.datasource.password=your_password

# Update JWT secret (use a strong secret in production)
jwt.secret=your-secret-key-change-this-in-production-minimum-256-bits

# Update Razorpay credentials
razorpay.key.id=your-razorpay-key-id
razorpay.key.secret=your-razorpay-key-secret
```

3. Build and run the Spring Boot application:
```bash
mvn clean install
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

## Frontend Setup

1. Navigate to the frontend directory:
```bash
cd layers-client
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `layers-client` directory (optional, for Razorpay):
```env
REACT_APP_RAZORPAY_KEY_ID=your-razorpay-key-id
```

4. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

## Features Implemented

### User Features
- ✅ User Registration & Login
- ✅ JWT-based Authentication
- ✅ Product Listing with Filters (Category, Price, Sort)
- ✅ Product Detail Page with Image Gallery
- ✅ Size Selection with Stock Validation
- ✅ Shopping Cart Management
- ✅ Checkout Process
- ✅ Razorpay Payment Integration
- ✅ Order History
- ✅ Order Tracking

### Admin Features (Backend APIs Ready)
- ✅ Product Management APIs
- ✅ Order Management APIs
- ✅ Inventory Management

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login

### Products
- `GET /api/products` - Get all products (with pagination, filters)
- `GET /api/products/{id}` - Get product details

### Categories
- `GET /api/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/item/{cartItemId}` - Update cart item quantity
- `DELETE /api/cart/item/{cartItemId}` - Remove item from cart
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `POST /api/orders/place` - Create order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{orderId}` - Get order details
- `PUT /api/orders/{orderId}/status` - Update order status

### Payments
- `POST /api/payments/verify` - Verify Razorpay payment

## Database Schema

The application uses the following main entities:
- Users & Roles (for authentication)
- Customers (linked to Users via email)
- Categories & Products
- Product Variants & Inventory
- Cart & Cart Items
- Orders & Order Items
- Payments
- Addresses

## Color Palette

The application uses a minimalist design with:
- **Primary Royal Blue**: #E6E2C5
- **Primary Powder Blue**: #D0E6FD
- **Accent Red**: #FF0000
- **Background Bone**: #F1E4D1

## Security Features

- JWT token-based authentication
- Password encryption using BCrypt
- CORS configuration for frontend
- Role-based access control (RBAC)
- Inventory locking during order placement (pessimistic locking)

## Payment Integration

The application integrates with Razorpay for payment processing:
1. Order is created in the database
2. Razorpay order is created
3. Payment is processed via Razorpay checkout
4. Payment signature is verified
5. Order status is updated

## Development Notes

### Adding Products
Products can be added via the database or by implementing admin APIs. The structure includes:
- Product (name, description, brand, base_price)
- Product Variants (size, color, price)
- Product Images (with primary image flag)
- Inventory (stock levels per variant)

### Testing
- Backend: Use Postman or similar tools to test APIs
- Frontend: Test user flows manually or implement Jest tests

## Future Enhancements

- [ ] Admin Dashboard UI
- [ ] Banner Management
- [ ] Coupon/Discount System
- [ ] Product Reviews & Ratings
- [ ] Wishlist Feature
- [ ] Email Notifications
- [ ] Advanced Search
- [ ] Social Login (Google)
- [ ] Image Upload to Cloud Storage (S3/Cloudinary)

## Troubleshooting

### Backend Issues
- Ensure PostgreSQL is running
- Check database credentials in `application.properties`
- Verify JWT secret is set (minimum 256 bits recommended)
- Check Razorpay credentials if using payment features

### Frontend Issues
- Clear browser cache and localStorage
- Check if backend is running on port 8080
- Verify CORS settings if API calls fail
- Ensure all npm packages are installed

## License

This project is for educational purposes.

