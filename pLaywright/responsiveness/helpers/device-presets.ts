import { devices, BrowserContextOptions } from '@playwright/test';

export interface ResponsiveDevicePreset {
  id: 'mobile-safari-iphone16' | 'tablet-ipad-pro-11' | 'mobile-chrome-pixel11pro';
  label: string;
  category: 'mobile' | 'tablet';
  contextOptions: BrowserContextOptions;
}

const ipadBase = devices['iPad Pro 11'] ?? {};

export const RESPONSIVE_DEVICE_PRESETS: ResponsiveDevicePreset[] = [
  {
    id: 'mobile-safari-iphone16',
    label: 'Mobile Safari (iPhone 16)',
    category: 'mobile',
    contextOptions: {
      viewport: { width: 393, height: 852 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    },
  },
  {
    id: 'tablet-ipad-pro-11',
    label: 'Tablet (iPad Pro 11)',
    category: 'tablet',
    contextOptions: {
      viewport: ipadBase.viewport ?? { width: 834, height: 1194 },
      deviceScaleFactor: ipadBase.deviceScaleFactor ?? 2,
      isMobile: ipadBase.isMobile ?? true,
      hasTouch: ipadBase.hasTouch ?? true,
      userAgent:
        ipadBase.userAgent ??
        'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    },
  },
  {
    id: 'mobile-chrome-pixel11pro',
    label: 'Mobile Chrome (Pixel 11 Pro)',
    category: 'mobile',
    contextOptions: {
      viewport: { width: 412, height: 915 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      userAgent:
        'Mozilla/5.0 (Linux; Android 16; Pixel 11 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Mobile Safari/537.36',
    },
  },
];
