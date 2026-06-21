# Deploying Your Application to Firebase App Hosting

This guide provides the steps to deploy your Next.js application to Firebase App Hosting.

## Prerequisites

Before you can deploy, you need to have the Firebase CLI (Command Line Interface) installed and be authenticated.

### 1. Install the Firebase CLI

If you don't have it installed already, open your terminal and run the following command:

```bash
npm install -g firebase-tools
```

### 2. Log in to Firebase

Next, log in to your Google account using the Firebase CLI:

```bash
firebase login
```

This will open a browser window for you to authenticate.

## Deployment Steps

Once the prerequisites are met, you can deploy your application.

### 1. Navigate to Your Project Directory

Make sure your terminal is in the root directory of your project (the one containing `apphosting.yaml`).

### 2. Deploy the Application

To deploy your app, run the following command:

```bash
firebase deploy --only apphosting
```

This command will build your Next.js application for production and deploy it to Firebase App Hosting. The CLI will provide you with a URL to your live application once the deployment is complete.

That's it! Your application will be live and accessible to the world.
