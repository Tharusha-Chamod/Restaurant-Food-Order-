# Grand Lotus Palace - Smart Restaurant Ordering System

## 1. Concept & Vision

A premium robot-interface restaurant ordering system that combines elegant oriental aesthetics with cutting-edge technology. The experience evokes walking into a luxurious Chinese palace - every interaction feels ceremonial, precise, and satisfying. The system serves as both a customer-facing ordering kiosk and an admin dashboard for seamless restaurant operations.

## 2. Design Language

### Aesthetic Direction
**Imperial Chinese Luxury** - Inspired by traditional Chinese palace interiors with modern digital refinement. Think: gold filigree patterns, deep crimson accents, jade touches, and elegant typography that bridges Eastern calligraphy aesthetics with contemporary minimalism.

### Color Palette
```
--gold-primary: #D4AF37        /* Imperial gold - main accent */
--gold-light: #F5E6C8         /* Soft champagne gold - backgrounds */
--gold-dark: #8B7025          /* Antique gold - borders, shadows */
--crimson: #8B0000            /* Deep red - action buttons, alerts */
--crimson-light: #B22222      /* Firebrick - hover states */
--jade: #00A86B               /* Jade green - success states */
--black-primary: #1A1A1A     /* Near black - text */
--black-soft: #2D2D2D         /* Soft black - cards */
--white-cream: #FDF8F0        /* Cream white - main background */
--white-pure: #FFFFFF         /* Pure white - cards */
```

### Typography
- **Headings**: "Playfair Display" (serif) - elegant, regal feel
- **Body**: "Poppins" (sans-serif) - modern, highly readable
- **Accent/Logo**: "Cinzel Decorative" - ceremonial, special occasions
- **Monospace (prices)**: "JetBrains Mono"

### Spatial System
- Base unit: 8px
- Card padding: 24px (3 units)
- Section spacing: 48px (6 units)
- Border radius: 12px (cards), 8px (buttons), 50% (avatars)
- Max content width: 1200px

### Motion Philosophy
- **Entrance**: Elements fade-slide in from bottom (opacity 0→1, translateY 20px→0, 500ms ease-out)
- **Interactions**: Scale on hover (1→1.05, 200ms), press effect (1→0.95, 100ms)
- **Transitions**: Page transitions with crossfade (300ms)
- **Ambient**: Subtle floating animation on decorative elements (translateY 0→-10px→0, 3s infinite)
- **Loading**: Golden pulse animation on spinner

### Visual Assets
- **Icons**: Lucide Icons (consistent stroke weight, 24px default)
- **Food Images**: High-quality Unsplash food photography
- **Decorative**: CSS-generated lotus patterns, gold gradient borders, subtle grain texture overlay
- **Logo**: Custom SVG lotus flower with crown

## 3. Layout & Structure

### Customer Interface (Robot Tablet - 1024x768 optimized)
```
┌─────────────────────────────────────────┐
│  [Logo]  Grand Lotus Palace    [Cart]   │  ← Fixed header (64px)
├─────────────────────────────────────────┤
│                                         │
│           [Main Content Area]           │  ← Scrollable content
│                                         │
│   Screens: Welcome → Menu → Cart →      │
│   Billing → Payment → Confirmation      │
│                                         │
└─────────────────────────────────────────┘
```

**Visual Pacing:**
- Welcome: Dramatic, centered, generous whitespace
- Menu: Dense but organized grid with category tabs
- Cart: Focused checklist with prominent total
- Billing: Formal invoice aesthetic
- Payment: Clean, trustworthy, minimal distraction

### Admin Dashboard
```
┌──────────┬──────────────────────────────┐
│          │  Header: Admin | Logout      │
│  Sidebar │─────────────────────────────│
│          │                              │
│  • Orders│     [Dashboard Content]       │
│  • Menu  │                              │
│  • Stats │     Real-time order feed     │
│          │     Stats cards              │
│          │                              │
└──────────┴──────────────────────────────┘
```

### Responsive Strategy
- **Tablet (768-1024px)**: Primary target - full experience
- **Mobile (<768px)**: Simplified single-column, stacked cards
- **Desktop (>1024px)**: Enhanced with hover states, expanded sidebar

## 4. Features & Interactions

### Customer Flow

#### Welcome Screen
- Full-screen welcome with animated lotus logo
- Restaurant name with gold shimmer effect
- "Start Ordering" button (prominent, pulsing border)
- Ambient floating lotus petals animation
- On click: Slide transition to order form

