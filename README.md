# README for Expo React Native App with AWS Amplify Authentication

## Overview

Steps to setup expo project locally

Or

Install Production apk its a standalone apk just install and use

[Production APK](https://expo.dev/accounts/ask4sohan/projects/lastDancets/builds/fa32a954-1c3e-49da-8ace-efb2164232b0).

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (version 14 or later)
- npm or yarn
- Expo CLI
- AWS Account (for AWS Amplify)

## Getting Started

Follow these steps to set up Expo React Native app with AWS Amplify authentication.

### 1. Inintialize Project

Open your terminal and run the following command to add amplify cli:

```bash
sudo npm install -g @aws-amplify/cli
```

After installing amplify cli now we have to set up Amplify so that you can create the necessary backend services needed to support the app.

```bash
sudo amplify init
```

Now select all the default options and provide the aws access key and secret Id.

### 2. Install Dependencies

Install the required dependencies :

```bash
sudo npm install
```

Here are the steps to build the APK using `eas-cli` and start the application on your device or simulator:

---

### 3. Build the Application

#### **Option 1: Use Existing dev APK**

Download the APK from the provided link and install it on your Android simulator or device:
[Latest Build APK](https://expo.dev/accounts/ask4sohan/projects/lastDancets/builds/6b61fab2-1928-45ec-a13e-996e4d0d3b30).

---

#### **Option 2: Build Your Own dev APK with EAS**

If you want to build the APK yourself, follow these steps:

#### a. **Install `eas-cli`:**

Ensure you have `eas-cli` installed globally.

```bash
npm install -g eas-cli
```

#### b. **Log in to Expo:**

Authenticate yourself using your Expo account.

```bash
eas login
```

#### c. **Configure EAS:**

Run the following command to configure your project for EAS builds. This creates or updates an `eas.json` file in your project.

```bash
eas build:configure
```

choose android option

Follow the prompts to set up the project for managed or bare workflow builds.

#### d. **Build the APK:**

Build an APK for Android using the `eas build` command:

```bash
eas build --platform android --profile development
```

This will trigger a build process. Once completed, you will receive a link to download the APK.

---

### 4. Start the Application

after installing the apk start the expo project

```bash
sudo npx expo start -c
```

then put the exp://--/--/--/-- link in the installed dev apk to view the app

# Dependencies

| **Service**  | **Key/ID**            | **Description**                                                   | **Values**                      |
| ------------ | --------------------- | ----------------------------------------------------------------- | ------------------------------- |
| **AWS**      | AWS_ACCESS_KEY_ID     | The access key for your AWS account, used for authentication.     | `<YOUR_AWS_ACCESS_KEY_ID>`      |
|              | AWS_SECRET_ACCESS_KEY | The secret key for your AWS account, paired with the access key.  | `<YOUR_AWS_SECRET_ACCESS_KEY>`  |
|              | COGNITO_REGION        | The AWS region where the Cognito User Pool is hosted.             | `<YOUR_COGNITO_REGION>`         |
| **Google**   | GOOGLE_CLIENT_ID      | The client ID for your Google API credentials.                    | `<YOUR_GOOGLE_CLIENT_ID>`       |
|              | GOOGLE_CLIENT_SECRET  | The client secret associated with your Google API credentials.    | `<YOUR_GOOGLE_CLIENT_SECRET>`   |
|              | GOOGLE_REDIRECT_URI   | The redirect URI configured in your Google API Console for OAuth. | `<YOUR_GOOGLE_REDIRECT_URI>`    |
| **Facebook** | FACEBOOK_APP_ID       | The app ID for your Facebook app credentials.                     | `<YOUR_FACEBOOK_APP_ID>`        |
|              | FACEBOOK_APP_SECRET   | The app secret associated with your Facebook app credentials.     | `<YOUR_FACEBOOK_APP_SECRET>`    |
|              | FACEBOOK_REDIRECT_URI | The redirect URI configured in your Facebook app for OAuth.       | `<YOUR_FACEBOOK_REDIRECT_URI>`  |

===============
local mac run:
1. npm install
2. npx expo prebuild
3. npx expo run:ios 
4. npx expo run:android
