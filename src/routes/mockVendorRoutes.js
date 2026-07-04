import { Router } from 'express';

const router = Router();
let vendorACalls = 0;

/**
 * Vendor A Mock Endpoint.
 * Fast, High Priority, but times out every 5th request.
 */
router.post('/mock/vendorA', (req, res) => {
  vendorACalls++;
  const payload = req.body;

  if (vendorACalls % 5 === 0) {
    // Exceeds typical timeout limits
    const timeoutDelayMs = 6000;
    setTimeout(() => {
      return res.status(200).json({
        success: true,
        vendor: 'VendorA',
        message: 'Late response completed.',
        data: { verified: true, score: 0.99, payload }
      });
    }, timeoutDelayMs);
  } else {
    // Rapid response
    const latencyMs = 50;
    setTimeout(() => {
      return res.status(200).json({
        success: true,
        vendor: 'VendorA',
        message: 'Fast response completed.',
        data: { verified: true, score: 0.99, payload }
      });
    }, latencyMs);
  }
});

/**
 * Vendor B Mock Endpoint.
 * Medium Latency (150ms) but extremely stable.
 */
router.post('/mock/vendorB', (req, res) => {
  const payload = req.body;
  const latencyMs = 150;

  setTimeout(() => {
    return res.status(200).json({
      success: true,
      vendor: 'VendorB',
      message: 'Stable verification completed.',
      data: { verified: true, score: 0.95, payload }
    });
  }, latencyMs);
});

/**
 * Vendor C Mock Endpoint.
 * Low Cost, but fails randomly (20% error rate).
 */
router.post('/mock/vendorC', (req, res) => {
  const payload = req.body;

  // 20% failure simulation
  if (Math.random() < 0.20) {
    const latencyMs = 80;
    setTimeout(() => {
      return res.status(500).json({
        success: false,
        vendor: 'VendorC',
        error: 'Simulated server error.'
      });
    }, latencyMs);
  } else {
    const latencyMs = 100;
    setTimeout(() => {
      return res.status(200).json({
        success: true,
        vendor: 'VendorC',
        message: 'Cheap verification completed.',
        data: { verified: true, score: 0.88, payload }
      });
    }, latencyMs);
  }
});

export default router;
