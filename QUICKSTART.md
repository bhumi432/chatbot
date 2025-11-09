# Quick Start Guide

Follow these steps to get your chatbot frontend up and running!

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required dependencies including React, TypeScript, Tailwind CSS, and testing libraries.

## Step 2: Set Up Environment Variables

Create a `.env` file in the root directory:

```bash
# On Windows (PowerShell)
Copy-Item env.example .env

# On macOS/Linux
cp env.example .env
```

Edit `.env` and configure your backend URL:

```env
VITE_API_BASE=http://localhost:8000
VITE_USE_MOCK_API=true
```

**Note:** Set `VITE_USE_MOCK_API=true` to test the UI without a backend. Set it to `false` when you have your FastAPI backend running.

## Step 3: Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:3000` (or another port if 3000 is busy).

## Step 4: Test the Application

### With Mock API (No Backend Required)
1. Make sure `VITE_USE_MOCK_API=true` in your `.env` file
2. Start the dev server: `npm run dev`
3. Try sending a message - you'll see mock responses
4. Test the action buttons (Summarize, Translate, Code, Reset)
5. Verify error handling (mock API has 5% chance of errors)

### With Real Backend
1. Set up your FastAPI backend (see README.md for example)
2. Set `VITE_USE_MOCK_API=false` in your `.env`
3. Configure `VITE_API_BASE` to match your backend URL
4. Start your FastAPI backend
5. Start the frontend: `npm run dev`
6. Test the integration

## Step 5: Run Tests

```bash
# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

## Step 6: Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

Preview the production build:
```bash
npm run preview
```

## Common Issues & Solutions

### Issue: "Cannot find module" errors
**Solution:** Make sure you ran `npm install` and all dependencies are installed.

### Issue: Tailwind styles not working
**Solution:** 
1. Verify `tailwind.config.js` has correct content paths
2. Check that `src/styles/tailwind.css` is imported in `src/main.tsx`
3. Restart the dev server

### Issue: API calls failing
**Solution:**
1. Check your `.env` file has `VITE_API_BASE` set correctly
2. Verify your backend is running and accessible
3. Check CORS settings in your backend
4. Try mock mode first: `VITE_USE_MOCK_API=true`

### Issue: Tests not running
**Solution:**
1. Make sure all test dependencies are installed: `npm install`
2. Check `jest.config.js` and `babel.config.js` exist
3. Verify test files are in the `tests/` directory

## Next Steps

1. **Customize Action Buttons**: Edit `ACTION_BUTTONS` array in `src/App.tsx`
2. **Modify Styling**: Update Tailwind classes or add custom CSS in `src/styles/tailwind.css`
3. **Add Features**: Extend components or add new ones
4. **Connect Backend**: Set up your FastAPI backend (see README.md)
5. **Deploy**: Build and deploy to your hosting platform

## Development Tips

- Use browser DevTools to inspect network requests
- Check the browser console for any errors
- Use React DevTools for debugging component state
- Modify mock responses in `src/mocks/api.ts` for testing different scenarios

## Need Help?

- Check `README.md` for detailed documentation
- See `IMPLEMENTATION.md` for implementation details
- Review the API contract in `README.md`
- Check component props and types in `src/types/index.ts`

Happy coding! 🚀
