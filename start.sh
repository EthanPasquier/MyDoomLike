#!/bin/bash
PORT=8000

# Kill any existing server on the port
lsof -ti:$PORT | xargs kill -9 2>/dev/null

echo "Starting server on http://localhost:$PORT"
echo "Press Ctrl+C to stop"

# Open browser after a short delay
(sleep 1 && open "http://localhost:$PORT" 2>/dev/null || xdg-open "http://localhost:$PORT" 2>/dev/null) &

# Start server
python3 -m http.server $PORT
