# Student AI Companion

An AI-powered companion for students with bundled Python runtime - no Python installation required!

## Features

- 🎯 Runs completely standalone with bundled Python
- 🤖 AI-powered text-to-speech capabilities
- 📚 Student-focused interface
- 🖥️ System tray integration
- 🔒 No external Python installation needed

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You need to have Node.js and npm installed on your system. **Python is NOT required** - it's bundled with the app!

* [Node.js](https://nodejs.org/) (version 14 or higher recommended)

### Installation

1. Clone the repo
   ```sh
   git clone https://github.com/your_username/student-ai-companion.git
   ```

2. Install NPM packages
   ```sh
   npm install
   ```

3. Set up bundled Python (first time only)
   ```sh
   # Download Python embeddable package (if not already present)
   # Extract to python-dist folder
   # Install pip
   python-dist\python.exe get-pip.py
   
   # Install required packages
   python-dist\python.exe -m pip install Flask TTS numpy scipy librosa soundfile pydub
   ```

   **Note:** The bundled Python and packages are excluded from git. For distribution, include the `python-dist` folder with all dependencies installed.

## Usage

To run the application in development mode, use the following command:

```sh
npm start
```

This will start the Electron application.

## Building

To build the application for your platform, run:

```sh
npm run build
```

This will create a distributable package in the `dist` folder.

**Important for Distribution:** Ensure the `python-dist` folder with all installed packages is included in your build. The app uses this bundled Python runtime instead of requiring users to install Python separately.

## Architecture

### Bundled Python Runtime

This application uses an embedded Python distribution that runs alongside the Electron app:

- **Location:** `python-dist/` folder
- **Version:** Python 3.10 (embeddable)
- **Purpose:** Runs the Flask backend for TTS and AI features
- **Benefits:** Users don't need to install Python separately

### How it Works

1. On startup, Electron automatically launches the Python backend using the bundled interpreter
2. The backend runs a Flask server on `http://127.0.0.1:5001`
3. The frontend communicates with the backend via HTTP requests
4. When the app closes, the Python process is automatically terminated

## License

This project is licensed under the ISC License - see the `LICENSE` file for details.
