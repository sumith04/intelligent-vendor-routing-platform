import healthService from '../services/healthService.js';
import asyncHandler from '../middleware/asyncHandler.js';

/**
 * Controller for the application health monitoring endpoint.
 * 
 * @swagger
 * /health:
 *   get:
 *     summary: Get API health status
 *     description: Returns the status of the server and database connection.
 *     responses:
 *       200:
 *         description: Server is online and operating normally.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: UP
 *                 time:
 *                   type: string
 *                   example: "2026-07-04T17:00:00.000Z"
 */
export const getHealth = asyncHandler(async (req, res) => {
  const diagnostics = await healthService.checkHealth();
  
  // Return exactly the format specified by the requirement
  return res.status(200).json({
    status: diagnostics.status,
    time: diagnostics.time,
  });
});

export default {
  getHealth,
};
