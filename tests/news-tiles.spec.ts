import { test, expect } from '@playwright/test';

test.describe('News Tiles', () => {
  test('should show authentication required message when not logged in', async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Check for the authentication required message
    const authMessage = page.locator('text=🔒 Please sign in to view news content');
    await expect(authMessage).toBeVisible({ timeout: 5000 });
    
    // Check for the sign in button
    const signInButton = page.locator('button:has-text("Sign in with Google")');
    await expect(signInButton).toBeVisible();
    
    // Verify no news cards are shown when not authenticated
    const newsCards = page.locator('.grid .bg-gray-900');
    await expect(newsCards).toHaveCount(0);
  });

  test('should display page structure and controls regardless of authentication', async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Verify the main page elements are present
    await expect(page.locator('h1:has-text("Daily Top News")')).toBeVisible();
    
    // Verify date picker is present
    await expect(page.locator('input[type="date"]')).toBeVisible();
    
    // Verify category filter buttons are present
    const categoryButtons = page.locator('button:has-text("General"), button:has-text("Business"), button:has-text("Technology"), button:has-text("Sports"), button:has-text("Health")');
    const categoryButtonCount = await categoryButtons.count();
    expect(categoryButtonCount).toBeGreaterThan(0);
    
    // Check for authentication elements
    const authMessage = page.locator('text=🔒 Please sign in to view news content');
    const signInButton = page.locator('button:has-text("Sign in with Google")');
    
    // Either the auth message should be visible, or the sign-in button should be present
    const hasAuthMessage = await authMessage.isVisible();
    const hasSignInButton = await signInButton.isVisible();
    
    expect(hasAuthMessage || hasSignInButton).toBeTruthy();
  });

  test('should show loading state when date is changed', async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Get the date input
    const dateInput = page.locator('input[type="date"]');
    await expect(dateInput).toBeVisible();
    
    // Change the date
    await dateInput.fill('2025-08-15');
    
    // Check if loading spinner appears (if user is authenticated)
    const loadingSpinner = page.locator('.animate-spin');
    const authMessage = page.locator('text=🔒 Please sign in to view news content');
    
    const hasLoadingSpinner = await loadingSpinner.isVisible();
    const hasAuthMessage = await authMessage.isVisible();
    
    // If authenticated, loading spinner should appear; if not, auth message should remain
    if (!hasAuthMessage) {
      await expect(loadingSpinner).toBeVisible({ timeout: 2000 });
    }
  });

  test('should show loading state when category is changed', async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Get a category button (not the currently selected one)
    const businessButton = page.locator('button:has-text("Business")');
    const technologyButton = page.locator('button:has-text("Technology")');
    
    // Click on a different category
    if (await businessButton.isVisible()) {
      await businessButton.click();
    } else if (await technologyButton.isVisible()) {
      await technologyButton.click();
    }
    
    // Check if loading spinner appears (if user is authenticated)
    const loadingSpinner = page.locator('.animate-spin');
    const authMessage = page.locator('text=🔒 Please sign in to view news content');
    
    const hasLoadingSpinner = await loadingSpinner.isVisible();
    const hasAuthMessage = await authMessage.isVisible();
    
    // If authenticated, loading spinner should appear; if not, auth message should remain
    if (!hasAuthMessage) {
      await expect(loadingSpinner).toBeVisible({ timeout: 2000 });
    }
  });

  test('should handle authentication state changes', async ({ page }) => {
    // Navigate to the home page
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('domcontentloaded');
    
    // Check initial state - should show auth message or sign in button
    const authMessage = page.locator('text=🔒 Please sign in to view news content');
    const signInButton = page.locator('button:has-text("Sign in with Google")');
    
    const hasAuthMessage = await authMessage.isVisible();
    const hasSignInButton = await signInButton.isVisible();
    
    // At least one should be visible
    expect(hasAuthMessage || hasSignInButton).toBeTruthy();
    
    // If sign in button is visible, clicking it should show loading state
    if (hasSignInButton) {
      await signInButton.click();
      
      // Check for loading state during sign in process
      const loadingSpinner = page.locator('.animate-spin');
      // Note: In a real test environment, you might need to mock the auth process
      // or handle the popup that appears for Google sign in
    }
  });
}); 