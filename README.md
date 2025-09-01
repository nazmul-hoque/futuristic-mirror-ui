# MindSpace Mirror```bash
npm install
```

## Running the Application

### Option 1: Run Client Only (with fallback mode)

```bash
npm start
```

This will start the React application on [http://localhost:3000](http://localhost:3000).
The application will automatically enter fallback mode if it cannot connect to a Socket.IO server.

### Option 2: Run Client and Socket.IO Server Together

```bash
npm run dev:all
```

This will start both:
- React application on [http://localhost:3000](http://localhost:3000)
- Socket.IO server on [http://localhost:3002](http://localhost:3002)

### Run Server Only

```bash
npm run server
```

Starts just the Socket.IO server on port 3002.ror UI

A futuristic smart mirror UI implementation with reactive widgets, camera integration, and Socket.IO connectivity.

## Features

- Multiple interactive widgets (calendar, weather, mood tracker, outfit analysis)
- Camera integration for outfit analysis
- Automated widget cycling with pause on user activity
- Socket.IO connectivity for real-time updates (with fallback mode)
- Ambient music player
- Modern, sleek UI design

## Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).
