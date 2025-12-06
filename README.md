# Fitness Tracker

A modern fitness tracking web application built with Next.js 14, MySQL, and Tailwind CSS.

## Features

- User authentication (register/login)
- Workout tracking and management
- Quick exercise logging
- Body measurements tracking
- Workout plans
- Progress visualization
- Profile management

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MySQL
- **Authentication**: JWT tokens
- **File Upload**: Multer

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up MySQL database with the provided schema
4. Copy `.env.example` to `.env.local` and configure
5. Run development server: `npm run dev`

## Database Schema

The application uses MySQL with the following tables:
- user
- workout
- exercise
- quicklog
- bodymeasurement
- workoutplan
- usersettings

## License

MIT