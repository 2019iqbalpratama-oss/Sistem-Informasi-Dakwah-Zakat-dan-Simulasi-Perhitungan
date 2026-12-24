import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { sendSuccess } from '../utils/response.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const openApiPath = path.resolve(__dirname, '../../docs/openapi.json');

const openApiSpec = JSON.parse(fs.readFileSync(openApiPath, 'utf8'));

function buildEndpointIndex(spec) {
  const endpoints = [];
  for (const [routePath, methods] of Object.entries(spec.paths || {})) {
    for (const [method, operation] of Object.entries(methods)) {
      const hasBearer =
        Array.isArray(operation.security) &&
        operation.security.some((item) => Object.prototype.hasOwnProperty.call(item, 'bearerAuth'));

      endpoints.push({
        method: method.toUpperCase(),
        path: `/api/v1${routePath}`,
        auth: hasBearer ? 'Bearer JWT (HS256)' : 'none',
        summary: operation.summary || '',
      });
    }
  }
  return endpoints;
}

const endpointIndex = buildEndpointIndex(openApiSpec);
const router = Router();

router.get('/', (_req, res) =>
  sendSuccess(
    res,
    'Dokumentasi API Sakinah Zakat v1 berhasil diambil',
    {
      title: openApiSpec.info.title,
      version: openApiSpec.info.version,
      openapiVersion: openApiSpec.openapi,
      basePath: '/api/v1',
      totalEndpoints: 20,
      totalOperations: endpointIndex.length,
      endpoints: endpointIndex,
      openapi: openApiSpec,
    },
    200
  )
);

router.get('/openapi.json', (_req, res) => res.status(200).json(openApiSpec));

export default router;
