/**
 * retellApi.js
 * Axios wrapper for Retell AI REST API.
 * Base URL: https://api.retellai.com
 */

import axios from 'axios';

const BASE_URL = 'https://api.retellai.com';

/**
 * Create an Axios instance configured with the user's API key.
 */
const createApiClient = (apiKey) =>
  axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });

/**
 * Create a web call and receive an access_token for the RetellWebClient SDK.
 * POST /v2/create-web-call
 * @param {string} apiKey - Retell API key
 * @param {string} agentId - Retell Agent ID
 * @returns {Promise<{ access_token: string, call_id: string }>}
 */
export const createWebCall = async (apiKey, agentId) => {
  const client = createApiClient(apiKey);
  const response = await client.post('/v2/create-web-call', {
    agent_id: agentId,
  });
  return response.data;
};

/**
 * Verify connection by fetching agent details.
 * GET /v2/get-agent/:agent_id
 * @param {string} apiKey - Retell API key
 * @param {string} agentId - Retell Agent ID
 * @returns {Promise<object>} Agent details object
 */
export const verifyConnection = async (apiKey, agentId) => {
  const client = createApiClient(apiKey);
  const response = await client.get(`/v2/get-agent/${agentId}`);
  return response.data;
};
