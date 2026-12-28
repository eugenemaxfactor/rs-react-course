import { expect, test } from '@playwright/test';

const productsResponse = {
  products: [
    {
      id: 1,
      title: 'First watch',
      description: 'A watch',
      category: 'watches',
      price: 100,
      discountPercentage: 10,
      rating: 4.5,
      stock: 5,
      thumbnail: 'https://example.com/first-watch.jpg',
      images: ['https://example.com/first-watch.jpg'],
    },
  ],
  total: 1,
  skip: 0,
  limit: 0,
};

test.beforeEach(async ({ page }) => {
  await page.route('**/*', async (route) => {
    if (route.request().url().includes('dummyjson.com/products/category/mens-watches')) {
      await route.fulfill({ json: productsResponse });
      return;
    }

    await route.continue();
  });

  await page.addInitScript(() => {
    window.localStorage.clear();
  });
});

test('adds a product to the cart', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'First watch' })).toBeVisible();
  await page.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByText('Total items: 1')).toBeVisible();
  await expect(page.getByText('Total price: $100.00')).toBeVisible();
});

test('changes the quantity of a cart item', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: 'Cart' }).click();

  await expect(page.getByRole('heading', { name: 'Cart', exact: true })).toBeVisible();
  await expect(page.getByText('1', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '+' }).click();

  await expect(page.getByText('2', { exact: true })).toBeVisible();
  await expect(page.getByText('$200.00', { exact: true })).toBeVisible();
});

test('removes a product from the cart', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await page.getByRole('link', { name: 'Cart' }).click();

  await page.getByRole('button', { name: 'Remove item from cart' }).click();

  await expect(page.getByRole('heading', { name: 'Your cart is empty' })).toBeVisible();
  await expect(page.getByText('Total items: 0')).toBeVisible();
});
