/**
 * DeviceManager.ts
 * Detects mobile/tablet devices and shows "Desktop Only" overlay
 * Context Window 2: Project Foundation & Desktop Validation
 */

export class DeviceManager {
  private static isMobileDevice(): boolean {
    // Check userAgent for mobile indicators
    const userAgent = navigator.userAgent.toLowerCase();
    const mobileKeywords = [
      "android",
      "webos",
      "iphone",
      "ipad",
      "ipod",
      "blackberry",
      "windows phone",
      "opera mini",
      "mobile",
    ];

    const isMobileUA = mobileKeywords.some((keyword) =>
      userAgent.includes(keyword)
    );

    // Check for touch capability + small screen (tablets in portrait)
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth < 1024;

    // Consider it mobile if userAgent says mobile OR (touch + small screen)
    return isMobileUA || (isTouchDevice && isSmallScreen);
  }

  /**
   * Check device and show overlay if mobile.
   * Returns true if desktop (game can proceed), false if mobile.
   */
  static validateDesktop(): boolean {
    if (this.isMobileDevice()) {
      const overlay = document.getElementById("desktopOnly");
      if (overlay) {
        overlay.style.display = "flex";
      }
      return false;
    }
    return true;
  }
}