#### Order Form
- Two elegant input fields: Customer Name, Table Number
- Validation: Required fields, table number 1-50
- Error state: Red border, shake animation, inline message
- On valid submit: Smooth transition to menu

#### Menu Display
- **Category Tabs**: Starters | Main Course | Drinks | Desserts | Specials
- Tab animation: Underline slides to active tab
- **Menu Grid**: 2 columns on tablet, responsive
- **Menu Card**:
  - Food image (16:10 aspect ratio, zoom on hover)
  - Name in Playfair Display
  - Price with ¥ or $ symbol
  - "Add to Cart" button (gold outline → filled on hover)
  - Quantity badge if already in cart
- **Add Animation**: Card briefly scales, checkmark appears, cart icon bounces

#### Cart System
- Slide-in panel from right (or bottom sheet on mobile)
- **Cart Item Row**:
  - Thumbnail (60x60)
  - Name and unit price
  - Quantity controls: [-] [qty] [+] with disable states at 1
  - Subtotal (updates live)
  - Remove button (trash icon, confirms on click)
- **Empty State**: Illustrated empty plate, "Your cart is empty" message
- **Footer**: Total price (large, gold), "Proceed to Billing" button

#### Order Submission
- Loading state: Golden spinner, "Sending your order..."
- Success: Confetti-style particles, checkmark animation
- Modal: "Your order has been received!"
- Sub-text: "Table [X], Order #[random]"

#### Post-Order
- "Would you like to order anything else?"
- Two large buttons: "YES, Order More" (gold) | "NO, Proceed to Billing" (crimson)
- Yes: Clear cart, return to menu
- No: Transition to billing

#### Billing System
- Formal invoice layout
- Restaurant header with logo
- Customer name, table, order number, timestamp
- Itemized list: Name | Qty | Price
- Horizontal dividers
- **Summary Box**:
  - Subtotal
  - Service Charge (10%)
  - Tax (8%)
  - **Grand Total** (prominent, larger)
- "Proceed to Payment" button

#### Payment Integration
- **Payment Options Grid**:
  - Credit/Debit Card (card icon)
  - Google Pay (G icon)
  - Apple Pay (Apple icon)
- Each option: Large clickable card with icon and label
- **Card Payment Form**:
  - Card number (formatted as 4-4-4-4)
  - Expiry (MM/YY)
  - CVV (3 digits)
  - Cardholder name
- **Processing State**: Spinner with "Processing payment..."
- **Success Screen**:
  - Large checkmark with glow
  - "Payment Successful!"
  - Amount paid
  - "Thank you for dining with us"
  - Auto-print receipt option (visual only)
  - "Done" button to return to welcome

### Admin Dashboard

#### Login System
- Clean login form: Username, Password
- Demo credentials hint on page
- Error shake on wrong credentials
- Success: Fade to dashboard

#### Dashboard Overview
- **Stats Cards Row**:
  - Today's Orders (count)
  - Total Revenue (currency)
  - Pending Orders (with pulse if >0)
  - Average Order Value
- **Real-time Order Feed**:
  - Newest first
  - Each card shows: Customer, Table, Items summary, Time, Status badge
  - Status colors: Yellow (Pending), Blue (Preparing), Green (Served)
- **WebSocket Updates**: New orders slide in from top with highlight

#### Order Management
- Click order card to expand details
- **Action Buttons**:
  - "Preparing" → Sets status to preparing
  - "Served" → Sets status to served
  - "Complete" → Archives the order
- Confirmation modal for destructive actions

#### Sales Tracking
- Daily sales chart (simple bar chart, CSS-based)
- Today's breakdown: Orders, Revenue, Avg order
- Filter by date (visual calendar picker)

### Edge Cases & Error Handling
- **Network Error**: Toast notification "Connection lost. Retrying..." with retry button
- **Empty Menu**: "Menu not available. Please contact staff."
- **Cart Item Unavailable**: Gray out item, "Currently unavailable" badge
- **Payment Failed**: Clear error message, "Try Again" button, alternative payment suggestion
- **Session Timeout**: Admin auto-logout after 30min inactive, modal prompt before logout

## 5. Component Inventory

### Buttons
- **Primary (Gold)**: bg gold, black text, hover: lighter gold, active: scale 0.95
- **Secondary (Outline)**: border gold, transparent bg, hover: gold bg
- **Danger (Crimson)**: bg crimson, white text
- **Ghost**: transparent, hover: subtle bg
- **Icon Button**: circular, 48px, centered icon
- **States**: Default, Hover, Active, Disabled (50% opacity), Loading (spinner)

