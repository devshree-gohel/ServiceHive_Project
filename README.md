# SlotSwapper

A peer-to-peer time-slot scheduling application that allows users to swap calendar events seamlessly.

## Features

- **User Authentication**: Secure sign-up and login with JWT tokens via Supabase Auth
- **Calendar Management**: Create, view, and manage your schedule
- **Swappable Slots**: Mark busy events as swappable for other users to see
- **Marketplace**: Browse and request swaps from available time slots
- **Swap Requests**: Send, receive, accept, or reject swap proposals
- **Real-time Updates**: Automatic calendar updates after successful swaps

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL with Row Level Security)
- **Authentication**: Supabase Auth (JWT tokens)
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Build Tool**: Vite

## Database Schema

### Tables

1. **profiles**
   - `id` (uuid, references auth.users)
   - `name` (text)
   - `email` (text)
   - `created_at` (timestamptz)

2. **events**
   - `id` (uuid)
   - `user_id` (uuid, references profiles)
   - `title` (text)
   - `start_time` (timestamptz)
   - `end_time` (timestamptz)
   - `status` (BUSY | SWAPPABLE | SWAP_PENDING)
   - `created_at`, `updated_at` (timestamptz)

3. **swap_requests**
   - `id` (uuid)
   - `requester_id` (uuid, references profiles)
   - `requester_slot_id` (uuid, references events)
   - `receiver_id` (uuid, references profiles)
   - `receiver_slot_id` (uuid, references events)
   - `status` (PENDING | ACCEPTED | REJECTED)
   - `created_at`, `updated_at` (timestamptz)

## Setup Instructions

### Prerequisites

- Node.js 16+ and npm
- A Supabase account

### 1. Clone the Repository

\`\`\`bash
git clone <your-repo-url>
cd slotswapper
npm install
\`\`\`

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. The database schema has already been created via migrations
3. Get your Supabase credentials:
   - Go to Project Settings > API
   - Copy the `Project URL` and `anon/public` key

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

\`\`\`env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
\`\`\`

Replace the values with your actual Supabase credentials.

### 4. Run the Application

\`\`\`bash
npm run dev
\`\`\`

The application will be available at `http://localhost:5173`

### 5. Build for Production

\`\`\`bash
npm run build
npm run preview
\`\`\`

## API Endpoints (via Supabase Client)

### Authentication
- **Sign Up**: `supabase.auth.signUp(email, password)`
- **Sign In**: `supabase.auth.signInWithPassword(email, password)`
- **Sign Out**: `supabase.auth.signOut()`

### Events
- **Get My Events**: `GET /events` (filtered by user_id via RLS)
- **Create Event**: `POST /events`
- **Update Event**: `PATCH /events/:id`
- **Delete Event**: `DELETE /events/:id`
- **Get Swappable Slots**: `GET /events` (filtered by status=SWAPPABLE and user_id != current_user)

### Swap Requests
- **Create Swap Request**: `POST /swap_requests`
  - Validates both slots are SWAPPABLE
  - Updates both slots to SWAP_PENDING
- **Respond to Swap Request**: `PATCH /swap_requests/:id`
  - **Accept**: Swaps the ownership of both slots, sets status to BUSY
  - **Reject**: Sets both slots back to SWAPPABLE
- **Get My Swap Requests**: `GET /swap_requests`
  - Incoming: `receiver_id = current_user`
  - Outgoing: `requester_id = current_user`

## Application Flow

### 1. Sign Up / Login
- Users create an account or log in
- JWT token is stored and sent with all requests
- Profile is created in the profiles table

### 2. Create Events
- Navigate to "My Calendar"
- Click "New Event"
- Fill in title, start time, and end time
- Event is created with status "BUSY"

### 3. Mark Events as Swappable
- Click "Make Swappable" on any BUSY event
- Event becomes visible in the Marketplace
- Other users can now request swaps

### 4. Request a Swap
- Navigate to "Marketplace"
- Browse available swappable slots
- Click "Request Swap"
- Select one of your own swappable slots to offer
- Swap request is created with PENDING status

### 5. Respond to Swaps
- Navigate to "Requests"
- View incoming swap requests
- Click "Accept" to complete the swap (both events exchange owners)
- Click "Reject" to decline (both events return to SWAPPABLE)

## Security Features

- **Row Level Security (RLS)**: All tables have RLS policies
- **Authentication Required**: All API calls require authentication
- **Ownership Validation**: Users can only modify their own events
- **Secure Swap Logic**: Server-side validation ensures both slots exist and are swappable

## Design Highlights

- **Modern UI**: Clean, professional design with Tailwind CSS
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Smooth Transitions**: Hover states and animations for better UX
- **Clear Visual Hierarchy**: Color-coded status badges and organized layouts
- **Loading States**: Proper feedback during async operations
- **Error Handling**: User-friendly error messages

## Project Structure

\`\`\`
src/
├── components/
│   ├── Layout.tsx          # Main layout with navigation
│   └── ProtectedRoute.tsx  # Route guard for authenticated pages
├── contexts/
│   └── AuthContext.tsx     # Authentication state management
├── lib/
│   └── supabase.ts         # Supabase client and types
├── pages/
│   ├── Dashboard.tsx       # Calendar/event management
│   ├── Login.tsx           # Login page
│   ├── Marketplace.tsx     # Browse swappable slots
│   ├── Requests.tsx        # Manage swap requests
│   └── Signup.tsx          # Registration page
├── services/
│   └── api.ts              # API service layer
├── App.tsx                 # Root component with routing
└── main.tsx                # Application entry point
\`\`\`

## Development Notes

### Key Implementation Details

1. **Authentication**: Supabase Auth with email/password
2. **State Management**: React Context API for auth state
3. **Data Fetching**: Direct Supabase client calls with TypeScript types
4. **Routing**: React Router with protected routes
5. **Swap Logic**: Atomic operations to ensure data consistency

### Assumptions

- Email confirmation is disabled in Supabase
- Users can only have one pending swap per slot at a time
- Accepted/rejected swaps remain in history for reference
- Time zones are handled by the browser's local time

### Challenges & Solutions

1. **Challenge**: Ensuring atomic swap operations
   - **Solution**: Using Promise.all() for concurrent updates

2. **Challenge**: Preventing double-booking during swaps
   - **Solution**: SWAP_PENDING status locks slots during negotiation

3. **Challenge**: Complex RLS policies for viewing events
   - **Solution**: Separate policies for own events vs swappable events

## Future Enhancements

- Real-time notifications using Supabase Realtime
- Email notifications for swap requests
- Calendar grid view with drag-and-drop
- Recurring events support
- Team/group scheduling
- Mobile app with React Native

## License

MIT

## Contact

For questions or support, please open an issue on GitHub.