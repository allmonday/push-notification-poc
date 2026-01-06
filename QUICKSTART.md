# Quick Start Guide

## Method 1: Automated Start (Recommended)

### Linux/macOS
```bash
chmod +x start.sh
./start.sh
```

### Windows
```batch
start.bat
```

This will start both backend and frontend services automatically.

## Method 2: Manual Start

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

The backend will start at http://localhost:8000

### Frontend (New Terminal)

```bash
cd frontend
npm install
npm run dev
```

The frontend will start at http://localhost:8080

## Testing

1. Open http://localhost:8080 in your browser
2. Click "Subscribe" and grant notification permission
3. Enter a title and message
4. Click "Send Notification"
5. You should receive a push notification!

## Node Version Requirement

This project requires Node.js 18+. Current detected version: v16.15.1

### Using nvm (Recommended)

If you have nvm installed, switch to Node 20:

```bash
# Install and use Node 20
nvm install 20
nvm use 20

# Verify version
node --version
```

The project includes a `.nvmrc` file, so you can simply run:
```bash
nvm use
```

### Install nvm (if not installed)

**Linux/macOS:**
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc  # or restart terminal
```

**Windows:**
- Download from https://github.com/coreybutler/nvm-windows/releases

## Important Notes

- Use Chrome, Firefox, or Edge for testing (not Safari)
- Make sure both backend and frontend are running
- First time: Backend will generate VAPID keys (save them to backend/.env for persistence)
- Node.js 18+ is required (use nvm to switch versions if needed)

## Troubleshooting

**Notifications not working?**
- Check browser console (F12) for errors
- Make sure you granted notification permissions
- Verify both services are running

**Backend errors?**
- Check if Python 3.10+ is installed: `python --version`
- Try reinstalling dependencies: `pip install -r requirements.txt`

**Frontend errors?**
- Check if Node.js 18+ is installed: `node --version`
- Try clearing cache: `rm -rf node_modules && npm install`