### Input Fields
- Border: 2px solid gold-dark
- Focus: Gold glow shadow, border gold
- Error: Red border, red text below
- Label: Above, Poppins medium
- Padding: 16px

### Cards
- Background: white
- Shadow: 0 4px 20px rgba(0,0,0,0.08)
- Hover (interactive): translateY -4px, enhanced shadow
- Border: 1px solid gold-light

### Modal/Dialog
- Centered overlay (backdrop-filter blur)
- Fade + scale in animation
- Close X button top-right
- Action buttons bottom-right

### Toast Notifications
- Bottom-right stack
- Slide in from right
- Auto-dismiss 5s
- Types: Success (jade), Error (crimson), Info (gold)

### Status Badges
- Pill shape, uppercase text
- Pending: Yellow bg, black text
- Preparing: Blue bg, white text
- Served: Jade bg, white text
- Completed: Gray bg, white text

### Navigation
- Category tabs: Horizontal scroll on mobile
- Sidebar (admin): Fixed left, collapsible on tablet
- Header: Fixed, logo left, actions right

## 6. Technical Approach

### Stack
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js + Express
- **Database**: SQLite (simple, file-based, perfect for demo)
- **Real-time**: Socket.io
- **Build**: None required (vanilla JS)

### Architecture
```
/
├── server.js           # Express server + Socket.io
├── database.js         # SQLite setup + queries
├── package.json
├── public/
│   ├── index.html      # Customer interface (SPA)
│   ├── admin.html      # Admin dashboard
│   ├── css/
│   │   ├── style.css   # Main styles
│   │   ├── animations.css
│   │   └── admin.css
│   └── js/
│       ├── app.js      # Customer SPA logic
│       ├── cart.js     # Cart management
│       ├── admin.js    # Admin dashboard logic
│       └── socket.js   # Socket.io client
└── data/
    └── restaurant.db   # SQLite database file
```

### API Design

#### Menu Endpoints
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:category` - Get items by category

#### Order Endpoints
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get all orders (admin)
- `GET /api/orders/:id` - Get single order
- `PATCH /api/orders/:id` - Update order status
- `DELETE /api/orders/:id` - Delete/complete order

#### Stats Endpoints
- `GET /api/stats` - Get dashboard stats

#### Auth Endpoints
- `POST /api/admin/login` - Admin login

### Data Model

#### Menu Item
```javascript
{
  id: INTEGER PRIMARY KEY,
  name: TEXT,
  category: TEXT,  // starters, main, drinks, desserts, specials
  price: REAL,
  image: TEXT,      // URL
  available: BOOLEAN
}
```

#### Order
```javascript
{
  id: INTEGER PRIMARY KEY,
  customer_name: TEXT,
  table_number: INTEGER,
  items: TEXT,      // JSON array
  subtotal: REAL,
  service_charge: REAL,
  tax: REAL,
  total: REAL,
  status: TEXT,     // pending, preparing, served, completed
  payment_status: TEXT,  // pending, paid
  created_at: DATETIME
}
```

#### Admin
```javascript
{
  id: INTEGER PRIMARY KEY,
  username: TEXT,
  password: TEXT   // bcrypt hashed
}
```

### Real-time Events (Socket.io)
- `new-order`: Server emits when order created → Admin dashboard updates
- `order-updated`: Server emits when order status changes → Both interfaces update
- `menu-updated`: Server emits when menu changes → Customer refreshes

### Security
- Admin routes protected by session/token check
- Input sanitization on all endpoints
- Rate limiting on payment endpoints
- CORS configured for same-origin

## 7. Sample Data

### Menu Items
**Starters:**
- Dim Sum Platter - $12.99
- Spring Rolls (6pc) - $7.99
- Wonton Soup - $5.99
- Peking Ravioli - $9.99

**Main Course:**
- Peking Duck (Full) - $45.99
- Kung Pao Chicken - $18.99
- Sweet & Sour Pork - $16.99
- Mapo Tofu - $14.99
- Beef with Broccoli - $19.99

**Drinks:**
- Jasmine Tea (Pot) - $4.99
- Lychee Martini - $12.99
- Chrysanthemum Tea - $3.99
- Sparkling Water - $2.99

**Desserts:**
- Mango Pudding - $6.99
- Sesame Balls - $5.99
- Fried Ice Cream - $7.99

**Specials:**
- Imperial Feast - $89.99
- Lotus Garden Special - $65.99
